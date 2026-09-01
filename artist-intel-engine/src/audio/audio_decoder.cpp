#include "audio/audio_decoder.hpp"
#include "core/errors.hpp"
#include "core/logging.hpp"
#include <fstream>
#include <cstring>
#include <cstdint>

namespace ms {

namespace {

struct WavHeader {
  char     riff[4];
  uint32_t file_size;
  char     wave[4];
  char     fmt_id[4];
  uint32_t fmt_size;
  uint16_t audio_format;
  uint16_t num_channels;
  uint32_t sample_rate;
  uint32_t byte_rate;
  uint16_t block_align;
  uint16_t bits_per_sample;
};

bool is_wav_file(const std::string& path) {
  std::ifstream f(path, std::ios::binary);
  char magic[4] = {};
  f.read(magic, 4);
  return std::strncmp(magic, "RIFF", 4) == 0;
}

AudioBuffer decode_wav(const std::string& path) {
  std::ifstream file(path, std::ios::binary);
  if (!file.is_open())
    throw EngineError(ErrorCode::kAudioDecodeError, "Cannot open: " + path);

  WavHeader hdr{};
  file.read(reinterpret_cast<char*>(&hdr), sizeof(hdr));

  if (std::strncmp(hdr.riff, "RIFF", 4) != 0 ||
      std::strncmp(hdr.wave, "WAVE", 4) != 0)
    throw EngineError(ErrorCode::kAudioDecodeError, "Not a WAV file: " + path);

  // Skip to "data" chunk
  char chunk_id[4];
  uint32_t chunk_size = 0;
  while (file.read(chunk_id, 4)) {
    file.read(reinterpret_cast<char*>(&chunk_size), 4);
    if (std::strncmp(chunk_id, "data", 4) == 0) break;
    file.seekg(chunk_size, std::ios::cur);
  }

  if (std::strncmp(chunk_id, "data", 4) != 0)
    throw EngineError(ErrorCode::kAudioDecodeError, "No data chunk: " + path);

  AudioBuffer buf;
  buf.sample_rate = static_cast<int>(hdr.sample_rate);

  int bytes_per_sample = hdr.bits_per_sample / 8;
  int total_samples = static_cast<int>(chunk_size) / bytes_per_sample;
  int channels = hdr.num_channels;
  int frames = total_samples / channels;

  buf.samples.resize(frames);

  if (hdr.bits_per_sample == 16) {
    std::vector<int16_t> raw(total_samples);
    file.read(reinterpret_cast<char*>(raw.data()),
              total_samples * sizeof(int16_t));
    for (int i = 0; i < frames; ++i) {
      float sum = 0.0f;
      for (int c = 0; c < channels; ++c)
        sum += static_cast<float>(raw[i * channels + c]) / 32768.0f;
      buf.samples[i] = sum / static_cast<float>(channels);
    }
  } else if (hdr.bits_per_sample == 32 && hdr.audio_format == 3) {
    std::vector<float> raw(total_samples);
    file.read(reinterpret_cast<char*>(raw.data()),
              total_samples * sizeof(float));
    for (int i = 0; i < frames; ++i) {
      float sum = 0.0f;
      for (int c = 0; c < channels; ++c)
        sum += raw[i * channels + c];
      buf.samples[i] = sum / static_cast<float>(channels);
    }
  } else {
    throw EngineError(ErrorCode::kAudioDecodeError,
                      "Unsupported WAV format: " +
                          std::to_string(hdr.bits_per_sample) + "-bit");
  }

  log::get()->info("Decoded WAV: {} frames @ {}Hz", frames, buf.sample_rate);
  return buf;
}

AudioBuffer decode_via_ffmpeg(const std::string& path) {
  std::string tmp = "/tmp/aie_decode_" +
                    std::to_string(std::hash<std::string>{}(path)) + ".wav";
  std::string cmd = "ffmpeg -y -i \"" + path +
                    "\" -ac 1 -ar 44100 -sample_fmt s16 -f wav \"" +
                    tmp + "\" 2>/dev/null";

  log::get()->info("Decoding via ffmpeg...");
  int ret = std::system(cmd.c_str());
  if (ret != 0)
    throw EngineError(ErrorCode::kAudioDecodeError,
                      "ffmpeg decode failed for: " + path);

  auto buf = decode_wav(tmp);
  std::remove(tmp.c_str());
  return buf;
}

} // anonymous namespace

AudioBuffer AudioDecoder::decode_file(const std::string& path) const {
  // Detect format by magic bytes, not file extension
  if (is_wav_file(path)) {
    log::get()->info("Detected WAV format (direct decode)");
    return decode_wav(path);
  }

  // For everything else (mp3, flac, m4a, ogg, etc.), use ffmpeg
  log::get()->info("Non-WAV format, using ffmpeg decode");
  return decode_via_ffmpeg(path);
}

} // namespace ms

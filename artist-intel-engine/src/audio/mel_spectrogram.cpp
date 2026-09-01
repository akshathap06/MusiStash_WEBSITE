#include "audio/mel_spectrogram.hpp"
#include "audio/fft.hpp"
#include <cmath>
#include <algorithm>
#include <future>
#include <thread>

namespace ms {

static constexpr double kPi = 3.14159265358979323846;

MelSpectrogram::MelSpectrogram(MelSpectrogramConfig cfg) : cfg_(cfg) {
  build_filterbank();
}

float MelSpectrogram::hz_to_mel(float hz) const {
  return 2595.0f * std::log10(1.0f + hz / 700.0f);
}

float MelSpectrogram::mel_to_hz(float mel) const {
  return 700.0f * (std::pow(10.0f, mel / 2595.0f) - 1.0f);
}

void MelSpectrogram::build_filterbank() {
  int n_fft_bins = cfg_.n_fft / 2 + 1;
  float mel_lo = hz_to_mel(cfg_.fmin);
  float mel_hi = hz_to_mel(cfg_.fmax);

  std::vector<float> mel_points(cfg_.n_mels + 2);
  for (int i = 0; i < cfg_.n_mels + 2; ++i)
    mel_points[i] = mel_lo + i * (mel_hi - mel_lo) / (cfg_.n_mels + 1);

  std::vector<int> bin_points(cfg_.n_mels + 2);
  for (int i = 0; i < cfg_.n_mels + 2; ++i) {
    float hz = mel_to_hz(mel_points[i]);
    bin_points[i] = static_cast<int>(
        std::floor((cfg_.n_fft + 1) * hz / cfg_.sr));
  }

  filterbank_.resize(cfg_.n_mels, std::vector<float>(n_fft_bins, 0.0f));
  for (int m = 0; m < cfg_.n_mels; ++m) {
    int f_left   = bin_points[m];
    int f_center = bin_points[m + 1];
    int f_right  = bin_points[m + 2];

    for (int k = f_left; k < f_center && k < n_fft_bins; ++k) {
      if (f_center != f_left)
        filterbank_[m][k] = static_cast<float>(k - f_left) /
                            static_cast<float>(f_center - f_left);
    }
    for (int k = f_center; k < f_right && k < n_fft_bins; ++k) {
      if (f_right != f_center)
        filterbank_[m][k] = static_cast<float>(f_right - k) /
                            static_cast<float>(f_right - f_center);
    }
  }
}

int MelSpectrogram::n_frames(int n_samples) const {
  if (n_samples < cfg_.n_fft) return 0;
  return (n_samples - cfg_.n_fft) / cfg_.hop_size + 1;
}

std::vector<float> MelSpectrogram::compute(const AudioBuffer& audio) const {
  const auto& s = audio.samples;
  int N = static_cast<int>(s.size());
  int frames = n_frames(N);
  int n_fft_bins = cfg_.n_fft / 2 + 1;

  // Pre-compute Hann window
  std::vector<float> window(cfg_.n_fft);
  for (int i = 0; i < cfg_.n_fft; ++i)
    window[i] = 0.5f * (1.0f - static_cast<float>(
                    std::cos(2.0 * kPi * i / (cfg_.n_fft - 1))));

  std::vector<float> result(cfg_.n_mels * frames, 0.0f);

  // Process frames concurrently
  unsigned hw = std::thread::hardware_concurrency();
  unsigned n_threads = std::max(1u, std::min(hw, 8u));
  int chunk = (frames + static_cast<int>(n_threads) - 1) /
              static_cast<int>(n_threads);

  auto process_chunk = [&](int from, int to) {
    for (int t = from; t < to && t < frames; ++t) {
      int offset = t * cfg_.hop_size;

      std::vector<float> frame(cfg_.n_fft, 0.0f);
      for (int i = 0; i < cfg_.n_fft && (offset + i) < N; ++i)
        frame[i] = s[offset + i] * window[i];

      auto mag = magnitude_spectrum(frame);

      for (int m = 0; m < cfg_.n_mels; ++m) {
        float val = 0.0f;
        int bins = std::min(n_fft_bins, static_cast<int>(mag.size()));
        for (int k = 0; k < bins; ++k)
          val += filterbank_[m][k] * mag[k] * mag[k];
        result[m * frames + t] = std::log(std::max(val, 1e-10f));
      }
    }
  };

  std::vector<std::future<void>> futures;
  for (int i = 0; i < frames; i += chunk)
    futures.push_back(std::async(std::launch::async, process_chunk,
                                  i, std::min(i + chunk, frames)));
  for (auto& f : futures) f.get();

  return result;
}

} // namespace ms

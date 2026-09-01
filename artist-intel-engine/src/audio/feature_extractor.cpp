#include "audio/feature_extractor.hpp"
#include "audio/fft.hpp"
#include "core/logging.hpp"
#include <cmath>
#include <numeric>
#include <algorithm>
#include <future>
#include <thread>

namespace ms {

static constexpr double kPi = 3.14159265358979323846;

FeatureExtractor::FeatureExtractor(FeatureExtractorConfig cfg)
    : cfg_(cfg),
      mel_spec_({cfg.frame_size, cfg.hop_size, cfg.n_mels, cfg.sample_rate, 0.0f, 8000.0f}) {}

float FeatureExtractor::rms_energy(const std::vector<float>& s) const {
  if (s.empty()) return 0.0f;
  double sum = 0.0;
  for (auto v : s) sum += v * v;
  return static_cast<float>(std::sqrt(sum / s.size()));
}

float FeatureExtractor::zero_crossing_rate(const std::vector<float>& s) const {
  if (s.size() < 2) return 0.0f;
  int crossings = 0;
  for (size_t i = 1; i < s.size(); ++i)
    if ((s[i] >= 0) != (s[i - 1] >= 0)) ++crossings;
  return static_cast<float>(crossings) / static_cast<float>(s.size() - 1);
}

std::vector<float> FeatureExtractor::compute_magnitude_spectrum(
    const std::vector<float>& frame) const {
  return magnitude_spectrum(frame);
}

float FeatureExtractor::spectral_centroid(const std::vector<float>& mag) const {
  double weighted = 0.0, total = 0.0;
  for (size_t k = 0; k < mag.size(); ++k) {
    weighted += k * mag[k];
    total += mag[k];
  }
  return (total > 1e-12) ? static_cast<float>(weighted / total) : 0.0f;
}

float FeatureExtractor::spectral_rolloff(const std::vector<float>& mag,
                                          float pct) const {
  double total = 0.0;
  for (auto v : mag) total += v;
  double threshold = total * pct;
  double cumsum = 0.0;
  for (size_t k = 0; k < mag.size(); ++k) {
    cumsum += mag[k];
    if (cumsum >= threshold)
      return static_cast<float>(k) / static_cast<float>(mag.size());
  }
  return 1.0f;
}

float FeatureExtractor::spectral_flux(const std::vector<float>& prev,
                                       const std::vector<float>& curr) const {
  if (prev.size() != curr.size()) return 0.0f;
  double flux = 0.0;
  for (size_t k = 0; k < curr.size(); ++k) {
    double diff = curr[k] - prev[k];
    if (diff > 0) flux += diff * diff;
  }
  return static_cast<float>(std::sqrt(flux));
}

// ── MFCCs via DCT-II on log-mel spectrogram ───────────────────────────
std::vector<std::vector<float>> FeatureExtractor::compute_mfcc(
    const std::vector<float>& log_mel, int n_mels, int n_frames) const {
  int n_coeff = cfg_.n_mfcc;
  std::vector<std::vector<float>> mfccs(n_coeff, std::vector<float>(n_frames, 0.0f));

  for (int t = 0; t < n_frames; ++t) {
    for (int c = 0; c < n_coeff; ++c) {
      double sum = 0.0;
      for (int m = 0; m < n_mels; ++m) {
        float val = log_mel[m * n_frames + t];
        sum += val * std::cos(kPi * c * (m + 0.5) / n_mels);
      }
      mfccs[c][t] = static_cast<float>(sum);
    }
  }
  return mfccs;
}

// ── Chromagram: fold FFT bins into 12 pitch classes ───────────────────
std::vector<std::vector<float>> FeatureExtractor::compute_chromagram(
    const std::vector<std::vector<float>>& mag_frames, int sr) const {
  int n_chroma = cfg_.n_chroma;
  int n_frames_count = static_cast<int>(mag_frames.size());
  std::vector<std::vector<float>> chroma(n_chroma, std::vector<float>(n_frames_count, 0.0f));

  int n_fft_bins = mag_frames.empty() ? 0 : static_cast<int>(mag_frames[0].size());
  double freq_per_bin = static_cast<double>(sr) / (2.0 * (n_fft_bins - 1));

  for (int t = 0; t < n_frames_count; ++t) {
    for (int k = 1; k < n_fft_bins; ++k) {
      double freq = k * freq_per_bin;
      if (freq < 20.0) continue;
      double midi = 12.0 * std::log2(freq / 440.0) + 69.0;
      int pitch_class = static_cast<int>(std::round(midi)) % 12;
      if (pitch_class < 0) pitch_class += 12;
      chroma[pitch_class][t] += mag_frames[t][k] * mag_frames[t][k];
    }
    // Normalize per frame
    float maxv = 0.0f;
    for (int c = 0; c < n_chroma; ++c)
      maxv = std::max(maxv, chroma[c][t]);
    if (maxv > 1e-10f) {
      for (int c = 0; c < n_chroma; ++c)
        chroma[c][t] /= maxv;
    }
  }
  return chroma;
}

// ── Onset detection from spectral flux ────────────────────────────────
std::vector<float> FeatureExtractor::detect_onsets(
    const std::vector<std::vector<float>>& mag_frames) const {
  int n = static_cast<int>(mag_frames.size());
  if (n < 2) return {};

  std::vector<float> onset_env(n, 0.0f);
  for (int t = 1; t < n; ++t) {
    double flux = 0.0;
    for (size_t k = 0; k < mag_frames[t].size(); ++k) {
      double diff = mag_frames[t][k] - mag_frames[t - 1][k];
      if (diff > 0) flux += diff;
    }
    onset_env[t] = static_cast<float>(flux);
  }

  // Adaptive thresholding with moving median
  int w = 7;
  std::vector<float> peaks;
  peaks.reserve(n);
  for (int t = 0; t < n; ++t) {
    int lo = std::max(0, t - w);
    int hi = std::min(n, t + w + 1);
    std::vector<float> window_vals(onset_env.begin() + lo, onset_env.begin() + hi);
    std::sort(window_vals.begin(), window_vals.end());
    float median = window_vals[window_vals.size() / 2];
    float threshold = median * 1.5f + 0.01f;
    peaks.push_back(onset_env[t] > threshold ? onset_env[t] : 0.0f);
  }

  return peaks;
}

// ── BPM estimation via autocorrelation of onset envelope ──────────────
float FeatureExtractor::estimate_bpm(const std::vector<float>& onset_env,
                                      int sr, int hop) const {
  int n = static_cast<int>(onset_env.size());
  if (n < 2) return 0.0f;

  float frames_per_sec = static_cast<float>(sr) / static_cast<float>(hop);
  int min_lag = static_cast<int>(frames_per_sec * 60.0f / 200.0f); // 200 BPM max
  int max_lag = static_cast<int>(frames_per_sec * 60.0f / 40.0f);  // 40 BPM min
  max_lag = std::min(max_lag, n - 1);

  if (min_lag >= max_lag) return 120.0f;

  float best_corr = -1.0f;
  int best_lag = min_lag;

  for (int lag = min_lag; lag <= max_lag; ++lag) {
    double corr = 0.0;
    for (int i = 0; i < n - lag; ++i)
      corr += onset_env[i] * onset_env[i + lag];
    float normalized = static_cast<float>(corr) / static_cast<float>(n - lag);
    if (normalized > best_corr) {
      best_corr = normalized;
      best_lag = lag;
    }
  }

  return frames_per_sec * 60.0f / static_cast<float>(best_lag);
}

// ── Simplified loudness (LUFS-approximated) ───────────────────────────
float FeatureExtractor::compute_loudness(const std::vector<float>& samples,
                                          int sr) const {
  if (samples.empty()) return -70.0f;

  // K-weighting approximation: high-shelf + high-pass
  // Simplified to RMS in dB with frequency weighting estimate
  double sum_sq = 0.0;
  for (auto s : samples) sum_sq += s * s;
  double rms = std::sqrt(sum_sq / samples.size());

  if (rms < 1e-10) return -70.0f;
  return static_cast<float>(20.0 * std::log10(rms) - 0.691);
}

struct FrameFeatures {
  float rms;
  float zcr;
  float sc;
  float sr;
  std::vector<float> mag;
};

FeatureVector FeatureExtractor::extract(const AudioBuffer& audio) const {
  const auto& s = audio.samples;
  int n = static_cast<int>(s.size());

  std::vector<float> window(cfg_.frame_size);
  for (int i = 0; i < cfg_.frame_size; ++i)
    window[i] = 0.5f * (1.0f - static_cast<float>(
                    std::cos(2.0 * kPi * i / (cfg_.frame_size - 1))));

  std::vector<int> offsets;
  for (int start = 0; start + cfg_.frame_size <= n; start += cfg_.hop_size)
    offsets.push_back(start);

  int total_frames = static_cast<int>(offsets.size());
  if (total_frames == 0) {
    FeatureVector fv;
    fv.values.resize(kNumFeatures, 0.0f);
    return fv;
  }

  // ── Per-frame processing (parallel) ─────────────────────────────────
  std::vector<FrameFeatures> frame_results(total_frames);

  unsigned hw_threads = std::thread::hardware_concurrency();
  unsigned n_threads = std::max(1u, std::min(hw_threads, 8u));
  int chunk = (total_frames + static_cast<int>(n_threads) - 1) /
              static_cast<int>(n_threads);

  auto process_chunk = [&](int from, int to) {
    for (int fi = from; fi < to && fi < total_frames; ++fi) {
      int offset = offsets[fi];
      std::vector<float> frame(cfg_.frame_size);
      for (int i = 0; i < cfg_.frame_size; ++i)
        frame[i] = s[offset + i] * window[i];

      auto& ff = frame_results[fi];
      ff.rms = rms_energy(frame);
      ff.zcr = zero_crossing_rate(frame);
      ff.mag = magnitude_spectrum(frame);
      ff.sc  = spectral_centroid(ff.mag);
      ff.sr  = spectral_rolloff(ff.mag);
    }
  };

  std::vector<std::future<void>> futures;
  for (int i = 0; i < total_frames; i += chunk) {
    int end = std::min(i + chunk, total_frames);
    futures.push_back(std::async(std::launch::async, process_chunk, i, end));
  }
  for (auto& f : futures) f.get();

  // ── Aggregate original 12 features ──────────────────────────────────
  std::vector<float> rms_vals(total_frames), zcr_vals(total_frames),
                     sc_vals(total_frames), sr_vals(total_frames);
  std::vector<float> sf_vals;
  sf_vals.reserve(total_frames);

  std::vector<std::vector<float>> mag_frames(total_frames);

  for (int fi = 0; fi < total_frames; ++fi) {
    rms_vals[fi] = frame_results[fi].rms;
    zcr_vals[fi] = frame_results[fi].zcr;
    sc_vals[fi]  = frame_results[fi].sc;
    sr_vals[fi]  = frame_results[fi].sr;
    mag_frames[fi] = std::move(frame_results[fi].mag);

    if (fi > 0)
      sf_vals.push_back(spectral_flux(mag_frames[fi - 1], mag_frames[fi]));
  }

  auto mean_std = [](const std::vector<float>& v) -> std::pair<float, float> {
    if (v.empty()) return {0.0f, 0.0f};
    double m = std::accumulate(v.begin(), v.end(), 0.0) / v.size();
    double var = 0.0;
    for (auto x : v) var += (x - m) * (x - m);
    var /= v.size();
    return {static_cast<float>(m), static_cast<float>(std::sqrt(var))};
  };

  auto [rms_m, rms_s] = mean_std(rms_vals);
  auto [zcr_m, zcr_s] = mean_std(zcr_vals);
  auto [sc_m, sc_s]    = mean_std(sc_vals);
  auto [sr_m, sr_s]    = mean_std(sr_vals);
  auto [sf_m, sf_s]    = mean_std(sf_vals);

  float rms_min = *std::min_element(rms_vals.begin(), rms_vals.end());
  float rms_max = *std::max_element(rms_vals.begin(), rms_vals.end());
  float dynamic_range = rms_max - rms_min;
  float energy_consistency = (rms_m > 1e-6f) ?
      1.0f - std::min(rms_s / rms_m, 1.0f) : 0.0f;

  // ── MFCCs from mel spectrogram ──────────────────────────────────────
  auto log_mel = mel_spec_.compute(audio);
  int mel_frames = mel_spec_.n_frames(n);
  auto mfccs = compute_mfcc(log_mel, cfg_.n_mels, mel_frames);

  std::vector<float> mfcc_means(cfg_.n_mfcc, 0.0f);
  for (int c = 0; c < cfg_.n_mfcc; ++c) {
    if (!mfccs[c].empty()) {
      double sum = std::accumulate(mfccs[c].begin(), mfccs[c].end(), 0.0);
      mfcc_means[c] = static_cast<float>(sum / mfccs[c].size());
    }
  }

  // ── Chromagram ──────────────────────────────────────────────────────
  auto chroma = compute_chromagram(mag_frames, cfg_.sample_rate);
  std::vector<float> chroma_means(cfg_.n_chroma, 0.0f);
  for (int c = 0; c < cfg_.n_chroma; ++c) {
    if (!chroma[c].empty()) {
      double sum = std::accumulate(chroma[c].begin(), chroma[c].end(), 0.0);
      chroma_means[c] = static_cast<float>(sum / chroma[c].size());
    }
  }

  // ── Onsets + BPM ────────────────────────────────────────────────────
  auto onset_peaks = detect_onsets(mag_frames);
  int onset_count = 0;
  for (auto v : onset_peaks)
    if (v > 0.0f) ++onset_count;
  float duration_sec = static_cast<float>(n) / static_cast<float>(cfg_.sample_rate);
  float onset_rate = (duration_sec > 0.0f) ?
      static_cast<float>(onset_count) / duration_sec : 0.0f;

  // Build onset envelope for BPM (use raw spectral flux)
  std::vector<float> onset_env(total_frames, 0.0f);
  for (int t = 1; t < total_frames; ++t) {
    double flux = 0.0;
    for (size_t k = 0; k < mag_frames[t].size(); ++k) {
      double diff = mag_frames[t][k] - mag_frames[t - 1][k];
      if (diff > 0) flux += diff;
    }
    onset_env[t] = static_cast<float>(flux);
  }
  float bpm = estimate_bpm(onset_env, cfg_.sample_rate, cfg_.hop_size);

  // ── Loudness ────────────────────────────────────────────────────────
  float loudness = compute_loudness(s, cfg_.sample_rate);

  // ── Assemble 40-feature vector ──────────────────────────────────────
  FeatureVector fv;
  fv.values.reserve(kNumFeatures);

  // [0-11] Original features
  fv.values.push_back(rms_m);
  fv.values.push_back(rms_s);
  fv.values.push_back(zcr_m);
  fv.values.push_back(zcr_s);
  fv.values.push_back(sc_m);
  fv.values.push_back(sc_s);
  fv.values.push_back(sr_m);
  fv.values.push_back(sr_s);
  fv.values.push_back(sf_m);
  fv.values.push_back(sf_s);
  fv.values.push_back(dynamic_range);
  fv.values.push_back(energy_consistency);

  // [12-24] MFCC means
  for (int c = 0; c < cfg_.n_mfcc; ++c)
    fv.values.push_back(mfcc_means[c]);

  // [25-36] Chroma means
  for (int c = 0; c < cfg_.n_chroma; ++c)
    fv.values.push_back(chroma_means[c]);

  // [37] Onset rate
  fv.values.push_back(onset_rate);

  // [38] BPM
  fv.values.push_back(bpm);

  // [39] Loudness
  fv.values.push_back(loudness);

  log::get()->info("Extracted {} features from {} frames ({} threads)",
                   fv.values.size(), total_frames, n_threads);
  return fv;
}

std::vector<std::string> FeatureExtractor::describe(const FeatureVector& fv) const {
  if (fv.values.size() < static_cast<size_t>(kNumFeatures))
    return {"insufficient features"};

  std::vector<std::string> traits;
  float rms_m = fv.values[0], zcr_m = fv.values[2];
  float sc_m = fv.values[4], sr_m = fv.values[6];
  float dr = fv.values[10], ec = fv.values[11];
  float bpm = fv.values[38], loudness = fv.values[39];

  // Energy
  if (rms_m > 0.15f)       traits.push_back("high energy");
  else if (rms_m < 0.04f)  traits.push_back("low energy / ambient");
  else                      traits.push_back("moderate energy");

  // Texture
  if (zcr_m > 0.15f)       traits.push_back("percussive / noisy");
  else if (zcr_m < 0.03f)  traits.push_back("tonal / smooth");

  // Brightness
  if (sc_m > 300.0f)       traits.push_back("bright / treble-heavy");
  else if (sc_m < 100.0f)  traits.push_back("dark / bass-heavy");

  // Spectrum width
  if (sr_m > 0.7f)         traits.push_back("wide spectrum");
  else if (sr_m < 0.3f)    traits.push_back("narrow / focused spectrum");

  // Dynamics
  if (dr > 0.2f)           traits.push_back("dynamic");
  else                      traits.push_back("compressed / consistent");

  // Groove
  if (ec > 0.7f)           traits.push_back("steady groove");
  else if (ec < 0.3f)      traits.push_back("varied / unpredictable");

  // Tempo
  if (bpm > 140.0f)        traits.push_back("fast tempo");
  else if (bpm > 100.0f)   traits.push_back("mid tempo");
  else if (bpm > 0.0f)     traits.push_back("slow tempo");

  // Loudness
  if (loudness > -10.0f)   traits.push_back("loud / hot mix");
  else if (loudness < -25.0f) traits.push_back("quiet / soft mix");

  // Key estimation from chroma (strongest pitch class)
  static const char* note_names[] = {
    "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"
  };
  float max_chroma = 0.0f;
  int key_idx = 0;
  for (int c = 0; c < 12; ++c) {
    if (fv.values[25 + c] > max_chroma) {
      max_chroma = fv.values[25 + c];
      key_idx = c;
    }
  }
  if (max_chroma > 0.1f)
    traits.push_back(std::string("key center: ") + note_names[key_idx]);

  return traits;
}

} // namespace ms

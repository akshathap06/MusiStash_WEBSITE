#pragma once
#include "core/types.hpp"
#include "audio/mel_spectrogram.hpp"
#include <vector>
#include <string>

namespace ms {

struct FeatureExtractorConfig {
  int frame_size = 2048;
  int hop_size   = 512;
  int sample_rate = 44100;
  int n_mfcc     = 13;
  int n_chroma   = 12;
  int n_mels     = 128;
};

// Feature index map (40 features total):
//  0-1   rms_mean, rms_std
//  2-3   zcr_mean, zcr_std
//  4-5   spectral_centroid_mean, spectral_centroid_std
//  6-7   spectral_rolloff_mean, spectral_rolloff_std
//  8-9   spectral_flux_mean, spectral_flux_std
//  10    dynamic_range
//  11    energy_consistency
//  12-24 mfcc_mean[0..12]
//  25-36 chroma_mean[0..11]
//  37    onset_rate
//  38    estimated_bpm
//  39    loudness_lufs (simplified)
static constexpr int kNumFeatures = 40;

class FeatureExtractor {
public:
  explicit FeatureExtractor(FeatureExtractorConfig cfg = {});

  FeatureVector extract(const AudioBuffer& audio) const;

  std::vector<std::string> describe(const FeatureVector& fv) const;

private:
  FeatureExtractorConfig cfg_;
  MelSpectrogram mel_spec_;

  float rms_energy(const std::vector<float>& samples) const;
  float zero_crossing_rate(const std::vector<float>& samples) const;
  float spectral_centroid(const std::vector<float>& frame) const;
  float spectral_rolloff(const std::vector<float>& frame, float pct = 0.85f) const;
  float spectral_flux(const std::vector<float>& prev, const std::vector<float>& curr) const;
  std::vector<float> compute_magnitude_spectrum(const std::vector<float>& frame) const;

  std::vector<std::vector<float>> compute_mfcc(
      const std::vector<float>& log_mel, int n_mels, int n_frames) const;

  std::vector<std::vector<float>> compute_chromagram(
      const std::vector<std::vector<float>>& mag_frames, int sr) const;

  std::vector<float> detect_onsets(
      const std::vector<std::vector<float>>& mag_frames) const;

  float estimate_bpm(const std::vector<float>& onset_env, int sr, int hop) const;

  float compute_loudness(const std::vector<float>& samples, int sr) const;
};

} // namespace ms

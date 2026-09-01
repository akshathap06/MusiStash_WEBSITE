#pragma once
#include "core/types.hpp"
#include <vector>

namespace ms {

struct MelSpectrogramConfig {
  int n_fft     = 2048;
  int hop_size  = 512;
  int n_mels    = 128;
  int sr        = 44100;
  float fmin    = 0.0f;
  float fmax    = 8000.0f;
};

class MelSpectrogram {
public:
  explicit MelSpectrogram(MelSpectrogramConfig cfg = {});

  // Returns [n_mels x n_frames] flattened row-major
  std::vector<float> compute(const AudioBuffer& audio) const;

  int n_mels() const { return cfg_.n_mels; }
  int n_frames(int n_samples) const;

private:
  MelSpectrogramConfig cfg_;
  std::vector<std::vector<float>> filterbank_;

  void build_filterbank();
  float hz_to_mel(float hz) const;
  float mel_to_hz(float mel) const;
};

} // namespace ms

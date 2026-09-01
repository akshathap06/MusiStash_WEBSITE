#include "audio/fft.hpp"
#include <cmath>
#include <algorithm>

namespace ms {

static constexpr float kPi = 3.14159265358979323846f;

void fft(std::vector<std::complex<float>>& x) {
  int N = static_cast<int>(x.size());
  if (N <= 1) return;

  // Bit-reversal permutation
  for (int i = 1, j = 0; i < N; ++i) {
    int bit = N >> 1;
    for (; j & bit; bit >>= 1)
      j ^= bit;
    j ^= bit;
    if (i < j) std::swap(x[i], x[j]);
  }

  // Butterfly stages
  for (int len = 2; len <= N; len <<= 1) {
    float angle = -2.0f * kPi / len;
    std::complex<float> wlen(std::cos(angle), std::sin(angle));

    for (int i = 0; i < N; i += len) {
      std::complex<float> w(1.0f, 0.0f);
      for (int j = 0; j < len / 2; ++j) {
        auto u = x[i + j];
        auto v = x[i + j + len / 2] * w;
        x[i + j]             = u + v;
        x[i + j + len / 2]   = u - v;
        w *= wlen;
      }
    }
  }
}

std::vector<float> magnitude_spectrum(const std::vector<float>& frame) {
  int N = static_cast<int>(frame.size());

  // Pad to next power of 2 if needed
  int fft_size = 1;
  while (fft_size < N) fft_size <<= 1;

  std::vector<std::complex<float>> buf(fft_size, {0.0f, 0.0f});
  for (int i = 0; i < N; ++i)
    buf[i] = {frame[i], 0.0f};

  fft(buf);

  int half = fft_size / 2 + 1;
  std::vector<float> mag(half);
  for (int k = 0; k < half; ++k)
    mag[k] = std::abs(buf[k]);

  return mag;
}

} // namespace ms

#pragma once
#include <vector>
#include <complex>

namespace ms {

// Radix-2 Cooley-Tukey FFT: O(N log N) instead of O(N^2)
// N must be a power of 2.
void fft(std::vector<std::complex<float>>& x);

// Convenience: real input → magnitude spectrum (N/2+1 bins)
std::vector<float> magnitude_spectrum(const std::vector<float>& frame);

} // namespace ms

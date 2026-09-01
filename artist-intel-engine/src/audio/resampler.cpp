#include "audio/resampler.hpp"
#include "core/logging.hpp"
#include <cmath>

namespace ms {

AudioBuffer Resampler::to_sample_rate(const AudioBuffer& in, int target_sr) const {
  if (in.sample_rate == target_sr) return in;

  double ratio = static_cast<double>(target_sr) / in.sample_rate;
  int out_len = static_cast<int>(std::ceil(in.samples.size() * ratio));

  AudioBuffer out;
  out.sample_rate = target_sr;
  out.samples.resize(out_len);

  // Linear interpolation resampling (adequate for v1; replace with
  // sinc/polyphase for production quality)
  for (int i = 0; i < out_len; ++i) {
    double src_idx = i / ratio;
    int idx0 = static_cast<int>(src_idx);
    double frac = src_idx - idx0;
    int idx1 = std::min(idx0 + 1, static_cast<int>(in.samples.size()) - 1);
    out.samples[i] = static_cast<float>(
        in.samples[idx0] * (1.0 - frac) + in.samples[idx1] * frac);
  }

  log::get()->debug("Resampled {}→{} Hz ({} → {} samples)",
                    in.sample_rate, target_sr,
                    in.samples.size(), out.samples.size());
  return out;
}

AudioBuffer Resampler::to_mono(const AudioBuffer& in) const {
  // AudioDecoder already outputs mono; this is a no-op passthrough
  // for the pipeline interface. Multi-channel handling lives in the decoder.
  return in;
}

} // namespace ms

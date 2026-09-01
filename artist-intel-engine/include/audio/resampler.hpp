#pragma once
#include "core/types.hpp"

namespace ms {

class Resampler {
public:
  AudioBuffer to_sample_rate(const AudioBuffer& in, int target_sr) const;
  AudioBuffer to_mono(const AudioBuffer& in) const;
};

} // namespace ms

#pragma once
#include "core/types.hpp"

namespace ms {

class IEmbedder {
public:
  virtual ~IEmbedder() = default;
  virtual Embedding embed(const AudioBuffer& audio) const = 0;
};

} // namespace ms

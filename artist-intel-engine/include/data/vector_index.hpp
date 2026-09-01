#pragma once
#include "core/types.hpp"
#include <vector>

namespace ms {

class IVectorIndex {
public:
  virtual ~IVectorIndex() = default;
  virtual void build(const std::vector<Embedding>& items) = 0;
  virtual std::vector<int> search(const Embedding& query, int k) const = 0;
};

} // namespace ms

#pragma once
#include "core/types.hpp"
#include <string>
#include <vector>

namespace ms {

class Normalizer {
public:
  void fit(const std::vector<FeatureVector>& data);

  void load(const std::string& path);
  void save(const std::string& path) const;

  FeatureVector normalize(const FeatureVector& fv) const;

private:
  std::vector<float> mean_;
  std::vector<float> std_;
};

} // namespace ms

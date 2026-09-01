#pragma once
#include "core/types.hpp"
#include <string>
#include <vector>

namespace ms {

struct LaneAssignment {
  std::string lane;
  double confidence = 0.0;
};

class LaneModel {
public:
  void load(const std::string& lane_dir);

  LaneAssignment assign(const Embedding& e) const;

  bool loaded() const { return !lane_names_.empty(); }

private:
  std::vector<std::string> lane_names_;
  std::vector<Embedding> centroids_;
};

} // namespace ms

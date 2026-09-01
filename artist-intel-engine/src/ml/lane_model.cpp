#include "ml/lane_model.hpp"
#include "ml/similarity.hpp"
#include "core/logging.hpp"
#include <nlohmann/json.hpp>
#include <fstream>
#include <algorithm>

namespace ms {

void LaneModel::load(const std::string& lane_dir) {
  std::string meta_path = lane_dir + "/lanes.json";
  std::ifstream f(meta_path);
  if (!f.is_open()) {
    log::get()->warn("Lane model not found: {}", meta_path);
    return;
  }

  auto j = nlohmann::json::parse(f, nullptr, false);
  if (j.is_discarded() || !j.contains("lanes")) return;

  for (auto& lane : j["lanes"]) {
    lane_names_.push_back(lane.value("name", "unknown"));
    Embedding e;
    e.values = lane.value("centroid", std::vector<float>{});
    centroids_.push_back(std::move(e));
  }

  log::get()->info("Loaded {} lanes", lane_names_.size());
}

LaneAssignment LaneModel::assign(const Embedding& e) const {
  if (lane_names_.empty())
    return {"unclassified", 0.0};

  int best_idx = 0;
  double best_sim = -1.0;

  for (int i = 0; i < static_cast<int>(centroids_.size()); ++i) {
    double sim = cosine_similarity(e.values, centroids_[i].values);
    if (sim > best_sim) {
      best_sim = sim;
      best_idx = i;
    }
  }

  // Confidence: normalized cosine similarity mapped to [0, 1]
  double confidence = std::max(0.0, (best_sim + 1.0) / 2.0);

  return {lane_names_[best_idx], confidence};
}

} // namespace ms

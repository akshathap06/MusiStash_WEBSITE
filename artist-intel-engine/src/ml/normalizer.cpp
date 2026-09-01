#include "ml/normalizer.hpp"
#include "core/logging.hpp"
#include <nlohmann/json.hpp>
#include <fstream>
#include <cmath>
#include <numeric>

namespace ms {

void Normalizer::fit(const std::vector<FeatureVector>& data) {
  if (data.empty()) return;
  size_t dim = data[0].values.size();
  mean_.assign(dim, 0.0f);
  std_.assign(dim, 0.0f);

  for (auto& fv : data)
    for (size_t i = 0; i < dim; ++i)
      mean_[i] += fv.values[i];

  for (auto& m : mean_) m /= static_cast<float>(data.size());

  for (auto& fv : data)
    for (size_t i = 0; i < dim; ++i) {
      float d = fv.values[i] - mean_[i];
      std_[i] += d * d;
    }

  for (size_t i = 0; i < dim; ++i) {
    std_[i] = std::sqrt(std_[i] / static_cast<float>(data.size()));
    if (std_[i] < 1e-8f) std_[i] = 1.0f;
  }
}

void Normalizer::load(const std::string& path) {
  std::ifstream f(path);
  if (!f.is_open()) {
    log::get()->warn("Normalizer file not found: {}", path);
    return;
  }
  auto j = nlohmann::json::parse(f, nullptr, false);
  if (j.is_discarded()) return;

  mean_ = j.value("mean", std::vector<float>{});
  std_  = j.value("std", std::vector<float>{});
}

void Normalizer::save(const std::string& path) const {
  nlohmann::json j;
  j["mean"] = mean_;
  j["std"]  = std_;
  std::ofstream f(path);
  f << j.dump(2);
}

FeatureVector Normalizer::normalize(const FeatureVector& fv) const {
  if (mean_.empty() || mean_.size() != fv.values.size()) return fv;

  FeatureVector out;
  out.values.resize(fv.values.size());
  for (size_t i = 0; i < fv.values.size(); ++i)
    out.values[i] = (fv.values[i] - mean_[i]) / std_[i];
  return out;
}

} // namespace ms

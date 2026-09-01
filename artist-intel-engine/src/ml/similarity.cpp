#include "ml/similarity.hpp"
#include <cmath>
#include <algorithm>
#include <numeric>

namespace ms {

double cosine_similarity(const std::vector<float>& a,
                         const std::vector<float>& b) {
  if (a.size() != b.size() || a.empty()) return 0.0;

  double dot = 0.0, norm_a = 0.0, norm_b = 0.0;
  for (size_t i = 0; i < a.size(); ++i) {
    dot    += a[i] * b[i];
    norm_a += a[i] * a[i];
    norm_b += b[i] * b[i];
  }

  double denom = std::sqrt(norm_a) * std::sqrt(norm_b);
  return (denom > 1e-12) ? dot / denom : 0.0;
}

std::vector<std::pair<int, double>> top_k_similar(
    const std::vector<float>& query,
    const std::vector<std::vector<float>>& corpus,
    int k) {
  std::vector<std::pair<int, double>> scores;
  scores.reserve(corpus.size());

  for (int i = 0; i < static_cast<int>(corpus.size()); ++i) {
    double sim = cosine_similarity(query, corpus[i]);
    scores.emplace_back(i, sim);
  }

  std::partial_sort(
      scores.begin(),
      scores.begin() + std::min(k, static_cast<int>(scores.size())),
      scores.end(),
      [](auto& a, auto& b) { return a.second > b.second; });

  scores.resize(std::min(k, static_cast<int>(scores.size())));
  return scores;
}

} // namespace ms

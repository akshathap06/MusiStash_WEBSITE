#include "data/vector_index.hpp"
#include "ml/similarity.hpp"
#include "core/logging.hpp"
#include <algorithm>

namespace ms {

// Brute-force vector index for v1 (replace with FAISS/HNSWlib in Phase 2)
class BruteForceIndex : public IVectorIndex {
public:
  void build(const std::vector<Embedding>& items) override {
    items_ = items;
    log::get()->info("BruteForceIndex built with {} vectors", items_.size());
  }

  std::vector<int> search(const Embedding& query, int k) const override {
    std::vector<std::pair<int, double>> scores;
    scores.reserve(items_.size());

    for (int i = 0; i < static_cast<int>(items_.size()); ++i) {
      double sim = cosine_similarity(query.values, items_[i].values);
      scores.emplace_back(i, sim);
    }

    int actual_k = std::min(k, static_cast<int>(scores.size()));
    std::partial_sort(
        scores.begin(), scores.begin() + actual_k, scores.end(),
        [](auto& a, auto& b) { return a.second > b.second; });

    std::vector<int> result;
    result.reserve(actual_k);
    for (int i = 0; i < actual_k; ++i)
      result.push_back(scores[i].first);
    return result;
  }

private:
  std::vector<Embedding> items_;
};

std::unique_ptr<IVectorIndex> create_brute_force_index() {
  return std::make_unique<BruteForceIndex>();
}

} // namespace ms

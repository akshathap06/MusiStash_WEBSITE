#pragma once
#include "core/types.hpp"
#include "data/catalog_store.hpp"
#include "data/vector_index.hpp"
#include "ml/lane_model.hpp"

namespace ms {

struct SoundDNAConfig {
  int top_k_comps = 10;
};

class SoundDNABuilder {
public:
  SoundDNABuilder(SoundDNAConfig cfg,
                  const CatalogStore& catalog,
                  const IVectorIndex& index,
                  const LaneModel* lane_model = nullptr);

  SoundDNA build(const FeatureVector& fv, const Embedding& emb) const;

private:
  SoundDNAConfig cfg_;
  const CatalogStore& catalog_;
  const IVectorIndex& index_;
  const LaneModel* lane_model_;

  std::vector<std::string> compute_matching_traits(
      const FeatureVector& a, const FeatureVector& b) const;

  std::vector<std::string> compute_differentiators(
      const FeatureVector& query,
      const std::vector<CatalogTrack>& nearest) const;
};

} // namespace ms

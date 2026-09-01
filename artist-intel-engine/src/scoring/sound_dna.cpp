#include "scoring/sound_dna.hpp"
#include "ml/similarity.hpp"
#include "audio/feature_extractor.hpp"
#include "core/logging.hpp"
#include <cmath>
#include <algorithm>
#include <numeric>
#include <unordered_set>

namespace ms {

SoundDNABuilder::SoundDNABuilder(SoundDNAConfig cfg,
                                 const CatalogStore& catalog,
                                 const IVectorIndex& index,
                                 const LaneModel* lane_model)
    : cfg_(cfg), catalog_(catalog), index_(index), lane_model_(lane_model) {}

SoundDNA SoundDNABuilder::build(const FeatureVector& fv,
                                const Embedding& emb) const {
  SoundDNA dna;

  // Traits from features (human-readable descriptions)
  FeatureExtractor fe;
  dna.traits = fe.describe(fv);

  // Find top-k comps via vector index
  auto top_indices = index_.search(emb, cfg_.top_k_comps);

  std::vector<CatalogTrack> nearest;
  for (int idx : top_indices) {
    if (idx < 0 || idx >= catalog_.size()) continue;
    const auto& track = catalog_.at(idx);

    SimilarItem item;
    item.track_id    = track.track_id;
    item.artist_id   = track.artist_id;
    item.track_name  = track.track_name;
    item.artist_name = track.artist_name;
    item.score       = cosine_similarity(emb.values, track.embedding.values);
    item.matching_traits = compute_matching_traits(fv, track.features);

    dna.comps.push_back(std::move(item));
    nearest.push_back(track);
  }

  // Differentiators: what makes this track stand out vs. comps
  dna.differentiators = compute_differentiators(fv, nearest);

  // Lane assignment (if model loaded)
  if (lane_model_ && lane_model_->loaded()) {
    auto la = lane_model_->assign(emb);
    dna.lane = la.lane;
    dna.lane_confidence = la.confidence;
  }

  log::get()->info("SoundDNA: {} traits, {} comps, {} differentiators",
                   dna.traits.size(), dna.comps.size(),
                   dna.differentiators.size());
  return dna;
}

// Feature names corresponding to feature_extractor output indices (40 total)
static const char* kFeatureNames[] = {
  "energy", "energy variation",
  "zero-crossing rate", "ZCR variation",
  "spectral centroid", "centroid variation",
  "spectral rolloff", "rolloff variation",
  "spectral flux", "flux variation",
  "dynamic range", "energy consistency",
  "MFCC-0", "MFCC-1", "MFCC-2", "MFCC-3", "MFCC-4", "MFCC-5",
  "MFCC-6", "MFCC-7", "MFCC-8", "MFCC-9", "MFCC-10", "MFCC-11", "MFCC-12",
  "chroma-C", "chroma-C#", "chroma-D", "chroma-D#", "chroma-E", "chroma-F",
  "chroma-F#", "chroma-G", "chroma-G#", "chroma-A", "chroma-A#", "chroma-B",
  "onset rate", "BPM", "loudness"
};
static constexpr int kNumFeatureNames = 40;

std::vector<std::string> SoundDNABuilder::compute_matching_traits(
    const FeatureVector& a, const FeatureVector& b) const {
  std::vector<std::string> traits;
  if (a.values.size() != b.values.size()) return traits;

  for (size_t i = 0; i < a.values.size() && i < kNumFeatureNames; ++i) {
    float max_val = std::max(std::abs(a.values[i]), std::abs(b.values[i]));
    if (max_val < 1e-6f) continue;
    float diff = std::abs(a.values[i] - b.values[i]) / max_val;
    if (diff < 0.25f)
      traits.push_back(std::string("similar ") + kFeatureNames[i]);
  }

  return traits;
}

std::vector<std::string> SoundDNABuilder::compute_differentiators(
    const FeatureVector& query,
    const std::vector<CatalogTrack>& nearest) const {
  if (nearest.empty() || query.values.size() < 12)
    return {"unique sound profile"};

  size_t dim = query.values.size();
  std::vector<float> mean(dim, 0.0f);
  for (auto& t : nearest)
    for (size_t i = 0; i < dim && i < t.features.values.size(); ++i)
      mean[i] += t.features.values[i];
  for (auto& v : mean)
    v /= static_cast<float>(nearest.size());

  struct Deviation {
    size_t idx;
    float magnitude;
    bool above;
  };
  std::vector<Deviation> devs;
  for (size_t i = 0; i < dim && i < kNumFeatureNames; ++i) {
    float diff = query.values[i] - mean[i];
    float max_val = std::max(std::abs(mean[i]), 0.01f);
    devs.push_back({i, std::abs(diff) / max_val, diff > 0});
  }

  std::sort(devs.begin(), devs.end(),
            [](auto& a, auto& b) { return a.magnitude > b.magnitude; });

  std::vector<std::string> result;
  for (int i = 0; i < std::min(4, static_cast<int>(devs.size())); ++i) {
    if (devs[i].magnitude < 0.15f) break;
    std::string dir = devs[i].above ? "higher" : "lower";
    result.push_back(dir + " " + kFeatureNames[devs[i].idx] +
                     " than comparables");
  }

  if (result.empty())
    result.push_back("sound closely matches established lane");

  return result;
}

} // namespace ms

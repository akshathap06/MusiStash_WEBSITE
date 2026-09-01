#pragma once
#include "core/types.hpp"
#include <vector>
#include <string>

namespace ms {

struct CatalogTrack {
  TrackId     track_id;
  ArtistId    artist_id;
  std::string track_name;
  std::string artist_name;
  std::vector<std::string> tags;

  FeatureVector features;
  Embedding     embedding;
};

class CatalogStore {
public:
  void load(const std::string& catalog_path);

  const std::vector<CatalogTrack>& tracks() const { return tracks_; }
  const CatalogTrack& at(int idx) const { return tracks_.at(idx); }
  int size() const { return static_cast<int>(tracks_.size()); }

  std::vector<std::vector<float>> all_feature_vectors() const;
  std::vector<std::vector<float>> all_embeddings() const;

private:
  std::vector<CatalogTrack> tracks_;
};

} // namespace ms

#include "data/catalog_store.hpp"
#include "core/logging.hpp"
#include <nlohmann/json.hpp>
#include <fstream>

namespace ms {

void CatalogStore::load(const std::string& catalog_path) {
  std::ifstream f(catalog_path);
  if (!f.is_open()) {
    log::get()->warn("Catalog not found: {}", catalog_path);
    return;
  }

  auto j = nlohmann::json::parse(f, nullptr, false);
  if (j.is_discarded() || !j.is_array()) {
    log::get()->error("Invalid catalog JSON: {}", catalog_path);
    return;
  }

  tracks_.clear();
  tracks_.reserve(j.size());

  for (auto& item : j) {
    CatalogTrack t;
    t.track_id    = item.value("track_id", "");
    t.artist_id   = item.value("artist_id", "");
    t.track_name  = item.value("track_name", "");
    t.artist_name = item.value("artist_name", "");
    t.tags        = item.value("tags", std::vector<std::string>{});

    if (item.contains("features"))
      t.features.values = item["features"].get<std::vector<float>>();

    if (item.contains("embedding"))
      t.embedding.values = item["embedding"].get<std::vector<float>>();

    tracks_.push_back(std::move(t));
  }

  log::get()->info("Loaded {} catalog tracks", tracks_.size());
}

std::vector<std::vector<float>> CatalogStore::all_feature_vectors() const {
  std::vector<std::vector<float>> out;
  out.reserve(tracks_.size());
  for (auto& t : tracks_) out.push_back(t.features.values);
  return out;
}

std::vector<std::vector<float>> CatalogStore::all_embeddings() const {
  std::vector<std::vector<float>> out;
  out.reserve(tracks_.size());
  for (auto& t : tracks_) out.push_back(t.embedding.values);
  return out;
}

} // namespace ms

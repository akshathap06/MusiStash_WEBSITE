#include "data/venue_store.hpp"
#include "core/logging.hpp"
#include <nlohmann/json.hpp>
#include <fstream>

namespace ms {

void VenueStore::load(const std::string& path) {
  std::ifstream f(path);
  if (!f.is_open()) {
    log::get()->warn("Venue database not found: {}", path);
    return;
  }

  auto j = nlohmann::json::parse(f, nullptr, false);
  if (j.is_discarded() || !j.is_array()) {
    log::get()->error("Invalid venue JSON: {}", path);
    return;
  }

  venues_.clear();
  venues_.reserve(j.size());

  for (auto& item : j) {
    Venue v;
    v.id            = item.value("id", "");
    v.name          = item.value("name", "");
    v.city          = item.value("city", "");
    v.capacity_min  = item.value("capacity_min", 0);
    v.capacity_max  = item.value("capacity_max", 0);
    v.tags          = item.value("tags", std::vector<std::string>{});
    v.booking_email = item.value("booking_email", "");

    if (item.contains("location")) {
      v.location.lat = item["location"].value("lat", 0.0);
      v.location.lon = item["location"].value("lon", 0.0);
    }

    venues_.push_back(std::move(v));
  }

  log::get()->info("Loaded {} venues", venues_.size());
}

} // namespace ms

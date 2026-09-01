#include "api/schema.hpp"

namespace ms::api {

nlohmann::json to_json(const AnalyzeResponse& r) {
  nlohmann::json j;

  // Sound DNA
  auto& dna = j["sound_dna"];
  dna["traits"] = r.sound_dna.traits;
  dna["differentiators"] = r.sound_dna.differentiators;

  if (r.sound_dna.lane.has_value())
    dna["lane"] = *r.sound_dna.lane;
  if (r.sound_dna.lane_confidence.has_value())
    dna["lane_confidence"] = *r.sound_dna.lane_confidence;

  auto& comps = dna["comps"];
  comps = nlohmann::json::array();
  for (auto& c : r.sound_dna.comps) {
    comps.push_back({
      {"track_id",    c.track_id},
      {"artist_id",   c.artist_id},
      {"track_name",  c.track_name},
      {"artist_name", c.artist_name},
      {"score",       c.score},
      {"matching_traits", c.matching_traits}
    });
  }

  // Market Fit
  auto& mf = j["market_fit"];
  mf["total"] = r.market_fit.total;
  auto& comp_arr = mf["components"];
  comp_arr = nlohmann::json::array();
  for (auto& [name, val] : r.market_fit.components)
    comp_arr.push_back({{"name", name}, {"value", val}});
  mf["reasons"] = r.market_fit.reasons;

  // Venues
  auto& venues = j["venues"];
  venues = nlohmann::json::array();
  for (auto& v : r.venues) {
    venues.push_back({
      {"venue_id",     v.venue_id},
      {"name",         v.name},
      {"city",         v.city},
      {"location",     {{"lat", v.location.lat}, {"lon", v.location.lon}}},
      {"capacity_min", v.capacity_min},
      {"capacity_max", v.capacity_max},
      {"score",        v.score},
      {"why",          v.why},
      {"pitch",        v.pitch}
    });
  }

  // Investors
  auto& inv = j["investors"];
  inv = nlohmann::json::array();
  for (auto& i : r.investors) {
    inv.push_back({
      {"investor_id", i.investor_id},
      {"name",        i.name},
      {"type",        i.type},
      {"geo",         i.geo},
      {"score",       i.score},
      {"why",         i.why},
      {"pitch",       i.pitch}
    });
  }

  // Next Moves
  j["next_moves"] = r.next_moves;

  // Feature vector for learning DB storage
  j["feature_vector"] = r.feature_vector;
  j["audio_meta"] = {
    {"bpm", r.bpm},
    {"loudness_lufs", r.loudness_lufs},
    {"onset_rate", r.onset_rate},
    {"num_features", static_cast<int>(r.feature_vector.size())}
  };

  return j;
}

AnalyzeRequest parse_request_json(const nlohmann::json& j) {
  AnalyzeRequest req;

  if (j.contains("city"))
    req.profile.city = j["city"].get<std::string>();

  if (j.contains("goal"))
    req.profile.goal = j["goal"].get<std::string>();

  if (j.contains("tags"))
    req.profile.tags = j["tags"].get<std::vector<std::string>>();

  if (j.contains("lat") && j.contains("lon")) {
    GeoPoint g;
    g.lat = j["lat"].get<double>();
    g.lon = j["lon"].get<double>();
    req.profile.location = g;
  }

  if (j.contains("location")) {
    GeoPoint g;
    g.lat = j["location"].value("lat", 0.0);
    g.lon = j["location"].value("lon", 0.0);
    req.profile.location = g;
  }

  return req;
}

nlohmann::json error_json(const std::string& message, int code) {
  return {{"error", message}, {"code", code}};
}

} // namespace ms::api

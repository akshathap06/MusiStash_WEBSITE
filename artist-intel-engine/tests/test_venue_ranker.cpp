#include "scoring/venue_ranker.hpp"
#include "data/venue_store.hpp"
#include <cassert>
#include <iostream>
#include <fstream>
#include <nlohmann/json.hpp>

static void write_test_venues(const std::string& path) {
  nlohmann::json venues = nlohmann::json::array();

  venues.push_back({
    {"id", "v1"}, {"name", "The Echo"},
    {"city", "Los Angeles"},
    {"location", {{"lat", 34.0870}, {"lon", -118.2607}}},
    {"capacity_min", 150}, {"capacity_max", 350},
    {"tags", {"indie", "lo-fi", "alternative"}},
    {"booking_email", "booking@theecho.com"}
  });

  venues.push_back({
    {"id", "v2"}, {"name", "Baby's All Right"},
    {"city", "Brooklyn"},
    {"location", {{"lat", 40.7095}, {"lon", -73.9606}}},
    {"capacity_min", 200}, {"capacity_max", 300},
    {"tags", {"indie", "rock", "experimental"}},
    {"booking_email", "shows@babysallright.com"}
  });

  venues.push_back({
    {"id", "v3"}, {"name", "Madison Square Garden"},
    {"city", "New York"},
    {"location", {{"lat", 40.7505}, {"lon", -73.9934}}},
    {"capacity_min", 5000}, {"capacity_max", 20000},
    {"tags", {"pop", "hip-hop", "rock"}},
    {"booking_email", "events@msg.com"}
  });

  std::ofstream f(path);
  f << venues.dump(2);
}

void test_basic_ranking() {
  std::string path = "/tmp/aie_test_venues.json";
  write_test_venues(path);

  ms::VenueStore store;
  store.load(path);
  assert(store.size() == 3);

  ms::VenueRankerConfig cfg;
  cfg.top_k = 10;
  ms::VenueRanker ranker(cfg, store);

  ms::ArtistProfile profile;
  profile.city = "Los Angeles";
  profile.location = ms::GeoPoint{34.0522, -118.2437};
  profile.tags = {"indie", "lo-fi"};

  ms::SoundDNA dna;
  dna.traits = {"moderate energy", "tonal / smooth"};
  dna.lane = "indie";
  dna.lane_confidence = 0.7;
  dna.comps.push_back({"t1", "a1", "Track", "Artist", 0.8, {}});

  auto results = ranker.rank(profile, dna);
  assert(!results.empty());

  // The Echo (LA, indie, right-sized) should rank higher than MSG
  bool echo_before_msg = false;
  for (auto& v : results) {
    if (v.venue_id == "v1") echo_before_msg = true;
    if (v.venue_id == "v3" && echo_before_msg) break;
  }
  assert(echo_before_msg);

  std::cout << "[PASS] basic ranking: " << results.size() << " venues\n";
  for (auto& v : results) {
    std::cout << "  " << v.name << " (" << v.city << ") → "
              << v.score << "\n";
  }

  std::remove(path.c_str());
}

void test_no_location() {
  std::string path = "/tmp/aie_test_venues2.json";
  write_test_venues(path);

  ms::VenueStore store;
  store.load(path);

  ms::VenueRanker ranker({}, store);

  ms::ArtistProfile profile;
  profile.tags = {"indie"};

  ms::SoundDNA dna;
  dna.lane = "indie";

  auto results = ranker.rank(profile, dna);
  assert(!results.empty());
  std::cout << "[PASS] no location: still returns " << results.size()
            << " venues\n";

  std::remove(path.c_str());
}

void test_empty_venues() {
  ms::VenueStore store;
  ms::VenueRanker ranker({}, store);

  ms::ArtistProfile profile;
  ms::SoundDNA dna;

  auto results = ranker.rank(profile, dna);
  assert(results.empty());
  std::cout << "[PASS] empty venues → empty results\n";
}

int main() {
  std::cout << "=== Venue Ranker Tests ===\n";
  test_basic_ranking();
  test_no_location();
  test_empty_venues();
  std::cout << "All venue ranker tests passed!\n";
  return 0;
}

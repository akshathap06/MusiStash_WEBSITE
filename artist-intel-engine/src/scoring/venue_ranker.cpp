#include "scoring/venue_ranker.hpp"
#include "core/logging.hpp"
#include <cmath>
#include <algorithm>
#include <unordered_set>

namespace ms {

VenueRanker::VenueRanker(VenueRankerConfig cfg, const VenueStore& venues)
    : cfg_(cfg), venues_(venues) {}

static double haversine_km(double lat1, double lon1,
                           double lat2, double lon2) {
  constexpr double R = 6371.0;
  double dlat = (lat2 - lat1) * M_PI / 180.0;
  double dlon = (lon2 - lon1) * M_PI / 180.0;
  double a = std::sin(dlat / 2) * std::sin(dlat / 2) +
             std::cos(lat1 * M_PI / 180.0) * std::cos(lat2 * M_PI / 180.0) *
             std::sin(dlon / 2) * std::sin(dlon / 2);
  return R * 2.0 * std::atan2(std::sqrt(a), std::sqrt(1 - a));
}

double VenueRanker::distance_score(const std::optional<GeoPoint>& a,
                                   const GeoPoint& b) const {
  if (!a.has_value()) return 0.5;
  double km = haversine_km(a->lat, a->lon, b.lat, b.lon);
  // Decay: score 1.0 at 0km, ~0.5 at 200km, ~0.1 at 1000km
  return std::exp(-km / 300.0);
}

double VenueRanker::capacity_score(int cap_min, int cap_max) const {
  // For v1, prefer mid-size venues (100-500 cap) for emerging artists
  int mid = (cap_min + cap_max) / 2;
  if (mid == 0) return 0.5;
  double ideal = 250.0;
  double diff = std::abs(mid - ideal) / ideal;
  return std::max(0.0, 1.0 - diff);
}

double VenueRanker::tag_match_score(const Venue& v, const SoundDNA& dna,
                                     const ArtistProfile& profile) const {
  if (v.tags.empty()) return 0.3;

  std::unordered_set<std::string> venue_tags(v.tags.begin(), v.tags.end());
  int matches = 0;
  int total = 0;

  // Match against artist tags
  for (auto& tag : profile.tags) {
    ++total;
    if (venue_tags.count(tag)) ++matches;
  }

  // Match against lane
  if (dna.lane.has_value()) {
    ++total;
    if (venue_tags.count(*dna.lane)) ++matches;
  }

  // Match against Sound DNA traits
  for (auto& trait : dna.traits) {
    ++total;
    if (venue_tags.count(trait)) ++matches;
  }

  if (total == 0) return 0.3;
  return static_cast<double>(matches) / total;
}

std::vector<std::string> VenueRanker::explain_match(
    const Venue& v, const SoundDNA& dna) const {
  std::vector<std::string> why;

  if (dna.lane.has_value()) {
    for (auto& tag : v.tags) {
      if (tag == *dna.lane) {
        why.push_back("Venue books " + tag + " — matches your lane");
        break;
      }
    }
  }

  if (!dna.comps.empty()) {
    why.push_back("Similar artists have played venues of this profile");
  }

  if (v.capacity_max > 0 && v.capacity_max <= 500) {
    why.push_back("Right-sized venue for building a live audience");
  }

  if (why.empty())
    why.push_back("General fit based on location and genre overlap");

  return why;
}

std::vector<std::string> VenueRanker::outreach_bullets(
    const Venue& v, const SoundDNA& dna) const {
  std::vector<std::string> pitch;

  if (dna.lane.has_value())
    pitch.push_back("Positioned in the " + *dna.lane +
                     " lane with a growing audience");

  if (!dna.comps.empty())
    pitch.push_back("Drawing comparisons to " +
                     dna.comps[0].artist_name);

  if (!dna.differentiators.empty())
    pitch.push_back("Unique angle: " + dna.differentiators[0]);

  pitch.push_back("Available for support slots and headline opportunities");

  return pitch;
}

std::vector<VenueRec> VenueRanker::rank(const ArtistProfile& profile,
                                         const SoundDNA& dna) const {
  std::vector<VenueRec> results;

  for (auto& v : venues_.venues()) {
    double d = distance_score(profile.location, v.location);
    double c = capacity_score(v.capacity_min, v.capacity_max);
    double t = tag_match_score(v, dna, profile);

    double total = cfg_.w_distance * d + cfg_.w_capacity * c +
                   cfg_.w_tag_match * t;

    VenueRec rec;
    rec.venue_id     = v.id;
    rec.name         = v.name;
    rec.city         = v.city;
    rec.location     = v.location;
    rec.capacity_min = v.capacity_min;
    rec.capacity_max = v.capacity_max;
    rec.score        = total;
    rec.why          = explain_match(v, dna);
    rec.pitch        = outreach_bullets(v, dna);

    results.push_back(std::move(rec));
  }

  std::sort(results.begin(), results.end(),
            [](auto& a, auto& b) { return a.score > b.score; });

  if (static_cast<int>(results.size()) > cfg_.top_k)
    results.resize(cfg_.top_k);

  return results;
}

} // namespace ms

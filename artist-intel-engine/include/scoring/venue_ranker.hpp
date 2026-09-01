#pragma once
#include "core/types.hpp"
#include "data/venue_store.hpp"

namespace ms {

struct VenueRankerConfig {
  int    top_k       = 15;
  double w_distance  = 0.35;
  double w_capacity  = 0.25;
  double w_tag_match = 0.40;
};

class VenueRanker {
public:
  VenueRanker(VenueRankerConfig cfg, const VenueStore& venues);

  std::vector<VenueRec> rank(const ArtistProfile& profile,
                             const SoundDNA& dna) const;

private:
  VenueRankerConfig cfg_;
  const VenueStore& venues_;

  double distance_score(const std::optional<GeoPoint>& a,
                        const GeoPoint& b) const;
  double capacity_score(int cap_min, int cap_max) const;
  double tag_match_score(const Venue& v, const SoundDNA& dna,
                         const ArtistProfile& profile) const;
  std::vector<std::string> explain_match(const Venue& v,
                                         const SoundDNA& dna) const;
  std::vector<std::string> outreach_bullets(const Venue& v,
                                            const SoundDNA& dna) const;
};

} // namespace ms

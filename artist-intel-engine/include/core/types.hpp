#pragma once
#include <string>
#include <vector>
#include <optional>
#include <cstdint>
#include <utility>

namespace ms {

using TrackId    = std::string;
using ArtistId   = std::string;
using VenueId    = std::string;
using InvestorId = std::string;

struct GeoPoint {
  double lat = 0.0;
  double lon = 0.0;
};

struct AudioBuffer {
  std::vector<float> samples;
  int sample_rate = 44100;
};

struct FeatureVector {
  std::vector<float> values;
};

struct Embedding {
  std::vector<float> values;
};

struct SimilarItem {
  TrackId    track_id;
  ArtistId   artist_id;
  std::string track_name;
  std::string artist_name;
  double score = 0.0;
  std::vector<std::string> matching_traits;
};

struct ScoreBreakdown {
  double total = 0.0;
  std::vector<std::pair<std::string, double>> components;
  std::vector<std::string> reasons;
};

struct VenueRec {
  VenueId     venue_id;
  std::string name;
  std::string city;
  GeoPoint    location;
  int capacity_min = 0;
  int capacity_max = 0;
  double score = 0.0;
  std::vector<std::string> why;
  std::vector<std::string> pitch;
};

struct InvestorRec {
  InvestorId  investor_id;
  std::string name;
  std::string type;
  std::string geo;
  double score = 0.0;
  std::vector<std::string> why;
  std::vector<std::string> pitch;
};

struct ArtistProfile {
  std::optional<std::string>  city;
  std::optional<GeoPoint>     location;
  std::optional<std::string>  goal;
  std::vector<std::string>    tags;
};

struct AnalyzeRequest {
  ArtistProfile profile;
};

struct SoundDNA {
  std::vector<std::string>    traits;
  std::vector<std::string>    differentiators;
  std::vector<SimilarItem>    comps;
  std::optional<std::string>  lane;
  std::optional<double>       lane_confidence;
};

struct AnalyzeResponse {
  SoundDNA                    sound_dna;
  ScoreBreakdown              market_fit;
  std::vector<VenueRec>       venues;
  std::vector<InvestorRec>    investors;
  std::vector<std::string>    next_moves;
  std::vector<float>          feature_vector;
  float                       bpm = 0.0f;
  float                       loudness_lufs = -70.0f;
  float                       onset_rate = 0.0f;
};

} // namespace ms

#pragma once
#include "core/types.hpp"
#include "audio/audio_decoder.hpp"
#include "audio/resampler.hpp"
#include "audio/feature_extractor.hpp"
#include "ml/embedder.hpp"
#include "scoring/sound_dna.hpp"
#include "scoring/market_fit.hpp"
#include "scoring/venue_ranker.hpp"
#include "scoring/investor_matcher.hpp"

namespace ms::api {

class AnalyzeHandler {
public:
  AnalyzeHandler(const AudioDecoder& decoder,
                 const Resampler& resampler,
                 const FeatureExtractor& feats,
                 const IEmbedder& embedder,
                 const SoundDNABuilder& dna,
                 const MarketFitScorer& market,
                 const VenueRanker& venues,
                 const InvestorMatcher& investors);

  AnalyzeResponse analyze_file(const std::string& audio_path,
                               const AnalyzeRequest& req) const;

private:
  const AudioDecoder& decoder_;
  const Resampler& resampler_;
  const FeatureExtractor& feats_;
  const IEmbedder& embedder_;
  const SoundDNABuilder& dna_;
  const MarketFitScorer& market_;
  const VenueRanker& venues_;
  const InvestorMatcher& investors_;
};

} // namespace ms::api

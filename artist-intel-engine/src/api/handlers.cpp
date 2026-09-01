#include "api/handlers.hpp"
#include "core/logging.hpp"
#include "core/clock.hpp"
#include <algorithm>

namespace ms::api {

AnalyzeHandler::AnalyzeHandler(const AudioDecoder& decoder,
                               const Resampler& resampler,
                               const FeatureExtractor& feats,
                               const IEmbedder& embedder,
                               const SoundDNABuilder& dna,
                               const MarketFitScorer& market,
                               const VenueRanker& venues,
                               const InvestorMatcher& investors)
    : decoder_(decoder), resampler_(resampler), feats_(feats),
      embedder_(embedder), dna_(dna), market_(market),
      venues_(venues), investors_(investors) {}

AnalyzeResponse AnalyzeHandler::analyze_file(
    const std::string& audio_path,
    const AnalyzeRequest& req) const {

  ScopedTimer timer("analyze_file");
  AnalyzeResponse resp;

  // 1. Decode + resample audio
  log::get()->info("Decoding: {}", audio_path);
  auto audio = decoder_.decode_file(audio_path);
  audio = resampler_.to_sample_rate(audio, 44100);
  log::get()->info("Decoded: {} samples @ {}Hz", audio.samples.size(), audio.sample_rate);

  // 2. Extract classic DSP features (ONCE — this is the expensive step)
  log::get()->info("Extracting features...");
  ScopedTimer feat_timer("feature_extraction");
  auto fv = feats_.extract(audio);
  log::get()->info("Features extracted in {:.1f}ms", feat_timer.elapsed_ms());

  // 3. Use features directly as embedding for v1 (skip re-extraction)
  Embedding emb;
  emb.values = fv.values;

  // 4. Build Sound DNA (comps + traits + differentiators + lane)
  log::get()->info("Building Sound DNA...");
  resp.sound_dna = dna_.build(fv, emb);

  // 5. Compute Market Fit
  double lane_fit = resp.sound_dna.lane_confidence.value_or(0.5);
  double momentum = (fv.values.size() > 11) ?
      std::clamp(static_cast<double>(fv.values[11]), 0.0, 1.0) : 0.5;
  double saturation = 1.0 - std::min(
      static_cast<double>(resp.sound_dna.differentiators.size()) * 0.25, 1.0);
  double replayability = 0.5;
  if (fv.values.size() > 11) {
    double ec = fv.values[11];
    double dr = fv.values[10];
    replayability = std::clamp(ec * 0.6 + (1.0 - dr) * 0.4, 0.0, 1.0);
  }

  log::get()->info("Scoring market fit...");
  resp.market_fit = market_.score(lane_fit, momentum, saturation, replayability);

  // 6. Rank Venues
  log::get()->info("Ranking venues...");
  resp.venues = venues_.rank(req.profile, resp.sound_dna);

  // 7. Match Investors
  log::get()->info("Matching investors...");
  resp.investors = investors_.match(req.profile, resp.sound_dna, resp.market_fit);

  // 8. Consolidate next_moves
  resp.next_moves = market_.next_moves(resp.sound_dna, resp.market_fit);

  // 9. Expose raw feature vector + key audio metadata for learning DB
  resp.feature_vector = fv.values;
  if (fv.values.size() >= 40) {
    resp.onset_rate = fv.values[37];
    resp.bpm = fv.values[38];
    resp.loudness_lufs = fv.values[39];
  }

  log::get()->info("Analysis complete in {:.1f}ms", timer.elapsed_ms());
  log::get()->flush();
  return resp;
}

} // namespace ms::api

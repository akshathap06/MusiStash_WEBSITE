#include "core/config.hpp"
#include "core/logging.hpp"
#include "audio/audio_decoder.hpp"
#include "audio/resampler.hpp"
#include "audio/feature_extractor.hpp"
#include "ml/lane_model.hpp"
#include "data/catalog_store.hpp"
#include "data/vector_index.hpp"
#include "data/venue_store.hpp"
#include "data/investor_store.hpp"
#include "scoring/sound_dna.hpp"
#include "scoring/market_fit.hpp"
#include "scoring/venue_ranker.hpp"
#include "scoring/investor_matcher.hpp"
#include "api/handlers.hpp"
#include "api/http_server.hpp"
#include <memory>
#include <string>

namespace ms {
  std::unique_ptr<IVectorIndex> create_brute_force_index();
}

// Passthrough embedder — handler now uses features directly as embedding,
// so this is never actually called. Exists only to satisfy the interface.
class NoOpEmbedder : public ms::IEmbedder {
public:
  ms::Embedding embed(const ms::AudioBuffer&) const override {
    return ms::Embedding{};
  }
};

int main(int argc, char* argv[]) {
  std::string config_path = "config/default.json";
  for (int i = 1; i < argc - 1; ++i) {
    if (std::string(argv[i]) == "--config")
      config_path = argv[i + 1];
  }

  ms::log::init("info");
  ms::log::get()->info("Artist Intelligence Engine v0.1.0");

  auto& cfg = ms::Config::instance();
  cfg.load(config_path);

  // ── Audio pipeline ──────────────────────────
  ms::AudioDecoder decoder;
  ms::Resampler resampler;

  ms::FeatureExtractorConfig fe_cfg;
  fe_cfg.frame_size = cfg.get("/audio/frame_size", 2048);
  fe_cfg.hop_size   = cfg.get("/audio/hop_size", 512);
  ms::FeatureExtractor feature_extractor(fe_cfg);

  NoOpEmbedder embedder;

  // ── Data stores ─────────────────────────────
  ms::CatalogStore catalog;
  catalog.load(cfg.get<std::string>("/catalog/path", "data/catalog.json"));

  ms::VenueStore venue_store;
  venue_store.load(cfg.get<std::string>("/venues/path", "data/venues.json"));

  ms::InvestorStore investor_store;
  investor_store.load(cfg.get<std::string>("/investors/path", "data/investors.json"));

  // ── Vector index ────────────────────────────
  auto vec_index = ms::create_brute_force_index();
  {
    std::vector<ms::Embedding> embeddings;
    for (auto& t : catalog.tracks())
      embeddings.push_back(t.embedding);
    vec_index->build(embeddings);
  }

  // ── Lane model ──────────────────────────────
  ms::LaneModel lane_model;
  lane_model.load(cfg.get<std::string>("/lanes/path", "data/lanes"));

  // ── Scorers ─────────────────────────────────
  ms::SoundDNAConfig dna_cfg;
  dna_cfg.top_k_comps = cfg.get("/scoring/sound_dna/top_k_comps", 10);
  ms::SoundDNABuilder dna_builder(dna_cfg, catalog, *vec_index,
                                   lane_model.loaded() ? &lane_model : nullptr);

  ms::MarketFitConfig mf_cfg;
  mf_cfg.w_lane_fit      = cfg.get("/scoring/market_fit/w_lane_fit", 0.40);
  mf_cfg.w_momentum      = cfg.get("/scoring/market_fit/w_momentum", 0.20);
  mf_cfg.w_saturation    = cfg.get("/scoring/market_fit/w_saturation", 0.20);
  mf_cfg.w_replayability = cfg.get("/scoring/market_fit/w_replayability", 0.20);
  ms::MarketFitScorer market_scorer(mf_cfg);

  ms::VenueRankerConfig vr_cfg;
  vr_cfg.top_k       = cfg.get("/scoring/venue_ranker/top_k", 15);
  vr_cfg.w_distance  = cfg.get("/scoring/venue_ranker/w_distance", 0.35);
  vr_cfg.w_capacity  = cfg.get("/scoring/venue_ranker/w_capacity", 0.25);
  vr_cfg.w_tag_match = cfg.get("/scoring/venue_ranker/w_tag_match", 0.40);
  ms::VenueRanker venue_ranker(vr_cfg, venue_store);

  ms::InvestorMatcherConfig im_cfg;
  im_cfg.top_k       = cfg.get("/scoring/investor_matcher/top_k", 10);
  im_cfg.w_stage_fit = cfg.get("/scoring/investor_matcher/w_stage_fit", 0.40);
  im_cfg.w_tag_fit   = cfg.get("/scoring/investor_matcher/w_tag_fit", 0.40);
  im_cfg.w_geo_fit   = cfg.get("/scoring/investor_matcher/w_geo_fit", 0.20);
  ms::InvestorMatcher investor_matcher(im_cfg, investor_store);

  // ── Handler ─────────────────────────────────
  auto handler = std::make_shared<ms::api::AnalyzeHandler>(
      decoder, resampler, feature_extractor, embedder,
      dna_builder, market_scorer, venue_ranker, investor_matcher);

  // ── HTTP server ─────────────────────────────
  auto host    = cfg.get<std::string>("/server/host", "0.0.0.0");
  auto port    = cfg.get("/server/port", 8090);
  auto threads = cfg.get("/server/threads", 4);

  ms::api::HttpServer server(host, port, threads, handler);
  server.run();

  return 0;
}

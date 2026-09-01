#include "scoring/investor_matcher.hpp"
#include "core/logging.hpp"
#include <algorithm>
#include <unordered_set>

namespace ms {

InvestorMatcher::InvestorMatcher(InvestorMatcherConfig cfg,
                                 const InvestorStore& store)
    : cfg_(cfg), store_(store) {}

std::string InvestorMatcher::infer_stage(
    const ScoreBreakdown& market_fit) const {
  if (market_fit.total >= 70.0) return "growth";
  if (market_fit.total >= 45.0) return "seed";
  return "pre-seed";
}

double InvestorMatcher::stage_fit_score(const Investor& inv,
                                        const std::string& stage) const {
  // Type-to-stage affinity mapping
  if (stage == "pre-seed") {
    if (inv.type == "pre-seed" || inv.type == "accelerator") return 1.0;
    if (inv.type == "scout" || inv.type == "angel") return 0.8;
    return 0.2;
  }
  if (stage == "seed") {
    if (inv.type == "angel" || inv.type == "seed") return 1.0;
    if (inv.type == "scout" || inv.type == "pre-seed") return 0.6;
    return 0.3;
  }
  // growth
  if (inv.type == "seed" || inv.type == "series-a") return 1.0;
  if (inv.type == "angel") return 0.5;
  return 0.2;
}

double InvestorMatcher::tag_fit_score(const Investor& inv,
                                      const SoundDNA& dna,
                                      const ArtistProfile& profile) const {
  if (inv.thesis_tags.empty()) return 0.3;

  std::unordered_set<std::string> inv_tags(
      inv.thesis_tags.begin(), inv.thesis_tags.end());

  int matches = 0, total = 0;

  // Check music/entertainment meta-tags
  static const std::vector<std::string> meta = {
      "music", "entertainment", "media", "creator economy",
      "audio", "streaming"};
  for (auto& m : meta) {
    ++total;
    if (inv_tags.count(m)) ++matches;
  }

  // Check artist lane/tags
  for (auto& t : profile.tags) {
    ++total;
    if (inv_tags.count(t)) ++matches;
  }
  if (dna.lane.has_value()) {
    ++total;
    if (inv_tags.count(*dna.lane)) ++matches;
  }

  return (total > 0) ? static_cast<double>(matches) / total : 0.3;
}

double InvestorMatcher::geo_fit_score(const Investor& inv,
                                      const ArtistProfile& profile) const {
  if (inv.geo.empty() || !profile.city.has_value()) return 0.5;

  // Simple string match for v1
  if (inv.geo == *profile.city) return 1.0;

  // Partial match (same country/region)
  // Heuristic: if either contains the other
  if (inv.geo.find(*profile.city) != std::string::npos ||
      profile.city->find(inv.geo) != std::string::npos)
    return 0.7;

  return 0.3;
}

std::vector<std::string> InvestorMatcher::explain_match(
    const Investor& inv, const std::string& stage) const {
  std::vector<std::string> why;

  why.push_back("Investor type (" + inv.type +
                ") aligns with your " + stage + " stage");

  if (!inv.thesis_tags.empty()) {
    why.push_back("Thesis includes: " + inv.thesis_tags[0]);
  }

  if (!inv.geo.empty()) {
    why.push_back("Based in " + inv.geo);
  }

  return why;
}

std::vector<std::string> InvestorMatcher::pitch_bullets(
    const Investor& inv, const SoundDNA& dna,
    const ScoreBreakdown& fit) const {
  std::vector<std::string> bullets;

  if (dna.lane.has_value())
    bullets.push_back("Operating in the " + *dna.lane +
                       " lane with clear market positioning");

  bullets.push_back("Market fit score: " +
                     std::to_string(static_cast<int>(fit.total)) +
                     "/100");

  if (!dna.comps.empty())
    bullets.push_back("Comparable to " + dna.comps[0].artist_name +
                       " with differentiated angle");

  if (!dna.differentiators.empty())
    bullets.push_back("Key differentiator: " + dna.differentiators[0]);

  return bullets;
}

std::vector<InvestorRec> InvestorMatcher::match(
    const ArtistProfile& profile,
    const SoundDNA& dna,
    const ScoreBreakdown& market_fit) const {

  std::string stage = infer_stage(market_fit);
  std::vector<InvestorRec> results;

  for (auto& inv : store_.investors()) {
    double sf = stage_fit_score(inv, stage);
    double tf = tag_fit_score(inv, dna, profile);
    double gf = geo_fit_score(inv, profile);

    double total = cfg_.w_stage_fit * sf + cfg_.w_tag_fit * tf +
                   cfg_.w_geo_fit * gf;

    InvestorRec rec;
    rec.investor_id = inv.id;
    rec.name        = inv.name;
    rec.type        = inv.type;
    rec.geo         = inv.geo;
    rec.score       = total;
    rec.why         = explain_match(inv, stage);
    rec.pitch       = pitch_bullets(inv, dna, market_fit);

    results.push_back(std::move(rec));
  }

  std::sort(results.begin(), results.end(),
            [](auto& a, auto& b) { return a.score > b.score; });

  if (static_cast<int>(results.size()) > cfg_.top_k)
    results.resize(cfg_.top_k);

  return results;
}

} // namespace ms

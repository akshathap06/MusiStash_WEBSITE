#include "scoring/market_fit.hpp"
#include "core/logging.hpp"
#include <algorithm>
#include <cmath>

namespace ms {

MarketFitScorer::MarketFitScorer(MarketFitConfig cfg) : cfg_(cfg) {}

ScoreBreakdown MarketFitScorer::score(double lane_fit,
                                       double momentum,
                                       double saturation,
                                       double replayability) const {
  ScoreBreakdown sb;

  double lf = std::clamp(lane_fit, 0.0, 1.0)       * cfg_.w_lane_fit * 100.0;
  double mo = std::clamp(momentum, 0.0, 1.0)        * cfg_.w_momentum * 100.0;
  double sa = std::clamp(saturation, 0.0, 1.0)      * cfg_.w_saturation * 100.0;
  double rp = std::clamp(replayability, 0.0, 1.0)   * cfg_.w_replayability * 100.0;

  sb.total = lf + mo + sa + rp;

  sb.components = {
    {"lane_fit",       lf},
    {"momentum",       mo},
    {"saturation",     sa},
    {"replayability",  rp}
  };

  // Template-based reasons derived from score components
  if (lane_fit > 0.7)
    sb.reasons.push_back("Strong alignment with an established musical lane");
  else if (lane_fit > 0.4)
    sb.reasons.push_back("Moderate lane fit — straddling multiple lanes can be an advantage");
  else
    sb.reasons.push_back("Unique positioning outside established lanes — high differentiation potential");

  if (momentum > 0.6)
    sb.reasons.push_back("Positive engagement momentum signals growing audience interest");
  else
    sb.reasons.push_back("Building momentum — focus on consistent releases and playlist placement");

  if (saturation < 0.4)
    sb.reasons.push_back("Low competition in lane — good window of opportunity");
  else if (saturation > 0.7)
    sb.reasons.push_back("Crowded lane — differentiation and niche targeting are critical");

  if (replayability > 0.6)
    sb.reasons.push_back("High replayability indicators — song structure and energy support repeat listens");
  else
    sb.reasons.push_back("Replayability could improve — consider tighter hooks and consistent energy");

  return sb;
}

std::vector<std::string> MarketFitScorer::next_moves(
    const SoundDNA& dna, const ScoreBreakdown& fit) const {

  std::vector<std::string> moves;

  // Lane-based moves
  if (dna.lane.has_value()) {
    if (dna.lane_confidence.value_or(0) > 0.7) {
      moves.push_back("Double down on your " + *dna.lane +
                       " sound — you're a strong fit for this lane");
    } else {
      moves.push_back("Consider sharpening your sound toward " + *dna.lane +
                       " or exploring adjacent lane crossovers");
    }
  }

  // Score-based moves
  if (fit.total < 40.0) {
    moves.push_back("Focus on building a niche audience before targeting mainstream playlists");
    moves.push_back("Release a 3-track EP to test different sonic approaches");
  } else if (fit.total < 65.0) {
    moves.push_back("Target mid-tier playlists and local tastemakers to build momentum");
    moves.push_back("Collaborate with artists in adjacent lanes to expand reach");
  } else {
    moves.push_back("You're positioned for playlist pitching — prepare press kit and one-sheet");
    moves.push_back("Target sync licensing opportunities matching your sonic profile");
  }

  // Comp-based moves
  if (!dna.comps.empty()) {
    auto& top = dna.comps[0];
    moves.push_back("Study " + top.artist_name +
                     "'s release strategy — your sound closely aligns");
  }

  // Differentiator-based moves
  if (!dna.differentiators.empty()) {
    moves.push_back("Lean into what makes you different: " +
                     dna.differentiators[0]);
  }

  return moves;
}

} // namespace ms

#pragma once
#include "core/types.hpp"

namespace ms {

struct MarketFitConfig {
  double w_lane_fit      = 0.40;
  double w_momentum      = 0.20;
  double w_saturation    = 0.20;
  double w_replayability = 0.20;
};

class MarketFitScorer {
public:
  explicit MarketFitScorer(MarketFitConfig cfg = {});

  ScoreBreakdown score(double lane_fit,
                       double momentum,
                       double saturation,
                       double replayability) const;

  std::vector<std::string> next_moves(const SoundDNA& dna,
                                       const ScoreBreakdown& fit) const;

private:
  MarketFitConfig cfg_;
};

} // namespace ms

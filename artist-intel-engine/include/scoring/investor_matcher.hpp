#pragma once
#include "core/types.hpp"
#include "data/investor_store.hpp"

namespace ms {

struct InvestorMatcherConfig {
  int    top_k       = 10;
  double w_stage_fit = 0.40;
  double w_tag_fit   = 0.40;
  double w_geo_fit   = 0.20;
};

class InvestorMatcher {
public:
  InvestorMatcher(InvestorMatcherConfig cfg, const InvestorStore& store);

  std::vector<InvestorRec> match(const ArtistProfile& profile,
                                 const SoundDNA& dna,
                                 const ScoreBreakdown& market_fit) const;

private:
  InvestorMatcherConfig cfg_;
  const InvestorStore& store_;

  std::string infer_stage(const ScoreBreakdown& market_fit) const;
  double stage_fit_score(const Investor& inv, const std::string& stage) const;
  double tag_fit_score(const Investor& inv, const SoundDNA& dna,
                       const ArtistProfile& profile) const;
  double geo_fit_score(const Investor& inv,
                       const ArtistProfile& profile) const;
  std::vector<std::string> explain_match(const Investor& inv,
                                         const std::string& stage) const;
  std::vector<std::string> pitch_bullets(const Investor& inv,
                                         const SoundDNA& dna,
                                         const ScoreBreakdown& fit) const;
};

} // namespace ms

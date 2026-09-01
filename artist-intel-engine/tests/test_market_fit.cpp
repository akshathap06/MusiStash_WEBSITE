#include "scoring/market_fit.hpp"
#include <cassert>
#include <cmath>
#include <iostream>

void test_perfect_scores() {
  ms::MarketFitScorer scorer;
  auto sb = scorer.score(1.0, 1.0, 1.0, 1.0);
  assert(std::abs(sb.total - 100.0) < 1e-6);
  assert(!sb.components.empty());
  assert(!sb.reasons.empty());
  std::cout << "[PASS] perfect scores → total = " << sb.total << "\n";
}

void test_zero_scores() {
  ms::MarketFitScorer scorer;
  auto sb = scorer.score(0.0, 0.0, 0.0, 0.0);
  assert(std::abs(sb.total) < 1e-6);
  std::cout << "[PASS] zero scores → total = " << sb.total << "\n";
}

void test_mixed_scores() {
  ms::MarketFitScorer scorer;
  auto sb = scorer.score(0.8, 0.3, 0.5, 0.7);

  // Expected: 0.4*0.8*100 + 0.2*0.3*100 + 0.2*0.5*100 + 0.2*0.7*100
  //         = 32 + 6 + 10 + 14 = 62
  assert(std::abs(sb.total - 62.0) < 1e-6);
  assert(sb.components.size() == 4);
  std::cout << "[PASS] mixed scores → total = " << sb.total << "\n";
}

void test_custom_weights() {
  ms::MarketFitConfig cfg;
  cfg.w_lane_fit      = 0.50;
  cfg.w_momentum      = 0.20;
  cfg.w_saturation    = 0.15;
  cfg.w_replayability = 0.15;
  ms::MarketFitScorer scorer(cfg);

  auto sb = scorer.score(1.0, 1.0, 1.0, 1.0);
  assert(std::abs(sb.total - 100.0) < 1e-6);
  std::cout << "[PASS] custom weights → total = " << sb.total << "\n";
}

void test_next_moves() {
  ms::MarketFitScorer scorer;
  auto sb = scorer.score(0.5, 0.5, 0.5, 0.5);

  ms::SoundDNA dna;
  dna.lane = "indie-pop";
  dna.lane_confidence = 0.5;
  dna.comps.push_back({"t1", "a1", "Track 1", "Artist 1", 0.8, {}});
  dna.differentiators = {"unique vocal texture"};

  auto moves = scorer.next_moves(dna, sb);
  assert(!moves.empty());
  std::cout << "[PASS] next_moves generated " << moves.size() << " items\n";
  for (auto& m : moves) std::cout << "  - " << m << "\n";
}

void test_clamping() {
  ms::MarketFitScorer scorer;
  auto sb = scorer.score(2.0, -1.0, 1.5, 0.5);
  // Values should be clamped to [0,1]
  assert(sb.total >= 0.0 && sb.total <= 100.0);
  std::cout << "[PASS] clamping works → total = " << sb.total << "\n";
}

int main() {
  std::cout << "=== Market Fit Tests ===\n";
  test_perfect_scores();
  test_zero_scores();
  test_mixed_scores();
  test_custom_weights();
  test_next_moves();
  test_clamping();
  std::cout << "All market fit tests passed!\n";
  return 0;
}

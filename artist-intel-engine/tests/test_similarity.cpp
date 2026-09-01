#include "ml/similarity.hpp"
#include <cassert>
#include <cmath>
#include <iostream>
#include <vector>

void test_identical_vectors() {
  std::vector<float> a = {1.0f, 2.0f, 3.0f};
  double sim = ms::cosine_similarity(a, a);
  assert(std::abs(sim - 1.0) < 1e-6);
  std::cout << "[PASS] identical vectors → similarity = " << sim << "\n";
}

void test_orthogonal_vectors() {
  std::vector<float> a = {1.0f, 0.0f, 0.0f};
  std::vector<float> b = {0.0f, 1.0f, 0.0f};
  double sim = ms::cosine_similarity(a, b);
  assert(std::abs(sim) < 1e-6);
  std::cout << "[PASS] orthogonal vectors → similarity = " << sim << "\n";
}

void test_opposite_vectors() {
  std::vector<float> a = {1.0f, 2.0f, 3.0f};
  std::vector<float> b = {-1.0f, -2.0f, -3.0f};
  double sim = ms::cosine_similarity(a, b);
  assert(std::abs(sim + 1.0) < 1e-6);
  std::cout << "[PASS] opposite vectors → similarity = " << sim << "\n";
}

void test_top_k() {
  std::vector<float> query = {1.0f, 0.0f, 0.0f};
  std::vector<std::vector<float>> corpus = {
    {0.0f, 1.0f, 0.0f},   // orthogonal
    {1.0f, 0.1f, 0.0f},   // very similar
    {0.5f, 0.5f, 0.0f},   // moderate
    {-1.0f, 0.0f, 0.0f},  // opposite
    {0.9f, 0.1f, 0.1f},   // very similar
  };

  auto results = ms::top_k_similar(query, corpus, 3);
  assert(results.size() == 3);
  assert(results[0].first == 1 || results[0].first == 4);
  std::cout << "[PASS] top_k returns " << results.size()
            << " results, top score = " << results[0].second << "\n";
}

void test_empty_vectors() {
  std::vector<float> a, b;
  double sim = ms::cosine_similarity(a, b);
  assert(sim == 0.0);
  std::cout << "[PASS] empty vectors → similarity = 0\n";
}

int main() {
  std::cout << "=== Similarity Tests ===\n";
  test_identical_vectors();
  test_orthogonal_vectors();
  test_opposite_vectors();
  test_top_k();
  test_empty_vectors();
  std::cout << "All similarity tests passed!\n";
  return 0;
}

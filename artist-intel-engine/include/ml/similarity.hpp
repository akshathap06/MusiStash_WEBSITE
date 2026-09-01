#pragma once
#include <vector>

namespace ms {

double cosine_similarity(const std::vector<float>& a,
                         const std::vector<float>& b);

std::vector<std::pair<int, double>> top_k_similar(
    const std::vector<float>& query,
    const std::vector<std::vector<float>>& corpus,
    int k);

} // namespace ms

#pragma once
#include "ml/embedder.hpp"
#include <string>
#include <memory>

namespace ms {

struct OnnxEmbedderConfig {
  std::string model_path;
  int target_sample_rate = 48000;
};

class OnnxEmbedder : public IEmbedder {
public:
  explicit OnnxEmbedder(OnnxEmbedderConfig cfg);
  ~OnnxEmbedder() override;

  Embedding embed(const AudioBuffer& audio) const override;

private:
  OnnxEmbedderConfig cfg_;
  struct Impl;
  std::unique_ptr<Impl> impl_;
};

} // namespace ms

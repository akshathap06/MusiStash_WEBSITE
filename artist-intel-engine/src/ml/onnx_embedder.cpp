#include "ml/onnx_embedder.hpp"
#include "core/errors.hpp"
#include "core/logging.hpp"

#ifdef AIE_HAS_ONNX
#include <onnxruntime_cxx_api.h>
#endif

namespace ms {

struct OnnxEmbedder::Impl {
#ifdef AIE_HAS_ONNX
  Ort::Env env{ORT_LOGGING_LEVEL_WARNING, "aie"};
  Ort::SessionOptions session_opts;
  std::unique_ptr<Ort::Session> session;
#endif
};

OnnxEmbedder::OnnxEmbedder(OnnxEmbedderConfig cfg) : cfg_(std::move(cfg)) {
  impl_ = std::make_unique<Impl>();
#ifdef AIE_HAS_ONNX
  impl_->session_opts.SetIntraOpNumThreads(1);
  impl_->session = std::make_unique<Ort::Session>(
      impl_->env, cfg_.model_path.c_str(), impl_->session_opts);
  log::get()->info("ONNX model loaded: {}", cfg_.model_path);
#else
  log::get()->warn("ONNX Runtime not available; OnnxEmbedder is a stub");
#endif
}

OnnxEmbedder::~OnnxEmbedder() = default;

Embedding OnnxEmbedder::embed(const AudioBuffer& audio) const {
#ifdef AIE_HAS_ONNX
  // Prepare input tensor from audio samples
  auto memory_info = Ort::MemoryInfo::CreateCpu(
      OrtArenaAllocator, OrtMemTypeDefault);

  std::vector<int64_t> input_shape = {
      1, static_cast<int64_t>(audio.samples.size())};

  auto input_tensor = Ort::Value::CreateTensor<float>(
      memory_info,
      const_cast<float*>(audio.samples.data()),
      audio.samples.size(),
      input_shape.data(),
      input_shape.size());

  const char* input_names[]  = {"audio"};
  const char* output_names[] = {"embedding"};

  auto output = impl_->session->Run(
      Ort::RunOptions{nullptr},
      input_names, &input_tensor, 1,
      output_names, 1);

  auto* data = output[0].GetTensorData<float>();
  auto shape = output[0].GetTensorTypeAndShapeInfo().GetShape();
  int dim = static_cast<int>(shape.back());

  Embedding emb;
  emb.values.assign(data, data + dim);
  return emb;
#else
  throw EngineError(ErrorCode::kEmbeddingError,
                    "ONNX Runtime not compiled in");
#endif
}

} // namespace ms

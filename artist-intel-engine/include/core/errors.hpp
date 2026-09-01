#pragma once
#include <stdexcept>
#include <string>

namespace ms {

enum class ErrorCode {
  kOk = 0,
  kAudioDecodeError,
  kFeatureExtractionError,
  kEmbeddingError,
  kCatalogNotLoaded,
  kInvalidRequest,
  kInternalError,
};

class EngineError : public std::runtime_error {
public:
  EngineError(ErrorCode code, const std::string& msg)
      : std::runtime_error(msg), code_(code) {}

  ErrorCode code() const { return code_; }

private:
  ErrorCode code_;
};

} // namespace ms

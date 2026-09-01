#pragma once
#include "core/types.hpp"
#include <string>

namespace ms {

class AudioDecoder {
public:
  AudioBuffer decode_file(const std::string& path) const;
};

} // namespace ms

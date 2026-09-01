#include "core/clock.hpp"
#include "core/logging.hpp"

namespace ms {

ScopedTimer::ScopedTimer(const std::string& label)
    : label_(label), start_(std::chrono::steady_clock::now()) {}

ScopedTimer::~ScopedTimer() {
  auto ms = elapsed_ms();
  log::get()->debug("[timer] {} → {:.2f}ms", label_, ms);
}

double ScopedTimer::elapsed_ms() const {
  auto now = std::chrono::steady_clock::now();
  return std::chrono::duration<double, std::milli>(now - start_).count();
}

} // namespace ms

#pragma once
#include <chrono>
#include <string>

namespace ms {

class ScopedTimer {
public:
  explicit ScopedTimer(const std::string& label);
  ~ScopedTimer();

  ScopedTimer(const ScopedTimer&) = delete;
  ScopedTimer& operator=(const ScopedTimer&) = delete;

  double elapsed_ms() const;

private:
  std::string label_;
  std::chrono::steady_clock::time_point start_;
};

} // namespace ms

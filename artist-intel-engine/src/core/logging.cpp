#include "core/logging.hpp"
#include <spdlog/sinks/stdout_color_sinks.h>
#include <chrono>

namespace ms::log {

static std::shared_ptr<spdlog::logger> s_logger;

void init(const std::string& level) {
  if (!s_logger) {
    s_logger = spdlog::stdout_color_mt("aie");
    s_logger->set_pattern("[%Y-%m-%d %H:%M:%S.%e] [%^%l%$] [%n] %v");
    spdlog::flush_every(std::chrono::seconds(1));
  }
  s_logger->set_level(spdlog::level::from_str(level));
}

std::shared_ptr<spdlog::logger> get() {
  if (!s_logger) init("info");
  return s_logger;
}

void flush() {
  if (s_logger) s_logger->flush();
}

} // namespace ms::log

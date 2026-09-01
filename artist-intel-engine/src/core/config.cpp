#include "core/config.hpp"
#include "core/logging.hpp"
#include <fstream>

namespace ms {

Config& Config::instance() {
  static Config cfg;
  return cfg;
}

void Config::load(const std::string& path) {
  std::ifstream f(path);
  if (!f.is_open()) {
    log::get()->warn("Config file not found: {}, using defaults", path);
    cfg_ = nlohmann::json::object();
    return;
  }
  cfg_ = nlohmann::json::parse(f, nullptr, /*allow_exceptions=*/false);
  if (cfg_.is_discarded()) {
    log::get()->error("Failed to parse config: {}", path);
    cfg_ = nlohmann::json::object();
  }
  log::get()->info("Loaded config from {}", path);
}

} // namespace ms

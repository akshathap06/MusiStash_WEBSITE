#include "data/investor_store.hpp"
#include "core/logging.hpp"
#include <nlohmann/json.hpp>
#include <fstream>

namespace ms {

void InvestorStore::load(const std::string& path) {
  std::ifstream f(path);
  if (!f.is_open()) {
    log::get()->warn("Investor database not found: {}", path);
    return;
  }

  auto j = nlohmann::json::parse(f, nullptr, false);
  if (j.is_discarded() || !j.is_array()) {
    log::get()->error("Invalid investor JSON: {}", path);
    return;
  }

  investors_.clear();
  investors_.reserve(j.size());

  for (auto& item : j) {
    Investor inv;
    inv.id          = item.value("id", "");
    inv.name        = item.value("name", "");
    inv.type        = item.value("type", "");
    inv.geo         = item.value("geo", "");
    inv.thesis_tags = item.value("thesis_tags", std::vector<std::string>{});
    inv.check_size  = item.value("check_size", "");

    investors_.push_back(std::move(inv));
  }

  log::get()->info("Loaded {} investors", investors_.size());
}

} // namespace ms

#pragma once
#include <spdlog/spdlog.h>
#include <memory>

namespace ms::log {

void init(const std::string& level = "info");
std::shared_ptr<spdlog::logger> get();
void flush();

} // namespace ms::log

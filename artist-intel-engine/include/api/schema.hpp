#pragma once
#include "core/types.hpp"
#include <nlohmann/json.hpp>

namespace ms::api {

nlohmann::json to_json(const AnalyzeResponse& r);
AnalyzeRequest parse_request_json(const nlohmann::json& j);

nlohmann::json error_json(const std::string& message, int code = 500);

} // namespace ms::api

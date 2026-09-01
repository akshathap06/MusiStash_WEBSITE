#pragma once
#include <string>
#include <nlohmann/json.hpp>

namespace ms {

class Config {
public:
  static Config& instance();

  void load(const std::string& path);

  template <typename T>
  T get(const std::string& json_pointer, T default_val) const {
    try {
      return cfg_.at(nlohmann::json::json_pointer(json_pointer)).get<T>();
    } catch (...) {
      return default_val;
    }
  }

  const nlohmann::json& raw() const { return cfg_; }

private:
  Config() = default;
  nlohmann::json cfg_;
};

} // namespace ms

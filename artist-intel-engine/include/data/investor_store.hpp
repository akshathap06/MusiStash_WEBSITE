#pragma once
#include "core/types.hpp"
#include <vector>
#include <string>

namespace ms {

struct Investor {
  InvestorId  id;
  std::string name;
  std::string type;
  std::string geo;
  std::vector<std::string> thesis_tags;
  std::string check_size;
};

class InvestorStore {
public:
  void load(const std::string& path);
  const std::vector<Investor>& investors() const { return investors_; }
  int size() const { return static_cast<int>(investors_.size()); }

private:
  std::vector<Investor> investors_;
};

} // namespace ms

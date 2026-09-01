#pragma once
#include "core/types.hpp"
#include <vector>
#include <string>

namespace ms {

struct Venue {
  VenueId     id;
  std::string name;
  std::string city;
  GeoPoint    location;
  int capacity_min = 0;
  int capacity_max = 0;
  std::vector<std::string> tags;
  std::string booking_email;
};

class VenueStore {
public:
  void load(const std::string& path);
  const std::vector<Venue>& venues() const { return venues_; }
  int size() const { return static_cast<int>(venues_.size()); }

private:
  std::vector<Venue> venues_;
};

} // namespace ms

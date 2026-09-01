#pragma once
#include "api/handlers.hpp"
#include <string>
#include <memory>

namespace ms::api {

class HttpServer {
public:
  HttpServer(const std::string& host, int port, int threads,
             std::shared_ptr<AnalyzeHandler> handler);

  void run();
  void stop();

private:
  std::string host_;
  int port_;
  int threads_;
  std::shared_ptr<AnalyzeHandler> handler_;
  bool running_ = false;
};

} // namespace ms::api

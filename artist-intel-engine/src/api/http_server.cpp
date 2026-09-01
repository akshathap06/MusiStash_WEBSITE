#include "api/http_server.hpp"
#include "api/schema.hpp"
#include "core/logging.hpp"
#include "core/errors.hpp"
#include <httplib.h>
#include <fstream>
#include <functional>

namespace ms::api {

HttpServer::HttpServer(const std::string& host, int port, int threads,
                       std::shared_ptr<AnalyzeHandler> handler)
    : host_(host), port_(port), threads_(threads),
      handler_(std::move(handler)) {}

void HttpServer::run() {
  httplib::Server svr;

  // Kill the keep-alive timeout — this was causing 5s response delays
  svr.set_keep_alive_timeout(1);
  svr.set_read_timeout(30, 0);
  svr.set_write_timeout(30, 0);
  svr.set_payload_max_length(50 * 1024 * 1024); // 50MB uploads

  // ── CORS preflight ───────────────────────
  svr.Options(".*", [](const httplib::Request&, httplib::Response& res) {
    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
    res.set_header("Access-Control-Allow-Headers", "Content-Type");
    res.status = 204;
  });

  // ── Health check ─────────────────────────
  svr.Get("/health", [](const httplib::Request&, httplib::Response& res) {
    nlohmann::json j;
    j["status"]  = "ok";
    j["service"] = "artist-intel-engine";
    j["version"] = "0.1.0";
    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_content(j.dump(), "application/json");
  });

  // ── POST /v1/analyze ────────────────────
  auto handler_ptr = handler_;

  svr.Post("/v1/analyze", [handler_ptr](const httplib::Request& req,
                                         httplib::Response& res) {
    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_header("Connection", "close");

    try {
      log::get()->info("Received analyze request");
      log::get()->flush();

      std::string audio_path;
      nlohmann::json profile_json = nlohmann::json::object();

      if (req.has_file("audio")) {
        auto file = req.get_file_value("audio");
        std::string ext = ".bin";
        auto dot = file.filename.rfind('.');
        if (dot != std::string::npos)
          ext = file.filename.substr(dot);
        audio_path = "/tmp/aie_upload_" +
                     std::to_string(std::hash<std::string>{}(file.content)) +
                     ext;
        std::ofstream f(audio_path, std::ios::binary);
        f.write(file.content.data(),
                static_cast<std::streamsize>(file.content.size()));
        f.close();
        log::get()->info("Saved upload: {} ({} bytes, ext={})",
                         audio_path, file.content.size(), ext);
      }

      if (req.has_file("profile")) {
        auto prof = req.get_file_value("profile");
        profile_json = nlohmann::json::parse(
            prof.content, nullptr, false);
        if (profile_json.is_discarded())
          profile_json = nlohmann::json::object();
      }

      if (audio_path.empty()) {
        auto err = error_json("Missing 'audio' in multipart body", 400);
        res.status = 400;
        res.set_content(err.dump(), "application/json");
        return;
      }

      auto analyze_req = parse_request_json(profile_json);
      auto result = handler_ptr->analyze_file(audio_path, analyze_req);

      std::remove(audio_path.c_str());

      auto resp_json = to_json(result);
      res.set_content(resp_json.dump(2), "application/json");
      log::get()->info("Response sent");
      log::get()->flush();

    } catch (const EngineError& e) {
      log::get()->error("EngineError: {}", e.what());
      auto err = error_json(e.what(), static_cast<int>(e.code()));
      res.status = 500;
      res.set_content(err.dump(), "application/json");
    } catch (const std::exception& e) {
      log::get()->error("Error: {}", e.what());
      auto err = error_json(e.what());
      res.status = 500;
      res.set_content(err.dump(), "application/json");
    }
  });

  log::get()->info("Starting server on {}:{}", host_, port_);
  log::get()->flush();
  running_ = true;
  svr.listen(host_, port_);
}

void HttpServer::stop() {
  running_ = false;
  log::get()->info("Server stopping");
}

} // namespace ms::api

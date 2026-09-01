# MusiStash Artist Intelligence Engine

C++20 service that ingests an artist's audio track and returns:

- **Sound DNA** — traits, comparable artists, differentiators, lane assignment
- **Market Fit** — weighted score breakdown + actionable next moves
- **Venue Targets** — ranked venues with match rationale + outreach angles
- **Investor/Partner Fit** — ranked targets with pitch framing

## Quick Start

```bash
# Configure and build
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j$(nproc)

# Run server
./build/artist-intel-engine --config config/default.json

# Health check
curl http://localhost:8090/health

# Analyze a track
curl -X POST http://localhost:8090/v1/analyze \
  -F audio=@track.mp3 \
  -F profile='{"city":"Los Angeles","goal":"shows","tags":["indie","lo-fi"]}'
```

## Build Options

| CMake Option       | Default | Description                          |
|--------------------|---------|--------------------------------------|
| `AIE_ENABLE_ONNX`  | OFF     | Build with ONNX Runtime embedder     |
| `AIE_ENABLE_FAISS` | OFF     | Build with FAISS vector index        |
| `AIE_BUILD_TESTS`  | ON      | Build unit tests                     |

## Dependencies

Fetched automatically via CMake FetchContent:

- [nlohmann/json](https://github.com/nlohmann/json) — JSON parsing
- [spdlog](https://github.com/gabime/spdlog) — Logging
- [Crow](https://github.com/CrowCpp/Crow) — HTTP server

Optional (must be installed separately):

- ONNX Runtime — neural audio embeddings (Phase 6)
- FAISS — approximate nearest-neighbor search (Phase 2)

## Architecture

```
POST /v1/analyze
  → decode + resample audio
  → extract DSP features
  → embed (dummy v1 / ONNX v2)
  → Sound DNA (comps + traits + lane)
  → Market Fit (score breakdown)
  → Venue ranking
  → Investor matching
  → consolidated next_moves
  → JSON response
```

## Project Layout

```
artist-intel-engine/
  include/          # Public headers per module
  src/              # Implementation files
  tests/            # Unit tests
  config/           # Runtime configuration
```

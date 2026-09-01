cmake_minimum_required(VERSION 3.20)
project(artist-intel-engine VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

# ──────────────────────────────────────────────
# Options
# ──────────────────────────────────────────────
option(AIE_ENABLE_ONNX   "Build with ONNX Runtime embedder"  OFF)
option(AIE_ENABLE_FAISS  "Build with FAISS vector index"      OFF)
option(AIE_BUILD_TESTS   "Build unit tests"                   ON)

# ──────────────────────────────────────────────
# Dependencies (via FetchContent for portability)
# ──────────────────────────────────────────────
include(FetchContent)

FetchContent_Declare(json
  GIT_REPOSITORY https://github.com/nlohmann/json.git
  GIT_TAG        v3.11.3
)

FetchContent_Declare(spdlog
  GIT_REPOSITORY https://github.com/gabime/spdlog.git
  GIT_TAG        v1.14.1
)

FetchContent_Declare(httplib
  GIT_REPOSITORY https://github.com/yhirose/cpp-httplib.git
  GIT_TAG        v0.18.3
)

FetchContent_MakeAvailable(json spdlog httplib)

# ──────────────────────────────────────────────
# Sources
# ──────────────────────────────────────────────
set(AIE_SOURCES
  src/core/config.cpp
  src/core/logging.cpp
  src/core/clock.cpp

  src/audio/fft.cpp
  src/audio/audio_decoder.cpp
  src/audio/resampler.cpp
  src/audio/feature_extractor.cpp
  src/audio/mel_spectrogram.cpp

  src/ml/similarity.cpp
  src/ml/normalizer.cpp
  src/ml/lane_model.cpp

  src/data/catalog_store.cpp
  src/data/venue_store.cpp
  src/data/investor_store.cpp
  src/data/vector_index_brute.cpp

  src/scoring/sound_dna.cpp
  src/scoring/market_fit.cpp
  src/scoring/venue_ranker.cpp
  src/scoring/investor_matcher.cpp

  src/api/schema.cpp
  src/api/handlers.cpp
  src/api/http_server.cpp
)

if(AIE_ENABLE_ONNX)
  list(APPEND AIE_SOURCES src/ml/onnx_embedder.cpp)
endif()

if(AIE_ENABLE_FAISS)
  list(APPEND AIE_SOURCES src/data/vector_index_faiss.cpp)
endif()

# ──────────────────────────────────────────────
# Library (for linking into tests + main)
# ──────────────────────────────────────────────
add_library(aie_lib STATIC ${AIE_SOURCES})
target_include_directories(aie_lib PUBLIC include)
target_link_libraries(aie_lib PUBLIC
  nlohmann_json::nlohmann_json
  spdlog::spdlog
  httplib::httplib
)

if(AIE_ENABLE_ONNX)
  find_package(onnxruntime REQUIRED)
  target_link_libraries(aie_lib PUBLIC onnxruntime::onnxruntime)
  target_compile_definitions(aie_lib PUBLIC AIE_HAS_ONNX=1)
endif()

if(AIE_ENABLE_FAISS)
  find_package(faiss REQUIRED)
  target_link_libraries(aie_lib PUBLIC faiss)
  target_compile_definitions(aie_lib PUBLIC AIE_HAS_FAISS=1)
endif()

# ──────────────────────────────────────────────
# Executable
# ──────────────────────────────────────────────
add_executable(artist-intel-engine src/main.cpp)
target_link_libraries(artist-intel-engine PRIVATE aie_lib)

# ──────────────────────────────────────────────
# Tests
# ──────────────────────────────────────────────
if(AIE_BUILD_TESTS)
  enable_testing()

  foreach(TEST_NAME test_similarity test_market_fit test_venue_ranker)
    add_executable(${TEST_NAME} tests/${TEST_NAME}.cpp)
    target_link_libraries(${TEST_NAME} PRIVATE aie_lib)
    add_test(NAME ${TEST_NAME} COMMAND ${TEST_NAME})
  endforeach()
endif()

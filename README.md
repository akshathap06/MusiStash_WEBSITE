# MusiStash: AI Platform for Independent Artists

**[musistash.com](https://musistash.com/)** · React · TypeScript · Python (FastAPI) · C++20 · PostgreSQL · Redis · Supabase

MusiStash helps independent artists understand their own value and keep ownership of their work. It scores artists using streaming, social and audio data, matches them with venues, collaborators and backers, and gives fans a way to discover and support artists early.

**Traction:** 5.5K+ users, 50+ artists, and 50K+ artists scored by the analysis models.

## What's in this repo

This is the web platform plus the services behind it:

| Component | Stack | What it does |
| --- | --- | --- |
| Web app (`src/`) | React, TypeScript, Vite, Tailwind, shadcn/ui, Capacitor (iOS) | Artist discovery, profiles, projects, dashboards, AI tools |
| API gateway (`api-gateway/`) | Python, FastAPI, Alembic, PostgreSQL, Redis | Orchestrates analysis requests, caching, and persistence |
| Artist Intelligence Engine (`artist-intel-engine/`) | C++20, Crow, nlohmann/json, spdlog | Audio ingestion → DSP features → "Sound DNA", market-fit score, venue and investor matching |
| Data backend (`backend/`) | Python, FastAPI | Artist data from Spotify, Last.fm, Deezer, MusicBrainz, Billboard, plus Gemini-powered research |
| Database & auth (`supabase/`) | Supabase (Postgres, Auth, Storage, Edge Functions) | Users, profiles, projects, row-level security |

## Architecture

```mermaid
flowchart LR
    U[Web / iOS app<br/>React + TypeScript] --> SB[(Supabase<br/>Auth · Postgres · Storage)]
    U --> GW[API gateway<br/>FastAPI]
    GW --> AIE[Artist Intelligence Engine<br/>C++20 · Crow]
    GW --> PG[(PostgreSQL<br/>pgvector)]
    GW --> RD[(Redis cache)]
    GW --> LLM[LLM analysis]
    U --> BE[Data backend<br/>FastAPI]
    BE --> EXT[Spotify · Last.fm · Deezer<br/>MusicBrainz · Billboard]
```

### Artist Intelligence Engine

The engine is a standalone C++20 HTTP service. A single `POST /v1/analyze` call takes an audio track and an artist profile and returns:

- **Sound DNA:** audio traits, comparable artists, and differentiators
- **Market Fit:** a weighted score breakdown with suggested next moves
- **Venue targets:** ranked venues with match reasoning
- **Investor and partner fit:** ranked targets with pitch framing

It has unit tests for similarity, market-fit scoring and venue ranking. See [`artist-intel-engine/README.md`](./artist-intel-engine/README.md).

## Running locally

```bash
# Web app
npm install
# create .env with VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_URL (optional: VITE_LASTFM_API_KEY)
npm run dev

# Self-hosted services (Postgres, Redis, local LLM, API gateway)
docker compose up

# C++ engine
cd artist-intel-engine
cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build -j
./build/artist-intel-engine --config config/default.json
```

Deployment notes are in [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## Security notes

- Secrets are read from environment variables and are never committed. Admin scripts such as `scripts/dedupe-users.js` require `SUPABASE_SERVICE_ROLE_KEY` to be set at runtime.
- Only the public Supabase anon key is used in the client. All data access goes through row-level security policies.

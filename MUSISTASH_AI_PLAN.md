# MusiStash AI — Build Plan

> The AI tool that separates MusiStash from everything else.
> Takes audio + artist → delivers commercial potential, market fit, investor matching, growth projections, ROI estimation, and career strategy.

---

## Vision

MusiStash AI is a unified intelligence engine that answers one question from two sides:

- **For artists**: "What should I do next, and how much will it yield?"
- **For investors**: "Is this artist worth investing in, and what's my ROI?"

It combines real audio DSP (C++ engine), live market data (Spotify/charts/socials), a self-training knowledge base, and LLM reasoning into a single analysis pipeline that no competitor has.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     MusiStash AI Engine                         │
├──────────┬──────────┬──────────┬──────────┬─────────────────────┤
│  Audio   │  Artist  │  Market  │ Training │   Output Layer      │
│  Layer   │  Layer   │  Layer   │  Agent   │                     │
├──────────┼──────────┼──────────┼──────────┼─────────────────────┤
│ C++ DSP  │ Spotify  │ Charts   │ Web      │ Commercial Score    │
│ 40-dim   │ MBrainz  │ Trends   │ Scraper  │ Market Fit          │
│ features │ Socials  │ Comps    │ Curator  │ Investor Match      │
│ Sound DNA│ Streams  │ Bench-   │ Trainer  │ Growth Projection   │
│ BPM/Key  │ Growth   │ marks    │          │ ROI Estimation      │
│          │          │          │          │ Career Strategy     │
└──────────┴──────────┴──────────┴──────────┴─────────────────────┘
                          │
                ┌─────────▼─────────┐
                │  Knowledge DB     │
                │  (PostgreSQL +    │
                │   pgvector)       │
                │                   │
                │  artist_intel     │
                │  market_benchmarks│
                │  success_patterns │
                │  training_data    │
                └───────────────────┘
```

---

## Build Phases

### Phase 1: Knowledge Database + Scoring Engine ✅ COMPLETE
- [x] Design and create knowledge DB tables (artist_intelligence, market_benchmarks, success_patterns, training_data)
- [x] Build unified `MusiStashAI` scoring service that combines audio + artist + market data
- [x] Commercial Potential Score (multi-factor: audio quality, market fit, streaming momentum, social engagement)
- [x] Market Fit Analysis (genre benchmarks, saturation, regional opportunity)
- [x] Growth Projection Model (comparable artist trajectories, momentum scoring)
- [x] ROI Estimation (revenue projections, risk-adjusted returns)
- [x] Career Strategy Generator (LLM-powered, data-backed next moves)
- [x] Data collection agent (Spotify trending, genre benchmarks, success patterns)
- [x] AI API routes (9 endpoints)
- [x] Frontend AI Analysis page with full dashboard
- [x] Risk assessment engine with mitigations
- [x] Revenue source breakdown by career stage

### Phase 2: Data Collection Agent
- [ ] Spotify trending data collector (runs daily — top charts, viral, new releases)
- [ ] Artist trajectory tracker (weekly snapshots of followers, streams, popularity)
- [ ] Billboard/chart data collector
- [ ] Genre benchmark calculator (avg streams, followers, growth by genre/region)
- [ ] Success pattern identifier (what do artists who break out have in common?)
- [ ] Feed all collected data into knowledge DB

### Phase 3: Investor Intelligence
- [ ] Investor matching engine (use real investor profiles from platform)
- [ ] ROI calculator based on comparable artist exits/deals
- [ ] Investment thesis matching (investor preferences vs artist sound/stage)
- [ ] Risk scoring (market saturation, genre trends, artist consistency)
- [ ] Portfolio view for investors (track multiple artists)

### Phase 4: Self-Training Loop
- [ ] Feedback collection (did the prediction match reality?)
- [ ] Model calibration from outcomes
- [ ] A/B testing of scoring weights
- [ ] Training data curator agent (pulls from web, validates, stores)
- [ ] Periodic model retraining pipeline

### Phase 5: Frontend Integration
- [ ] Unified AI Analysis page (single page for full intelligence report)
- [ ] Investor Dashboard (portfolio, ROI tracking, recommendations)
- [ ] Career Strategy view (timeline, milestones, projections)
- [ ] Growth charts and trend visualization
- [ ] Mobile integration (Capacitor)

---

## Data Model (Knowledge DB)

### `artist_intelligence` — Snapshots of artist data over time
```sql
id, artist_name, spotify_id, snapshot_date,
followers, monthly_listeners, popularity,
top_track_streams, total_streams_est,
genre_primary, genre_secondary,
social_followers_ig, social_followers_tt, social_followers_yt,
growth_rate_30d, growth_rate_90d,
market_region, career_stage,
created_at
```

### `market_benchmarks` — Industry benchmarks by genre/region
```sql
id, genre, region, metric_name, metric_value,
percentile_25, percentile_50, percentile_75, percentile_90,
sample_size, calculated_at
```

### `success_patterns` — What breakout artists have in common
```sql
id, pattern_name, pattern_type,
audio_features_json, market_conditions_json,
success_metric, success_value,
confidence, sample_size,
created_at
```

### `training_data` — Curated training examples for the AI
```sql
id, source, source_url, data_type,
artist_name, artist_spotify_id,
features_json, outcome_json,
quality_score, validated,
collected_at, collector_agent
```

### `investment_outcomes` — Track investment results
```sql
id, investor_id, artist_id,
investment_amount, investment_date,
current_value, roi_percent,
status, exit_date,
created_at
```

---

## Scoring Model: Commercial Potential (0–100)

| Component | Weight | Source | Metric |
|-----------|--------|--------|--------|
| Audio Quality | 20% | C++ engine | Sound DNA lane confidence + production metrics |
| Market Fit | 25% | Benchmarks DB | Artist metrics vs genre percentiles |
| Streaming Momentum | 20% | Spotify API | Growth rate, playlist adds, viral indicators |
| Social Engagement | 15% | Social APIs | Engagement rate, follower growth, content consistency |
| Industry Signals | 10% | Training data | Press, playlist curator interest, sync potential |
| Historical Pattern Match | 10% | pgvector similarity | Similarity to artists who broke out |

---

## Scoring Model: ROI Estimation

```
base_revenue = comparable_artist_avg_revenue(stage, genre)
growth_multiplier = growth_projection(momentum, market_fit)
risk_factor = risk_score(saturation, consistency, market_conditions)

estimated_annual_revenue = base_revenue * growth_multiplier
roi_estimate = (estimated_annual_revenue * years - investment) / investment
risk_adjusted_roi = roi_estimate * (1 - risk_factor)
```

---

## API Endpoints (New)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/ai/analyze` | Full MusiStash AI analysis (audio + artist) |
| GET | `/api/ai/artist-intelligence/{name}` | Artist intelligence report |
| GET | `/api/ai/market-benchmarks/{genre}` | Genre market benchmarks |
| POST | `/api/ai/growth-projection` | Growth projection for an artist |
| POST | `/api/ai/roi-estimate` | ROI estimation for an investment |
| POST | `/api/ai/career-strategy` | AI career strategy recommendations |
| GET | `/api/ai/investor-matches/{artist}` | Investor matches for an artist |
| POST | `/api/ai/training/collect` | Trigger data collection agent |
| GET | `/api/ai/training/stats` | Training data statistics |

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Audio DSP | C++ engine (40-feature extraction) |
| Scoring Engine | Python (FastAPI) |
| Knowledge DB | PostgreSQL + pgvector |
| Caching | Redis |
| Primary LLM | Ollama (Mistral 7B) |
| Fallback LLM | Google Gemini |
| Data Collection | Python async + httpx |
| Music Data | Spotify API, MusicBrainz, Billboard |
| Similarity | pgvector cosine distance |
| Frontend | React + shadcn/ui + Recharts |

---

## What Makes This Different

1. **Real DSP** — Not just metadata. We analyze the actual audio with a C++ engine extracting 40 acoustic features.
2. **Self-training** — The AI gets smarter over time from real outcomes, not just static rules.
3. **Dual perspective** — Same data answers both artist and investor questions.
4. **Data-backed career strategy** — Not generic advice. Specific recommendations based on what worked for similar artists.
5. **Live market context** — Benchmarks update daily from real streaming/social data.

---

## File Locations

| File | Purpose |
|------|---------|
| `api-gateway/services/musistash_ai.py` | Core AI scoring engine |
| `api-gateway/services/data_collector.py` | Data collection agent |
| `api-gateway/models/knowledge_db.py` | Knowledge DB models |
| `api-gateway/routes/ai_routes.py` | AI API endpoints |
| `src/pages/AIAnalysis.tsx` | Unified AI analysis page |
| `src/components/ui/CommercialScoreDisplay.tsx` | Commercial score component |
| `src/components/ui/GrowthProjectionChart.tsx` | Growth projection chart |
| `src/components/ui/ROIEstimateDisplay.tsx` | ROI estimation component |
| `src/components/ui/CareerStrategyDisplay.tsx` | Career strategy component |

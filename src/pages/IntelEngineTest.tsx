import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, FileAudio, Loader2, Zap, Music2, Target, TrendingUp,
  MapPin, DollarSign, ChevronRight, Star, Users, Building2,
  Fingerprint, BarChart3, Navigation, Mail, Lightbulb, X,
  Brain, ThumbsUp, ThumbsDown, Activity, Database, Clock
} from 'lucide-react';
import { BACKEND_URL, AIE_ENGINE_URL, API_ENDPOINTS } from '@/config/api';

interface SimilarItem {
  track_id: string;
  artist_id: string;
  track_name: string;
  artist_name: string;
  score: number;
  matching_traits: string[];
}

interface ScoreComponent {
  name: string;
  value: number;
}

interface VenueRec {
  venue_id: string;
  name: string;
  city: string;
  location: { lat: number; lon: number };
  capacity_min: number;
  capacity_max: number;
  score: number;
  why: string[];
  pitch: string[];
}

interface InvestorRec {
  investor_id: string;
  name: string;
  type: string;
  geo: string;
  score: number;
  why: string[];
  pitch: string[];
}

interface Prediction {
  adjusted_score: number;
  confidence: number;
  similar_count: number;
  historical_avg: number | null;
  raw_score: number;
}

interface AudioMeta {
  bpm: number;
  loudness_lufs: number;
  onset_rate: number;
  num_features: number;
}

interface AnalyzeResult {
  analysis_id?: string;
  sound_dna: {
    traits: string[];
    differentiators: string[];
    comps: SimilarItem[];
    lane?: string;
    lane_confidence?: number;
  };
  market_fit: {
    total: number;
    components: ScoreComponent[];
    reasons: string[];
  };
  venues: VenueRec[];
  investors: InvestorRec[];
  next_moves: string[];
  prediction?: Prediction;
  audio_meta?: AudioMeta;
  feature_vector?: number[];
}

interface LearningStats {
  total_analyses: number;
  total_feedback: number;
  total_catalog_entries: number;
  avg_market_fit_score: number;
  positive_feedback_count: number;
  feedback_rate: number;
}

const ScoreRing = ({ score, size = 120, label }: { score: number; size?: number; label: string }) => {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#22c55e' : score >= 45 ? '#eab308' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius}
          stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius}
          stroke={color} strokeWidth="8" fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-1000" />
        <text x={size / 2} y={size / 2 + 8} textAnchor="middle"
          className="fill-white text-2xl font-bold" transform={`rotate(90, ${size / 2}, ${size / 2})`}>
          {Math.round(score)}
        </text>
      </svg>
      <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
    </div>
  );
};

const ComponentBar = ({ name, value, max }: { name: string; value: number; max: number }) => {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const label = name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-300">{label}</span>
        <span className="text-white font-medium">{value.toFixed(1)}</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8 }} className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
      </div>
    </div>
  );
};

const ConfidenceBadge = ({ confidence }: { confidence: number }) => {
  const pct = Math.round(confidence * 100);
  const color = pct >= 60 ? 'text-green-400 bg-green-500/15 border-green-500/20'
    : pct >= 30 ? 'text-yellow-400 bg-yellow-500/15 border-yellow-500/20'
    : 'text-gray-400 bg-white/10 border-white/10';

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${color}`}>
      <Brain className="w-3 h-3 inline mr-1" />
      {pct}% confidence
    </span>
  );
};

export default function IntelEngineTest() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [goal, setGoal] = useState('shows');
  const [tags, setTags] = useState('');
  const [artistName, setArtistName] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [learningStats, setLearningStats] = useState<LearningStats | null>(null);
  const [useGateway, setUseGateway] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(API_ENDPOINTS.learningStats())
      .then(r => r.json())
      .then(setLearningStats)
      .catch(() => {});
  }, [result]);

  const handleFile = (f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    setFeedbackSent(false);
  };

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setFeedbackSent(false);
    const start = Date.now();

    try {
      const fd = new FormData();

      if (useGateway) {
        fd.append('file', file);
        if (city) fd.append('city', city);
        if (goal) fd.append('goal', goal);
        if (tags) fd.append('tags', tags);
        if (artistName) fd.append('artist_name', artistName);

        const res = await fetch(API_ENDPOINTS.uploadTrack(), { method: 'POST', body: fd });
        if (!res.ok) throw new Error(`Gateway returned ${res.status}: ${await res.text()}`);
        const data: AnalyzeResult = await res.json();
        setResult(data);
      } else {
        fd.append('audio', file);
        const profile: Record<string, unknown> = {};
        if (city) profile.city = city;
        if (goal) profile.goal = goal;
        if (tags) profile.tags = tags.split(',').map(t => t.trim()).filter(Boolean);
        fd.append('profile', JSON.stringify(profile));

        const res = await fetch(API_ENDPOINTS.engineAnalyze(), { method: 'POST', body: fd });
        if (!res.ok) throw new Error(`Engine returned ${res.status}`);
        const data: AnalyzeResult = await res.json();
        setResult(data);
      }
      setElapsed(Date.now() - start);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async (positive: boolean) => {
    if (!result?.analysis_id) return;
    try {
      await fetch(API_ENDPOINTS.feedback(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysis_id: result.analysis_id,
          outcome_type: positive ? 'positive' : 'negative',
          outcome_value: positive ? 1.0 : 0.0,
        }),
      });
      setFeedbackSent(true);
    } catch {}
  };

  const maxComponent = result
    ? Math.max(...result.market_fit.components.map(c => c.value), 1)
    : 1;

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Fingerprint className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Artist Intelligence Engine</h1>
              <p className="text-xs text-gray-500">
                C++ DSP + Learning DB + Local LLM
                {learningStats && (
                  <span className="ml-2 text-blue-400">
                    {learningStats.total_analyses} analyses learned
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
              <input type="checkbox" checked={useGateway} onChange={e => setUseGateway(e.target.checked)}
                className="w-3 h-3 rounded" />
              Use API Gateway (learning + cache)
            </label>
            {result && (
              <span className="text-xs text-gray-500">
                <Clock className="w-3 h-3 inline mr-1" />
                {(elapsed / 1000).toFixed(1)}s
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Upload + Profile Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* File Upload */}
          <div className="lg:col-span-2">
            <div
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all
                ${file ? 'border-blue-500/50 bg-blue-500/5' : 'border-white/20 hover:border-white/40 bg-white/5'}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
            >
              <input ref={fileRef} type="file" className="hidden" accept="audio/*"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
              {file ? (
                <div className="flex items-center justify-center gap-4">
                  <FileAudio className="w-10 h-10 text-blue-400" />
                  <div className="text-left">
                    <p className="font-medium text-white">{file.name}</p>
                    <p className="text-sm text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); setFile(null); setResult(null); }}
                    className="ml-4 p-1 rounded-full hover:bg-white/10"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                  <p className="text-gray-300 font-medium">Drop an audio file or click to browse</p>
                  <p className="text-sm text-gray-500 mt-1">MP3, WAV, FLAC, M4A &middot; Up to 50MB</p>
                </>
              )}
            </div>
          </div>

          {/* Artist Profile */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Artist Profile (optional)</h3>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Artist Name</label>
              <input value={artistName} onChange={e => setArtistName(e.target.value)} placeholder="Your artist name"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">City</label>
              <input value={city} onChange={e => setCity(e.target.value)} placeholder="Los Angeles"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Goal</label>
              <select value={goal} onChange={e => setGoal(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none">
                <option value="shows">Shows / Touring</option>
                <option value="streams">Streaming Growth</option>
                <option value="funding">Funding / Investment</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Genre Tags (comma-separated)</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="indie, lo-fi, dream-pop"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-blue-500 focus:outline-none" />
            </div>
          </div>
        </div>

        {/* Analyze Button */}
        <button onClick={analyze} disabled={!file || loading}
          className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all
            ${file && !loading
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-500/25'
              : 'bg-white/10 text-gray-500 cursor-not-allowed'}`}>
          {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</> : <><Zap className="w-5 h-5" /> Analyze Track</>}
        </button>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">{error}</div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="space-y-8">

              {/* ── AUDIO META + LEARNING CONFIDENCE ── */}
              {(result.audio_meta || result.prediction) && (
                <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-lg font-bold">Audio Analysis</h2>
                    {result.prediction && (
                      <div className="ml-auto">
                        <ConfidenceBadge confidence={result.prediction.confidence} />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {result.audio_meta && (
                        <>
                          <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                            <p className="text-2xl font-bold text-white">
                              {result.audio_meta.bpm > 0 ? Math.round(result.audio_meta.bpm) : '?'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">BPM</p>
                          </div>
                          <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                            <p className="text-2xl font-bold text-white">
                              {result.audio_meta.loudness_lufs > -70 ? result.audio_meta.loudness_lufs.toFixed(1) : '?'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">LUFS</p>
                          </div>
                          <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                            <p className="text-2xl font-bold text-white">
                              {result.audio_meta.onset_rate.toFixed(1)}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">Onsets/sec</p>
                          </div>
                          <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                            <p className="text-2xl font-bold text-white">{result.audio_meta.num_features}</p>
                            <p className="text-xs text-gray-400 mt-1">Features</p>
                          </div>
                        </>
                      )}
                      {result.prediction && (
                        <>
                          <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                            <p className="text-2xl font-bold text-blue-400">
                              {result.prediction.adjusted_score.toFixed(0)}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">Adjusted Score</p>
                          </div>
                          <div className="bg-white/5 rounded-xl p-4 text-center border border-white/5">
                            <p className="text-2xl font-bold text-purple-400">{result.prediction.similar_count}</p>
                            <p className="text-xs text-gray-400 mt-1">Similar Tracks</p>
                          </div>
                        </>
                      )}
                    </div>

                    {result.prediction && result.prediction.historical_avg !== null && (
                      <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                        <div className="flex items-center gap-2 text-sm text-blue-300">
                          <Brain className="w-4 h-4" />
                          <span>
                            Learning DB found {result.prediction.similar_count} similar past analyses.
                            Historical average market fit: {result.prediction.historical_avg.toFixed(1)}/100.
                            {result.prediction.adjusted_score > result.prediction.raw_score
                              ? ' History suggests higher potential than raw analysis.'
                              : result.prediction.adjusted_score < result.prediction.raw_score
                              ? ' History suggests more conservative expectations.'
                              : ' Historical data aligns with the raw analysis.'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ── SOUND DNA ── */}
              <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                  <Fingerprint className="w-5 h-5 text-purple-400" />
                  <h2 className="text-lg font-bold">Sound DNA</h2>
                  {result.sound_dna.lane && (
                    <span className="ml-auto px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-medium">
                      Lane: {result.sound_dna.lane}
                      {result.sound_dna.lane_confidence != null &&
                        ` (${(result.sound_dna.lane_confidence * 100).toFixed(0)}%)`}
                    </span>
                  )}
                </div>
                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">Sonic Traits</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.sound_dna.traits.map((t, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-full bg-blue-500/15 text-blue-300 text-sm border border-blue-500/20">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">What Makes You Different</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.sound_dna.differentiators.map((d, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 text-sm border border-emerald-500/20">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                      Top Comparable Artists ({result.sound_dna.comps.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {result.sound_dna.comps.map((c, i) => (
                        <div key={c.track_id}
                          className="flex items-center gap-4 bg-white/5 rounded-xl p-4 border border-white/5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold shrink-0">
                            {i + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-white truncate">{c.artist_name}</p>
                            <p className="text-xs text-gray-400 truncate">{c.track_name}</p>
                            {c.matching_traits.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {c.matching_traits.map((t, j) => (
                                  <span key={j} className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-gray-400">{t}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-lg font-bold text-blue-400">{(c.score * 100).toFixed(0)}%</span>
                            <p className="text-[10px] text-gray-500">match</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* ── MARKET FIT ── */}
              <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                  <BarChart3 className="w-5 h-5 text-yellow-400" />
                  <h2 className="text-lg font-bold">Market Fit</h2>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="flex justify-center gap-6">
                      <ScoreRing score={result.market_fit.total} size={140} label="Raw Score" />
                      {result.prediction && (
                        <ScoreRing score={result.prediction.adjusted_score} size={140} label="Adjusted" />
                      )}
                    </div>
                    <div className="md:col-span-2 space-y-3">
                      {result.market_fit.components.map(c => (
                        <ComponentBar key={c.name} name={c.name} value={c.value} max={maxComponent} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 space-y-2">
                    <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Analysis</h4>
                    {result.market_fit.reasons.map((r, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <ChevronRight className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* ── NEXT MOVES ── */}
              <section className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                  <Lightbulb className="w-5 h-5 text-blue-400" />
                  <h2 className="text-lg font-bold">Recommended Next Moves</h2>
                </div>
                <div className="p-6 space-y-3">
                  {result.next_moves.map((m, i) => (
                    <div key={i} className="flex items-start gap-3 bg-white/5 rounded-xl p-4 border border-white/5">
                      <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-sm text-gray-200 leading-relaxed">{m}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── VENUES + INVESTORS ── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-green-400" />
                    <h2 className="text-lg font-bold">Target Venues</h2>
                    <span className="ml-auto text-xs text-gray-500">{result.venues.length} ranked</span>
                  </div>
                  <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
                    {result.venues.map((v, i) => (
                      <div key={v.venue_id} className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg bg-green-500/20 flex items-center justify-center text-xs font-bold text-green-400">{i + 1}</div>
                          <div className="flex-1">
                            <p className="font-medium text-white">{v.name}</p>
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {v.city} &middot; {v.capacity_min}-{v.capacity_max} cap
                            </p>
                          </div>
                          <span className="text-sm font-bold text-green-400">{(v.score * 100).toFixed(0)}%</span>
                        </div>
                        <div className="space-y-1 pl-10">
                          {v.why.map((w, j) => <p key={j} className="text-xs text-gray-400">&bull; {w}</p>)}
                        </div>
                        {v.pitch.length > 0 && (
                          <details className="pl-10">
                            <summary className="text-xs text-blue-400 cursor-pointer">Outreach Angle</summary>
                            <div className="mt-1 space-y-1">
                              {v.pitch.map((p, j) => <p key={j} className="text-xs text-gray-400">&bull; {p}</p>)}
                            </div>
                          </details>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-amber-400" />
                    <h2 className="text-lg font-bold">Investor / Partner Fit</h2>
                    <span className="ml-auto text-xs text-gray-500">{result.investors.length} matched</span>
                  </div>
                  <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
                    {result.investors.map((inv, i) => (
                      <div key={inv.investor_id} className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-xs font-bold text-amber-400">{i + 1}</div>
                          <div className="flex-1">
                            <p className="font-medium text-white">{inv.name}</p>
                            <p className="text-xs text-gray-400">{inv.type} &middot; {inv.geo}</p>
                          </div>
                          <span className="text-sm font-bold text-amber-400">{(inv.score * 100).toFixed(0)}%</span>
                        </div>
                        <div className="space-y-1 pl-10">
                          {inv.why.map((w, j) => <p key={j} className="text-xs text-gray-400">&bull; {w}</p>)}
                        </div>
                        {inv.pitch.length > 0 && (
                          <details className="pl-10">
                            <summary className="text-xs text-purple-400 cursor-pointer">Pitch Framing</summary>
                            <div className="mt-1 space-y-1">
                              {inv.pitch.map((p, j) => <p key={j} className="text-xs text-gray-400">&bull; {p}</p>)}
                            </div>
                          </details>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* ── FEEDBACK ── */}
              {result.analysis_id && (
                <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
                    <Database className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-lg font-bold">Improve the Model</h2>
                  </div>
                  <div className="p-6">
                    {feedbackSent ? (
                      <div className="text-center py-4">
                        <p className="text-green-400 font-medium">Thanks! Your feedback helps the model learn.</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Analysis ID: {result.analysis_id}
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <p className="text-sm text-gray-300">
                          Was this analysis accurate and helpful? Your feedback trains the prediction model.
                        </p>
                        <div className="flex gap-4">
                          <button onClick={() => submitFeedback(true)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500/15 border border-green-500/30 text-green-400 hover:bg-green-500/25 transition-all">
                            <ThumbsUp className="w-5 h-5" /> Accurate
                          </button>
                          <button onClick={() => submitFeedback(false)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-all">
                            <ThumbsDown className="w-5 h-5" /> Not Accurate
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ── LEARNING STATS ── */}
              {learningStats && learningStats.total_analyses > 0 && (
                <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                    <Database className="w-4 h-4 inline mr-2" />
                    Learning System Stats
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <p className="text-xl font-bold text-white">{learningStats.total_analyses}</p>
                      <p className="text-xs text-gray-400">Total Analyses</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white">{learningStats.total_feedback}</p>
                      <p className="text-xs text-gray-400">Feedback Entries</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white">{learningStats.total_catalog_entries}</p>
                      <p className="text-xs text-gray-400">Catalog Tracks</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white">{learningStats.avg_market_fit_score}</p>
                      <p className="text-xs text-gray-400">Avg Market Fit</p>
                    </div>
                  </div>
                </section>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

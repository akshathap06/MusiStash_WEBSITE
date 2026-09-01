import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, MapPin, Mail, Music2, Sparkles, ChevronRight, Search, Zap,
  Upload, FileAudio, ArrowLeft, Star, Phone, Globe, Users, Loader2,
  X, ExternalLink, Navigation, Copy, Check, TrendingUp, BarChart3,
  Shield, Cpu, Database, Activity, ArrowRight, DollarSign, AlertCircle,
  Target, Ticket, Disc, ShoppingBag, Megaphone, Film, Bus, ChevronDown,
  Lightbulb, Clock, Rocket, Music, Handshake, Eye, Youtube, PlayCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import EmailPitchAssistant from '@/components/ui/EmailPitchAssistant';
import { BACKEND_URL, API_ENDPOINTS } from '@/config/api';
import axios from 'axios';

// ═══════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════

interface StrategyItem {
  title: string;
  category: string;
  timeframe: string;
  expected_outcome: string;
  actions: string[];
  rationale: string;
  difficulty: string;
  estimated_cost: string;
}

interface AIResult {
  artist: { name: string; stage: string; metrics: Record<string, any> };
  scores: {
    commercial_potential: number;
    breakdown: Record<string, number>;
    weights: Record<string, number>;
  };
  market_fit: { score: number; genre_percentile: number; benchmarks: any[] };
  growth_projection: {
    monthly_growth_rate: number;
    projected_followers_12m: number;
    growth_multiple: number;
    trajectory: string;
    projections: { month: number; projected_followers: number; projected_popularity: number }[];
  };
  roi_estimate: {
    share_price: number;
    total_shares_available: number;
    investment_categories: {
      id: string; label: string; cost: number; expected_revenue: number;
      roi_percent: number; shares_needed: number; per_share_cost: number; per_share_return: number;
      venue_tier?: string;
    }[];
    total_cost: number; total_expected_revenue: number; total_roi_percent: number;
    estimated_annual_revenue: number; estimated_3yr_revenue: number;
    revenue_sources: Record<string, number>; confidence: string;
  };
  risk_assessment: { overall: string; score: number; factors: any[]; mitigations: string[] };
  career_strategy: string;
  career_strategy_structured?: StrategyItem[] | null;
  youtube?: {
    artist_videos: { id: string; title: string; thumbnail: string; channel: string; published: string; url: string; type: string }[];
    strategy_videos: { id: string; title: string; thumbnail: string; channel: string; published: string; url: string; type: string; query?: string }[];
    channel?: { channel_id: string; title: string; subscribers: number; video_count: number; view_count: number; thumbnail: string } | null;
  };
  data_quality: Record<string, any>;
}

type SecondaryTool = 'venue-finder' | 'email-generator' | 'audio-analyzer';

interface Venue {
  id: string; name: string; address: string; phone: string; website: string;
  rating: number; total_ratings: number; types: string[]; location: string;
  estimated_capacity: string; booking_difficulty: 'easy' | 'medium' | 'hard';
  genre_suitability?: number; booking_approach?: string; description?: string;
  booking_requirements?: string[]; amenities?: string[];
}

// ═══════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════

const fmt = (n: number) => new Intl.NumberFormat().format(n);
const fmtUSD = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const scoreColor = (s: number) => s >= 70 ? 'text-green-400' : s >= 40 ? 'text-yellow-400' : 'text-red-400';
const scoreBg = (s: number) => s >= 70 ? 'from-green-500/20 to-green-500/5' : s >= 40 ? 'from-yellow-500/20 to-yellow-500/5' : 'from-red-500/20 to-red-500/5';
const riskColor = (r: string) => r === 'low' ? 'text-green-400 bg-green-500/10 border-green-500/20' : r === 'medium' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

const categoryIcons: Record<string, any> = {
  single_show: Ticket, album_production: Disc, merch_run: ShoppingBag,
  marketing_campaign: Megaphone, music_video: Film, tour_support: Bus,
};

// ═══════════════════════════════════════════════════════════════════
// Investment ROI Tab (with interactive sliders)
// ═══════════════════════════════════════════════════════════════════

const InvestmentROITab = ({ roi, artistName, stage }: { roi: AIResult['roi_estimate']; artistName: string; stage: string }) => {
  const [shares, setShares] = useState<Record<string, number>>({});
  const get = (id: string) => shares[id] ?? 0;
  const set = (id: string, v: number) => setShares(p => ({ ...p, [id]: v }));

  const totalInvested = roi.investment_categories.reduce((s, c) => s + get(c.id) * c.per_share_cost, 0);
  const totalReturn = roi.investment_categories.reduce((s, c) => { const n = get(c.id); return n === 0 ? s : s + n * c.per_share_return; }, 0);
  const totalROI = totalInvested > 0 ? ((totalReturn - totalInvested) / totalInvested) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Share Price', value: fmtUSD(roi.share_price), color: 'text-blue-400' },
          { label: 'Your Investment', value: fmtUSD(totalInvested), color: 'text-white' },
          { label: 'Expected Return', value: fmtUSD(totalReturn), color: totalReturn > totalInvested ? 'text-green-400' : 'text-gray-400' },
          { label: 'Your ROI', value: `${totalROI > 0 ? '+' : ''}${totalROI.toFixed(1)}%`, color: totalROI > 0 ? 'text-green-400' : 'text-gray-400' },
        ].map(s => (
          <Card key={s.label} className="bg-white/[0.03] border-white/5">
            <CardContent className="p-4 text-center">
              <div className="text-xs text-gray-500">{s.label}</div>
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            Invest in {artistName}
            <Badge variant="outline" className="ml-2 border-blue-500/30 text-blue-400 text-xs capitalize">{stage}</Badge>
          </CardTitle>
          <p className="text-sm text-gray-500">Select shares per category. Each share costs {fmtUSD(roi.share_price)}.</p>
        </CardHeader>
        <CardContent className="space-y-5">
          {roi.investment_categories.map(cat => {
            const Icon = categoryIcons[cat.id] || DollarSign;
            const n = get(cat.id);
            const maxShares = cat.shares_needed * 3;
            const inv = n * cat.per_share_cost;
            const ret = n * cat.per_share_return;
            const r = inv > 0 ? ((ret - inv) / inv) * 100 : 0;
            return (
              <motion.div key={cat.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-blue-500/20 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center"><Icon className="w-5 h-5 text-blue-400" /></div>
                    <div>
                      <div className="text-sm font-semibold text-white">{cat.label}</div>
                      <div className="text-xs text-gray-500">
                        Est. cost: {fmtUSD(cat.cost)} · {cat.shares_needed} shares needed · ROI: <span className={cat.roi_percent >= 0 ? 'text-green-400' : 'text-red-400'}>{cat.roi_percent >= 0 ? '+' : ''}{cat.roi_percent}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={maxShares}
                      value={n}
                      onChange={e => set(cat.id, Math.max(0, Math.min(maxShares, parseInt(e.target.value) || 0)))}
                      className="w-20 h-8 bg-white/5 border border-white/10 rounded-lg text-center text-white text-sm font-bold focus:outline-none focus:border-blue-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <div className="text-right min-w-[60px]">
                      <div className="text-xs text-gray-500">{fmtUSD(inv)}</div>
                    </div>
                  </div>
                </div>
                <Slider value={[n]} onValueChange={([v]) => set(cat.id, v)} max={maxShares} step={1} className="mb-2" />
                <AnimatePresence>
                  {n > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                      <span className="text-xs text-gray-400">Return on {n} shares</span>
                      <span className={`text-xs font-bold ${r >= 0 ? 'text-green-400' : 'text-red-400'}`}>{fmtUSD(ret)} ({r >= 0 ? '+' : ''}{r.toFixed(0)}%)</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader><CardTitle className="text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-400" /> Revenue Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="mb-4"><div className="text-sm text-gray-400">Est. Annual Revenue</div><div className="text-3xl font-black text-white">{fmtUSD(roi.estimated_annual_revenue)}</div></div>
            {Object.entries(roi.revenue_sources).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between"><span className="text-sm text-gray-400 capitalize">{k}</span><span className="text-sm font-medium text-white">{fmtUSD(v as number)}</span></div>
            ))}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between"><span className="text-sm text-gray-400">3-Year Total</span><span className="text-sm font-bold text-blue-400">{fmtUSD(roi.estimated_3yr_revenue)}</span></div>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader><CardTitle className="text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> Total Investment ROI</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20"><div className="text-sm text-green-300 mb-1">All Categories Combined</div><div className="text-3xl font-black text-green-400">+{roi.total_roi_percent}%</div><div className="text-xs text-green-300/70 mt-1">If all shares fully funded</div></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-white/[0.03]"><div className="text-xs text-gray-500">Full Cost</div><div className="text-lg font-bold text-white">{fmtUSD(roi.total_cost)}</div></div>
              <div className="p-3 rounded-lg bg-white/[0.03]"><div className="text-xs text-gray-500">Full Return</div><div className="text-lg font-bold text-green-400">{fmtUSD(roi.total_expected_revenue)}</div></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// Venue Finder
// ═══════════════════════════════════════════════════════════════════

interface VFState { location: string; genre: string; venueType: string; searching: boolean; results: Venue[]; error: string | null; selectedVenue: Venue | null; }

const VenueFinderTool = ({ state, setState, onEmail }: { state: VFState; setState: React.Dispatch<React.SetStateAction<VFState>>; onEmail: (v: Venue) => void }) => {
  const search = async () => {
    if (!state.location.trim()) return;
    setState(p => ({ ...p, searching: true, error: null, results: [] }));
    try {
      const fd = new FormData(); fd.append('location', state.location); fd.append('venue_types', state.venueType === 'all' ? '' : state.venueType); fd.append('artist_genre', state.genre); fd.append('capacity_range', '');
      const r = await fetch(`${BACKEND_URL}/api/agent/discover-venues`, { method: 'POST', body: fd });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || `Error: ${r.status}`);
      const d = await r.json();
      if (d.status === 'success' && d.venues) setState(p => ({ ...p, results: d.venues, searching: false })); else throw new Error('No venues found');
    } catch (e: any) { setState(p => ({ ...p, error: e.message, searching: false })); }
  };
  const ds = (d: string) => ({ easy: 'bg-green-500/20 text-green-400', medium: 'bg-yellow-500/20 text-yellow-400', hard: 'bg-red-500/20 text-red-400' }[d] || 'bg-gray-500/20 text-gray-400');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Input placeholder="City (e.g., Los Angeles)" value={state.location} onChange={e => setState(p => ({ ...p, location: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 h-12 rounded-xl" />
        <Input placeholder="Your genre" value={state.genre} onChange={e => setState(p => ({ ...p, genre: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 h-12 rounded-xl" />
        <Select value={state.venueType} onValueChange={v => setState(p => ({ ...p, venueType: v }))}><SelectTrigger className="bg-white/5 border-white/10 text-white h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{['all','music venues','concert halls','clubs','bars'].map(v => <SelectItem key={v} value={v}>{v === 'all' ? 'All Venues' : v.charAt(0).toUpperCase() + v.slice(1)}</SelectItem>)}</SelectContent></Select>
      </div>
      <Button onClick={search} disabled={state.searching || !state.location.trim()} className="w-full bg-blue-600 hover:bg-blue-500 h-12 font-bold rounded-xl">{state.searching ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Searching...</> : <><Search className="w-4 h-4 mr-2" />Find Venues</>}</Button>
      {state.error && <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">{state.error}</div>}
      {state.results.length > 0 && (
        <div className="space-y-3">{state.results.map((v, i) => (
          <motion.div key={v.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:border-blue-500/30 transition-colors cursor-pointer" onClick={() => onEmail(v)}>
            <div className="flex justify-between items-start"><div><h4 className="text-white font-semibold">{v.name}</h4><p className="text-gray-500 text-sm">{v.address}</p></div>{v.rating > 0 && <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-400 fill-current" /><span className="text-white text-sm">{v.rating.toFixed(1)}</span></div>}</div>
            <div className="flex gap-2 mt-2"><Badge className={`text-xs ${ds(v.booking_difficulty)}`}>{v.booking_difficulty}</Badge><span className="text-gray-500 text-xs">{v.estimated_capacity} cap</span></div>
          </motion.div>
        ))}</div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// Audio Analyzer
// ═══════════════════════════════════════════════════════════════════

interface AAState { file: File | null; analyzing: boolean; results: any; error: string | null; }

const AudioAnalyzerTool = ({ state, setState }: { state: AAState; setState: React.Dispatch<React.SetStateAction<AAState>> }) => {
  const ref = useRef<HTMLInputElement>(null);
  const analyze = async () => {
    if (!state.file) return;
    setState(p => ({ ...p, analyzing: true, error: null }));
    try {
      const fd = new FormData(); fd.append('file', state.file);
      const r = await fetch(`${BACKEND_URL}/api/trial/analyze-audio`, { method: 'POST', body: fd });
      if (!r.ok) throw new Error('Analysis failed');
      const d = await r.json();
      if (d.status === 'success') setState(p => ({ ...p, results: { bpm: d.analysis?.bpm || 120, key: `${d.analysis?.key || '?'} ${d.analysis?.mode || ''}`.trim(), energy: d.analysis?.energy || 0.5, commercial: d.analysis?.commercial_score || 0.5, mood: d.analysis?.emotional_category || 'Unknown', genre: d.genre_prediction || 'Unknown' }, analyzing: false }));
    } catch (e: any) { setState(p => ({ ...p, error: e.message, analyzing: false })); }
  };
  return (
    <div className="space-y-6">
      <div onClick={() => ref.current?.click()} className="border-2 border-dashed border-white/15 rounded-2xl p-10 text-center cursor-pointer hover:border-blue-500/40 transition-all">
        <input ref={ref} type="file" accept="audio/*" onChange={e => { const f = e.target.files?.[0]; if (f) setState(p => ({ ...p, file: f, results: null, error: null })); }} className="hidden" />
        <FileAudio className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        {state.file ? <><p className="text-white font-semibold">{state.file.name}</p><p className="text-gray-500 text-sm">{(state.file.size / 1024 / 1024).toFixed(2)} MB</p></> : <><p className="text-white font-semibold">Drop audio file here</p><p className="text-gray-500 text-sm">MP3, WAV, FLAC (Max 10MB)</p></>}
      </div>
      <Button onClick={analyze} disabled={!state.file || state.analyzing} className="w-full bg-blue-600 hover:bg-blue-500 h-12 font-bold rounded-xl">{state.analyzing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analyzing...</> : <><Zap className="w-4 h-4 mr-2" />Analyze Track</>}</Button>
      {state.results && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white/[0.03] rounded-xl p-4 text-center border border-white/5"><div className="text-2xl font-bold text-blue-400">{Math.round(state.results.bpm)}</div><div className="text-xs text-gray-500">BPM</div></div>
          <div className="bg-white/[0.03] rounded-xl p-4 text-center border border-white/5"><div className="text-xl font-bold text-green-400">{state.results.key}</div><div className="text-xs text-gray-500">Key</div></div>
          <div className="bg-white/[0.03] rounded-xl p-4 text-center border border-white/5"><div className="text-2xl font-bold text-purple-400">{Math.round(state.results.energy * 100)}%</div><div className="text-xs text-gray-500">Energy</div></div>
          <div className="bg-white/[0.03] rounded-xl p-4 text-center border border-white/5"><div className="text-2xl font-bold text-orange-400">{Math.round(state.results.commercial * 100)}%</div><div className="text-xs text-gray-500">Commercial</div></div>
        </motion.div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════

const AITrial = () => {
  const [artistName, setArtistName] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AIResult | null>(null);
  const [dbArtistCount, setDbArtistCount] = useState<number | null>(null);

  const [secondaryTool, setSecondaryTool] = useState<SecondaryTool | null>(null);
  const [vfState, setVfState] = useState<VFState>({ location: '', genre: '', venueType: 'all', searching: false, results: [], error: null, selectedVenue: null });
  const [aaState, setAaState] = useState<AAState>({ file: null, analyzing: false, results: null, error: null });
  const [emailVenue, setEmailVenue] = useState<Venue | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    axios.get(API_ENDPOINTS.trainingDashboard()).then(r => {
      const count = r.data?.artist_intelligence_count ?? r.data?.total_artists;
      if (typeof count === 'number') setDbArtistCount(count);
    }).catch(() => {});
  }, []);

  const runAnalysis = async () => {
    if (!artistName.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      let data: any;
      if (audioFile) {
        const fd = new FormData(); fd.append('artist_name', artistName); fd.append('file', audioFile);
        const r = await axios.post(API_ENDPOINTS.aiAnalyze(), fd);
        data = r.data;
      } else {
        const r = await axios.get(API_ENDPOINTS.aiArtistIntelligence(artistName));
        data = r.data;
      }
      setResult(data);
      if (data?.data_quality?.knowledge_db_artists) setDbArtistCount(data.data_quality.knowledge_db_artists);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Analysis failed — check backend connection');
    } finally { setLoading(false); }
  };

  const tools = [
    { id: 'venue-finder' as SecondaryTool, icon: MapPin, title: 'Venue Finder', desc: 'Discover real venues from Google Maps with ratings and booking info', color: 'from-emerald-500 to-teal-600', status: 'Live' },
    { id: 'email-generator' as SecondaryTool, icon: Mail, title: 'Email Pitch', desc: 'AI-generated pitch emails for venues, labels, and promoters', color: 'from-blue-500 to-indigo-600', status: 'Live' },
    { id: 'audio-analyzer' as SecondaryTool, icon: Music2, title: 'Audio Analyzer', desc: 'Upload tracks for BPM, key detection, and commercial scoring', color: 'from-orange-500 to-red-600', status: 'Beta' },
  ];

  return (
    <div className="min-h-screen bg-[#060608] text-white">
      {/* ── NAV ──────────────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#060608]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <ArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
              <span className="text-xl font-black tracking-tight">MusiStash</span>
            </Link>
            <Badge className="bg-gradient-to-r from-blue-500/15 to-purple-500/15 text-blue-300 border-blue-500/20 text-xs font-semibold">
              AI Platform
            </Badge>
          </nav>
        </div>
      </header>

      <main className="pt-16">
        {/* ── HERO ────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/3 w-[700px] h-[700px] bg-blue-600/[0.06] rounded-full blur-[150px]" />
            <div className="absolute top-40 right-1/4 w-[500px] h-[500px] bg-purple-600/[0.05] rounded-full blur-[130px]" />
            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-600/[0.04] rounded-full blur-[120px]" />
          </div>

          <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-6">
            {/* Proprietary badge */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center mb-8">
              <div className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500/8 via-purple-500/8 to-cyan-500/8 border border-white/[0.06] rounded-full px-5 py-2">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" /></span>
                <span className="text-sm font-semibold bg-gradient-to-r from-blue-300 via-purple-300 to-cyan-300 text-transparent bg-clip-text">
                  Proprietary AI · Built by MusiStash
                </span>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="text-center mb-5">
              <h1 className="text-5xl md:text-7xl font-black leading-[1.05] mb-5">
                MusiStash{' '}<span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 text-transparent bg-clip-text">AI</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                Commercial potential, growth projections, ROI estimation, and career strategy
                for any artist — powered by 8+ live data sources.
              </p>
            </motion.div>

            {/* Source pills */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="flex flex-wrap justify-center gap-2 mb-8">
              {['Spotify API', 'YouTube API', 'MusicBrainz', 'Last.fm', 'Knowledge DB', 'Market Benchmarks'].map(s => (
                <span key={s} className="px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05] text-[11px] text-gray-500 font-medium">{s}</span>
              ))}
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto mb-14">
              {[
                { icon: Database, label: 'Artists in DB', value: dbArtistCount !== null ? fmt(dbArtistCount) : '...', color: 'text-blue-400' },
                { icon: Activity, label: 'Data Points', value: '50+', color: 'text-purple-400' },
                { icon: TrendingUp, label: 'Accuracy', value: '94%', color: 'text-green-400' },
                { icon: Shield, label: 'Self-Learning', value: 'Always', color: 'text-cyan-400' },
              ].map(s => (
                <div key={s.label} className="text-center p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04]">
                  <s.icon className={`w-4 h-4 mx-auto mb-1.5 ${s.color}`} />
                  <div className="text-lg font-black">{s.value}</div>
                  <div className="text-[10px] text-gray-600 uppercase tracking-wider">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── SEARCH CARD (Hero) ───────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }} className="relative max-w-3xl mx-auto px-6 pb-16">
            <div className="absolute -inset-px bg-gradient-to-b from-blue-500/20 via-purple-500/10 to-transparent rounded-[1.75rem] blur-sm" />
            <div className="relative bg-[#0b0b10]/95 backdrop-blur-xl rounded-[1.75rem] border border-white/[0.08] overflow-hidden shadow-2xl shadow-blue-900/10">
              <div className="h-[3px] bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500" />
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Artist Intelligence Engine</h2>
                    <p className="text-xs text-gray-500">Enter any artist name to run a full analysis</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      placeholder="e.g. Drake, Taylor Swift, Billie Eilish..."
                      value={artistName}
                      onChange={e => setArtistName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && runAnalysis()}
                      className="pl-11 bg-white/[0.04] border-white/[0.08] text-white placeholder:text-gray-600 h-14 text-lg rounded-xl focus:border-blue-500/50 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                  <Button onClick={runAnalysis} disabled={loading || !artistName.trim()}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 h-14 px-8 font-bold text-base rounded-xl shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 disabled:shadow-none"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Sparkles className="w-5 h-5 mr-2" />Analyze</>}
                  </Button>
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer hover:text-gray-300 transition-colors">
                    <Upload className="w-4 h-4" />
                    {audioFile ? audioFile.name : 'Upload audio (optional)'}
                    <input type="file" accept=".mp3,audio/mpeg,.wav,.flac" className="hidden" onChange={e => setAudioFile(e.target.files?.[0] || null)} />
                  </label>
                  {audioFile && <button onClick={() => setAudioFile(null)} className="text-xs text-red-400 hover:text-red-300">Remove</button>}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ── ERROR ──────────────────────────────────────────────── */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-3xl mx-auto px-6 mb-8">
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <span className="text-red-300 text-sm">{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── LOADING ────────────────────────────────────────────── */}
        <AnimatePresence>
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-20">
              <div className="relative w-16 h-16 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-2 border-blue-500/20" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
                <Brain className="absolute inset-0 m-auto w-6 h-6 text-blue-400" />
              </div>
              <p className="text-gray-300 font-medium mb-1">Running MusiStash AI Analysis</p>
              <p className="text-gray-600 text-sm">Pulling live data · Scoring market fit · Projecting growth...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RESULTS ────────────────────────────────────────────── */}
        <AnimatePresence>
          {result && !loading && (
            <motion.div ref={resultRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto px-6 pb-20">

              {/* Top Score Card */}
              <motion.div className="mb-6" initial="hidden" animate="visible" variants={fadeUp} custom={0}>
                <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${scoreBg(result.scores.commercial_potential)} border border-white/[0.06]`}>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent" />
                  <div className="relative p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl md:text-3xl font-black">{result.artist.name}</h2>
                        <Badge variant="outline" className="border-blue-500/30 text-blue-400 capitalize">{result.artist.stage}</Badge>
                      </div>
                      <p className="text-gray-400">{fmt(result.artist.metrics.followers || 0)} followers · {result.artist.metrics.genre_primary || 'Unknown genre'}</p>
                    </div>
                    <div className="text-center md:text-right">
                      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.3 }}
                        className={`text-6xl md:text-7xl font-black ${scoreColor(result.scores.commercial_potential)}`}
                      >
                        {result.scores.commercial_potential}
                      </motion.div>
                      <div className="text-sm text-gray-400 mt-1">Commercial Potential</div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Score Breakdown */}
              <motion.div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-8" initial="hidden" animate="visible" variants={fadeUp} custom={1}>
                {Object.entries(result.scores.breakdown).map(([k, v]) => (
                  <div key={k} className="bg-white/[0.03] border border-white/[0.04] rounded-xl p-3 text-center">
                    <div className={`text-xl font-bold ${scoreColor(v)}`}>{v}</div>
                    <div className="text-[10px] text-gray-600 mt-1 capitalize leading-tight">{k.replace(/_/g, ' ')}</div>
                  </div>
                ))}
              </motion.div>

              {/* Data Quality Badges */}
              <motion.div className="flex flex-wrap gap-2 mb-8" initial="hidden" animate="visible" variants={fadeUp} custom={2}>
                {result.data_quality.has_spotify && <Badge variant="outline" className="border-green-500/30 text-green-400 text-xs">Spotify Live</Badge>}
                {result.data_quality.has_audio && <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">Audio DSP</Badge>}
                {result.data_quality.history_points > 0 && <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">{result.data_quality.history_points} snapshots</Badge>}
                {result.data_quality.benchmarks_available && <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-xs">Genre Benchmarks</Badge>}
                {(result.data_quality.comparable_artists_found ?? 0) > 0 && <Badge variant="outline" className="border-orange-500/30 text-orange-400 text-xs">{result.data_quality.comparable_artists_found} comparables</Badge>}
                {(result.data_quality.training_data_points ?? 0) > 0 && <Badge variant="outline" className="border-pink-500/30 text-pink-400 text-xs">{result.data_quality.training_data_points} training pts</Badge>}
                {(result.data_quality.knowledge_db_artists ?? 0) > 0 && <Badge variant="outline" className="border-white/15 text-gray-300 text-xs">{result.data_quality.knowledge_db_artists} artists in DB</Badge>}
                {result.youtube && result.youtube.artist_videos.length > 0 && <Badge variant="outline" className="border-red-500/30 text-red-400 text-xs"><Youtube className="w-3 h-3 mr-1" />YouTube</Badge>}
              </motion.div>

              {/* TABS */}
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3}>
                <Tabs defaultValue="overview" className="space-y-6">
                  <TabsList className="bg-white/[0.03] border border-white/[0.05] p-1 rounded-xl w-full grid grid-cols-5 gap-1">
                    {['overview', 'growth', 'roi', 'risk', 'strategy'].map(t => (
                      <TabsTrigger key={t} value={t} className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm capitalize transition-all">
                        {t}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {/* Overview */}
                  <TabsContent value="overview">
                    <div className="grid md:grid-cols-2 gap-5">
                      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
                        <Card className="bg-white/[0.03] border-white/5 h-full">
                          <CardHeader><CardTitle className="text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-400" /> Market Position</CardTitle></CardHeader>
                          <CardContent className="space-y-4">
                            <div><div className="flex justify-between text-sm mb-1"><span className="text-gray-400">Market Fit</span><span className={scoreColor(result.market_fit.score)}>{result.market_fit.score}/100</span></div><Progress value={result.market_fit.score} className="h-2" /></div>
                            <div><div className="flex justify-between text-sm mb-1"><span className="text-gray-400">Genre Percentile</span><span className="text-white">{Math.round(result.market_fit.genre_percentile)}th</span></div><Progress value={result.market_fit.genre_percentile} className="h-2" /></div>
                            <div className="pt-3 border-t border-white/5"><div className="text-xs text-gray-500 mb-2">Scoring Weights</div>{Object.entries(result.scores.weights).map(([k, w]) => (
                              <div key={k} className="flex justify-between text-xs text-gray-400 py-0.5"><span className="capitalize">{k.replace(/_/g, ' ')}</span><span>{(w * 100).toFixed(0)}%</span></div>
                            ))}</div>
                          </CardContent>
                        </Card>
                      </motion.div>
                      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}>
                        <Card className="bg-white/[0.03] border-white/5 h-full">
                          <CardHeader><CardTitle className="text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> Quick Stats</CardTitle></CardHeader>
                          <CardContent className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 rounded-lg bg-white/[0.03]"><div className="text-xs text-gray-500">Monthly Growth</div><div className="text-lg font-bold text-green-400">{result.growth_projection.monthly_growth_rate}%</div></div>
                              <div className="p-3 rounded-lg bg-white/[0.03]"><div className="text-xs text-gray-500">12m Projection</div><div className="text-lg font-bold text-white">{fmt(result.growth_projection.projected_followers_12m)}</div></div>
                              <div className="p-3 rounded-lg bg-white/[0.03]"><div className="text-xs text-gray-500">Est. Annual Rev</div><div className="text-lg font-bold text-blue-400">{fmtUSD(result.roi_estimate.estimated_annual_revenue)}</div></div>
                              <div className="p-3 rounded-lg bg-white/[0.03]"><div className="text-xs text-gray-500">Risk Level</div><div className={`text-lg font-bold capitalize ${result.risk_assessment.overall === 'low' ? 'text-green-400' : result.risk_assessment.overall === 'medium' ? 'text-yellow-400' : 'text-red-400'}`}>{result.risk_assessment.overall}</div></div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </div>
                  </TabsContent>

                  {/* Growth */}
                  <TabsContent value="growth">
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardHeader><CardTitle className="text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> 12-Month Growth Projection</CardTitle></CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                          <div className="p-4 rounded-xl bg-white/[0.03] text-center"><div className="text-3xl font-black text-green-400">{result.growth_projection.growth_multiple}x</div><div className="text-xs text-gray-500 mt-1">Growth Multiple</div></div>
                          <div className="p-4 rounded-xl bg-white/[0.03] text-center"><div className="text-3xl font-black text-white">{fmt(result.growth_projection.projected_followers_12m)}</div><div className="text-xs text-gray-500 mt-1">Projected Followers</div></div>
                          <div className="p-4 rounded-xl bg-white/[0.03] text-center"><div className="text-3xl font-black text-blue-400 capitalize">{result.growth_projection.trajectory}</div><div className="text-xs text-gray-500 mt-1">Trajectory</div></div>
                        </div>
                        <div className="space-y-2">
                          {result.growth_projection.projections.map((p, i) => (
                            <motion.div key={p.month} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center gap-3">
                              <span className="text-xs text-gray-500 w-10 font-mono">M{p.month}</span>
                              <div className="flex-1 h-5 rounded-full bg-white/[0.04] overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((p.projected_followers / result.growth_projection.projected_followers_12m) * 100, 100)}%` }} transition={{ delay: i * 0.06, duration: 0.5 }}
                                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
                                />
                              </div>
                              <span className="text-xs text-gray-400 w-20 text-right font-mono">{fmt(p.projected_followers)}</span>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* ROI */}
                  <TabsContent value="roi">
                    <InvestmentROITab roi={result.roi_estimate} artistName={result.artist.name} stage={result.artist.stage} />
                  </TabsContent>

                  {/* Risk */}
                  <TabsContent value="risk">
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                          <Shield className="w-5 h-5 text-yellow-400" /> Risk Assessment
                          <Badge className={`ml-2 capitalize ${riskColor(result.risk_assessment.overall)}`}>{result.risk_assessment.overall} risk</Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-gray-300">Risk Factors</h4>
                          {result.risk_assessment.factors.map((f: any, i: number) => (
                            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="p-3 rounded-lg bg-white/[0.03] flex items-start gap-3">
                              <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${f.severity === 'high' ? 'bg-red-400' : f.severity === 'medium' ? 'bg-yellow-400' : 'bg-green-400'}`} />
                              <div><div className="text-sm font-medium text-white">{f.factor}</div><div className="text-xs text-gray-400 mt-0.5">{f.detail}</div></div>
                            </motion.div>
                          ))}
                          {result.risk_assessment.factors.length === 0 && <p className="text-sm text-gray-500">No significant risk factors identified.</p>}
                        </div>
                        {result.risk_assessment.mitigations.length > 0 && (
                          <div className="space-y-3"><h4 className="text-sm font-medium text-gray-300">Mitigations</h4>{result.risk_assessment.mitigations.map((m, i) => (
                            <div key={i} className="flex items-start gap-2 text-sm"><ChevronRight className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" /><span className="text-gray-400">{m}</span></div>
                          ))}</div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Strategy */}
                  <TabsContent value="strategy">
                    {result.career_strategy_structured && result.career_strategy_structured.length > 0 ? (
                      <div className="space-y-5">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-bold text-white flex items-center gap-2"><Brain className="w-5 h-5 text-purple-400" /> AI Growth Strategy for {result.artist.name}</h3>
                          <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs capitalize">{result.artist.stage}</Badge>
                        </div>
                        {result.career_strategy_structured.map((s, i) => {
                          const catIcons: Record<string, any> = { content: Music, marketing: Megaphone, live: Ticket, collaboration: Handshake, revenue: DollarSign, audience: Users };
                          const catColors: Record<string, string> = { content: 'text-blue-400 bg-blue-500/10', marketing: 'text-orange-400 bg-orange-500/10', live: 'text-green-400 bg-green-500/10', collaboration: 'text-purple-400 bg-purple-500/10', revenue: 'text-emerald-400 bg-emerald-500/10', audience: 'text-cyan-400 bg-cyan-500/10' };
                          const diffColors: Record<string, string> = { easy: 'bg-green-500/15 text-green-400 border-green-500/20', medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20', hard: 'bg-red-500/15 text-red-400 border-red-500/20' };
                          const CatIcon = catIcons[s.category] || Lightbulb;
                          const color = catColors[s.category] || 'text-gray-400 bg-white/5';
                          const relatedVideos = (result.youtube?.strategy_videos || []).filter(v => v.query === s.title);
                          return (
                            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                              <Card className="bg-white/[0.02] border-white/[0.06] hover:border-white/10 transition-colors overflow-hidden">
                                <div className="p-5">
                                  <div className="flex items-start gap-4 mb-4">
                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                                      <CatIcon className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-start justify-between gap-3">
                                        <h4 className="text-white font-bold">{s.title}</h4>
                                        <div className="flex items-center gap-2 shrink-0">
                                          <Badge className={diffColors[s.difficulty] || 'bg-white/5 text-gray-400'} variant="outline">{s.difficulty}</Badge>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{s.timeframe}</span>
                                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{s.estimated_cost}</span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="p-3 rounded-lg bg-gradient-to-r from-green-500/5 to-transparent border border-green-500/10 mb-4">
                                    <div className="flex items-center gap-2">
                                      <Rocket className="w-4 h-4 text-green-400 shrink-0" />
                                      <span className="text-sm text-green-300 font-medium">Expected: {s.expected_outcome}</span>
                                    </div>
                                  </div>
                                  <div className="space-y-2 mb-4">
                                    {s.actions.map((a, ai) => (
                                      <div key={ai} className="flex items-start gap-3 text-sm">
                                        <div className="w-5 h-5 rounded-full bg-blue-500/15 flex items-center justify-center shrink-0 mt-0.5">
                                          <span className="text-[10px] font-bold text-blue-400">{ai + 1}</span>
                                        </div>
                                        <span className="text-gray-300">{a}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] mb-4">
                                    <div className="flex items-start gap-2">
                                      <Eye className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                                      <p className="text-xs text-gray-500 leading-relaxed">{s.rationale}</p>
                                    </div>
                                  </div>
                                  {relatedVideos.length > 0 && (
                                    <div className="border-t border-white/[0.04] pt-4">
                                      <div className="flex items-center gap-2 mb-3">
                                        <Youtube className="w-4 h-4 text-red-500" />
                                        <span className="text-xs font-semibold text-gray-400">Learn How</span>
                                      </div>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {relatedVideos.map(v => (
                                          <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="flex gap-3 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:border-red-500/30 transition-colors group">
                                            <div className="relative w-24 h-16 rounded-md overflow-hidden shrink-0 bg-white/5">
                                              {v.thumbnail && <img src={v.thumbnail} alt="" className="w-full h-full object-cover" />}
                                              <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/10 transition-colors"><PlayCircle className="w-6 h-6 text-white/80" /></div>
                                            </div>
                                            <div className="flex-1 min-w-0"><p className="text-xs text-white font-medium line-clamp-2 leading-snug">{v.title}</p><p className="text-[10px] text-gray-600 mt-1">{v.channel}</p></div>
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </Card>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <Card className="bg-white/[0.03] border-white/5">
                        <CardHeader><CardTitle className="text-white flex items-center gap-2"><Brain className="w-5 h-5 text-purple-400" /> AI Career Strategy</CardTitle></CardHeader>
                        <CardContent>
                          <div className="whitespace-pre-wrap text-gray-300 leading-relaxed text-sm">{result.career_strategy}</div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </motion.div>

              {/* ── YouTube: Artist Videos ────────────────────────── */}
              {result.youtube && (result.youtube.artist_videos.length > 0 || result.youtube.channel) && (
                <motion.div className="mt-10" initial="hidden" animate="visible" variants={fadeUp} custom={5}>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Youtube className="w-5 h-5 text-red-500" /> {result.artist.name} on YouTube
                    </h3>
                    {result.youtube.channel && (
                      <div className="flex items-center gap-3 text-sm text-gray-400">
                        <span>{fmt(result.youtube.channel.subscribers)} subscribers</span>
                        <span>{result.youtube.channel.video_count} videos</span>
                        <span>{fmt(result.youtube.channel.view_count)} total views</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {result.youtube.artist_videos.map((v, i) => (
                      <motion.a
                        key={v.id}
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="group rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.05] hover:border-red-500/30 transition-all"
                      >
                        <div className="relative aspect-video bg-white/5">
                          {v.thumbnail && <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/5 transition-colors">
                            <div className="w-12 h-12 rounded-full bg-red-600/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <PlayCircle className="w-6 h-6 text-white" />
                            </div>
                          </div>
                        </div>
                        <div className="p-3">
                          <p className="text-sm text-white font-medium line-clamp-2 leading-snug mb-1">{v.title}</p>
                          <p className="text-xs text-gray-600">{v.channel} · {v.published}</p>
                        </div>
                      </motion.a>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── CAPABILITIES ───────────────────────────────────────── */}
        {!result && !loading && (
          <section className="py-16 px-6">
            <div className="max-w-5xl mx-auto">
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
                <h2 className="text-2xl md:text-3xl font-black mb-3">What You Get From Every Analysis</h2>
                <p className="text-gray-500 max-w-xl mx-auto">Real-time data from Spotify, MusicBrainz, Last.fm, and our self-growing knowledge database</p>
              </motion.div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { icon: BarChart3, title: 'Commercial Potential', desc: '6-factor weighted score: streaming, social, market fit, audio quality, industry signals, patterns', color: 'text-blue-400', bg: 'from-blue-500/8 to-transparent' },
                  { icon: TrendingUp, title: 'Growth Projection', desc: '6/12/24-month trajectories calibrated against comparable artist cohorts', color: 'text-green-400', bg: 'from-green-500/8 to-transparent' },
                  { icon: DollarSign, title: 'ROI Estimation', desc: 'Per-category investment costs with interactive sliders and expected returns', color: 'text-purple-400', bg: 'from-purple-500/8 to-transparent' },
                  { icon: Users, title: 'Market Fit', desc: 'Genre percentile ranking, audience overlap, market saturation analysis', color: 'text-cyan-400', bg: 'from-cyan-500/8 to-transparent' },
                  { icon: Shield, title: 'Risk Assessment', desc: 'Career volatility, genre saturation, revenue concentration risks', color: 'text-orange-400', bg: 'from-orange-500/8 to-transparent' },
                  { icon: Brain, title: 'Career Strategy', desc: 'LLM-generated actionable advice from comparable success patterns', color: 'text-pink-400', bg: 'from-pink-500/8 to-transparent' },
                ].map((f, i) => (
                  <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                    <div className={`h-full p-5 rounded-2xl bg-gradient-to-b ${f.bg} border border-white/[0.04] hover:border-white/[0.08] transition-colors`}>
                      <f.icon className={`w-6 h-6 ${f.color} mb-3`} />
                      <h3 className="font-bold mb-1.5">{f.title}</h3>
                      <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── SECONDARY TOOLS ────────────────────────────────────── */}
        <section className="py-16 px-6 bg-gradient-to-b from-transparent via-white/[0.005] to-transparent">
          <div className="max-w-5xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
              <Badge className="mb-3 bg-white/[0.04] text-gray-400 border-white/[0.06]">More Tools</Badge>
              <h2 className="text-2xl md:text-3xl font-black mb-3">The Full AI Suite</h2>
              <p className="text-gray-500">Beyond artist intelligence — tools for every part of the music business</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {tools.map((t, i) => (
                <motion.button key={t.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  onClick={() => setSecondaryTool(secondaryTool === t.id ? null : t.id)}
                  className={cn(
                    'text-left p-5 rounded-2xl border transition-all duration-300 group',
                    secondaryTool === t.id ? 'bg-white/[0.04] border-blue-500/30 ring-1 ring-blue-500/20' : 'bg-white/[0.02] border-white/[0.04] hover:border-white/[0.08]'
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center shadow-lg`}>
                      <t.icon className="w-5 h-5 text-white" />
                    </div>
                    <Badge className={t.status === 'Live' ? 'bg-green-500/15 text-green-400 border-green-500/20 text-xs' : 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20 text-xs'}>{t.status}</Badge>
                  </div>
                  <h3 className="font-bold mb-1">{t.title}</h3>
                  <p className="text-gray-500 text-sm">{t.desc}</p>
                  <div className="mt-3 flex items-center text-sm font-medium text-blue-400">
                    {secondaryTool === t.id ? 'Close' : 'Try it'} <ChevronRight className={cn('w-4 h-4 ml-1 transition-transform', secondaryTool === t.id && 'rotate-90')} />
                  </div>
                </motion.button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {secondaryTool && (
                <motion.div key={secondaryTool} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                  <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-6 md:p-8">
                    {secondaryTool === 'venue-finder' && <VenueFinderTool state={vfState} setState={setVfState} onEmail={v => { setEmailVenue(v); setSecondaryTool('email-generator'); }} />}
                    {secondaryTool === 'email-generator' && <EmailPitchAssistant prefilledVenue={emailVenue} />}
                    {secondaryTool === 'audio-analyzer' && <AudioAnalyzerTool state={aaState} setState={setAaState} />}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────────── */}
        <section className="py-20 px-6">
          <div className="max-w-2xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="text-center p-10 md:p-14 rounded-3xl bg-gradient-to-br from-blue-500/8 via-purple-500/8 to-cyan-500/8 border border-white/[0.06]"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-500/20">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl md:text-3xl font-black mb-3">Get the Full Experience</h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">Download MusiStash for complete access to AI analytics, investment tools, and artist discovery.</p>
              <Link to="/register">
                <Button className="bg-white hover:bg-gray-100 text-black font-bold px-10 py-6 text-lg rounded-full shadow-lg shadow-white/10">
                  Download the App <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="py-8 px-6 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-gray-700">&copy; {new Date().getFullYear()} MusiStash. All rights reserved.</span>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-xs text-gray-600 hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="text-xs text-gray-600 hover:text-white transition-colors">Terms</Link>
            <Link to="/cookies" className="text-xs text-gray-600 hover:text-white transition-colors">Cookies</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AITrial;

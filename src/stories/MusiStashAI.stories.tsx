import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Search, Sparkles, Upload, TrendingUp, BarChart3,
  Shield, Database, Activity, ArrowLeft, DollarSign, AlertCircle,
  Target, Ticket, Disc, ShoppingBag, Megaphone, Film, Bus,
  Lightbulb, Clock, Rocket, Music, Handshake, Eye, Youtube,
  PlayCircle, Users, ChevronRight, Star, Loader2, ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';

// ─── Mock data ──────────────────────────────────────────────────────────────

const MOCK_RESULT = {
  artist: { name: 'Tame Impala', stage: 'established', metrics: { followers: 12400000, genre_primary: 'psychedelic pop', monthly_listeners: 28000000, popularity: 78 } },
  scores: {
    commercial_potential: 74,
    breakdown: { streaming: 82, social_reach: 68, market_fit: 76, audio_quality: 85, industry_signals: 70, pattern_match: 63 },
    weights: { streaming: 0.25, social_reach: 0.15, market_fit: 0.2, audio_quality: 0.15, industry_signals: 0.15, pattern_match: 0.1 },
  },
  market_fit: { score: 76, genre_percentile: 88, benchmarks: [] },
  growth_projection: {
    monthly_growth_rate: 2.1, projected_followers_12m: 15600000, growth_multiple: 1.26, trajectory: 'steady',
    projections: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, projected_followers: 12400000 + (i + 1) * 266666, projected_popularity: 78 + i * 0.3 })),
  },
  roi_estimate: {
    share_price: 50, total_shares_available: 1000,
    investment_categories: [
      { id: 'single_show', label: 'Live Show — Arena (5K-15K cap)', cost: 100000, expected_revenue: 160000, roi_percent: 60, shares_needed: 200, per_share_cost: 500, per_share_return: 800, venue_tier: 'arena' },
      { id: 'album_production', label: 'Major Album Production', cost: 250000, expected_revenue: 375000, roi_percent: 50, shares_needed: 500, per_share_cost: 500, per_share_return: 750, venue_tier: undefined },
      { id: 'merch_run', label: 'Full Merch Line', cost: 100000, expected_revenue: 190000, roi_percent: 90, shares_needed: 200, per_share_cost: 500, per_share_return: 950, venue_tier: undefined },
      { id: 'marketing_campaign', label: 'Major Marketing Push', cost: 200000, expected_revenue: 260000, roi_percent: 30, shares_needed: 400, per_share_cost: 500, per_share_return: 650, venue_tier: undefined },
      { id: 'music_video', label: 'Premium Music Video', cost: 150000, expected_revenue: 210000, roi_percent: 40, shares_needed: 300, per_share_cost: 500, per_share_return: 700, venue_tier: undefined },
      { id: 'tour_support', label: 'Arena Tour (30 shows)', cost: 1000000, expected_revenue: 1650000, roi_percent: 65, shares_needed: 2000, per_share_cost: 500, per_share_return: 825, venue_tier: 'arena' },
    ],
    total_cost: 1800000, total_expected_revenue: 2845000, total_roi_percent: 58,
    estimated_annual_revenue: 8500000, estimated_3yr_revenue: 28000000,
    revenue_sources: { streaming: 3200000, touring: 3500000, merch: 1200000, licensing: 600000 },
    confidence: 'high',
  },
  risk_assessment: {
    overall: 'low', score: 25,
    factors: [
      { factor: 'Genre Saturation', detail: 'Psychedelic pop has moderate competition but strong niche loyalty', severity: 'low' },
      { factor: 'Revenue Concentration', detail: 'Touring accounts for 41% of revenue — diversified but top-heavy', severity: 'medium' },
    ],
    mitigations: ['Strong catalog depth provides evergreen streaming income', 'Festival headliner status ensures touring stability'],
  },
  career_strategy: '',
  career_strategy_structured: [
    { title: 'Release Singles Strategy', category: 'content', timeframe: 'Weeks 1-6', expected_outcome: '+15% monthly listeners', actions: ['Release 2 singles with visual teasers', 'Create behind-the-scenes studio content', 'Pitch to editorial playlists'], rationale: 'Consistent releases maintain algorithmic momentum between album cycles', difficulty: 'medium', estimated_cost: '$5,000 - $15,000' },
    { title: 'Festival Circuit Domination', category: 'live', timeframe: 'Months 2-6', expected_outcome: '200K+ new followers from festival exposure', actions: ['Secure 5+ festival headliner/sub-headliner slots', 'Create festival-exclusive merch drops', 'Livestream select performances'], rationale: 'Festival appearances drive massive discovery for psychedelic/alternative acts', difficulty: 'hard', estimated_cost: '$50,000 - $100,000' },
    { title: 'TikTok Sync Campaign', category: 'marketing', timeframe: 'Weeks 1-8', expected_outcome: '50M+ impressions across catalog', actions: ['Identify 3 tracks with viral hook potential', 'Seed content with 20+ mid-tier creators', 'Create official sound templates'], rationale: 'TikTok virality drives streaming spikes that compound over months', difficulty: 'easy', estimated_cost: '$10,000 - $25,000' },
    { title: 'Collaborative EP', category: 'collaboration', timeframe: 'Months 3-8', expected_outcome: 'Cross-pollinate 5M+ listeners from collaborator fanbases', actions: ['Partner with 2-3 artists in adjacent genres', 'Co-produce an EP with shared creative direction', 'Joint promotional tour or festival appearances'], rationale: 'Cross-genre collaboration expands reach beyond the existing fanbase ceiling', difficulty: 'hard', estimated_cost: '$30,000 - $80,000' },
    { title: 'Merch Brand Evolution', category: 'revenue', timeframe: 'Months 1-4', expected_outcome: '+40% merch revenue per tour stop', actions: ['Launch limited-edition capsule collection', 'Partner with independent streetwear designer', 'Pop-up shop at major tour stops'], rationale: 'Premium merch commands higher margins and builds brand equity beyond music', difficulty: 'medium', estimated_cost: '$20,000 - $50,000' },
  ],
  youtube: {
    artist_videos: [
      { id: 'v1', title: 'Tame Impala - The Less I Know The Better (Official Video)', thumbnail: 'https://i.ytimg.com/vi/sBzrzS1Ag_g/hqdefault.jpg', channel: 'Tame Impala', published: '2015-10-21', url: '#', type: 'music_video' },
      { id: 'v2', title: 'Tame Impala - Lost In Yesterday (Official Video)', thumbnail: 'https://i.ytimg.com/vi/utCjuKDXQsE/hqdefault.jpg', channel: 'Tame Impala', published: '2020-01-08', url: '#', type: 'music_video' },
      { id: 'v3', title: 'Tame Impala Live at Coachella 2024', thumbnail: 'https://i.ytimg.com/vi/dummy/hqdefault.jpg', channel: 'Coachella', published: '2024-04-14', url: '#', type: 'live' },
    ],
    strategy_videos: [
      { id: 'sv1', title: 'How To Get on Spotify Editorial Playlists in 2025', thumbnail: 'https://i.ytimg.com/vi/dummy2/hqdefault.jpg', channel: 'Burstimo', published: '2025-01-15', url: '#', type: 'tutorial', query: 'Release Singles Strategy' },
      { id: 'sv2', title: 'TikTok Music Marketing: Complete Guide', thumbnail: 'https://i.ytimg.com/vi/dummy3/hqdefault.jpg', channel: 'Andrew Southworth', published: '2024-11-20', url: '#', type: 'tutorial', query: 'TikTok Sync Campaign' },
    ],
    channel: { channel_id: 'ch1', title: 'Tame Impala', subscribers: 4200000, video_count: 48, view_count: 2100000000, thumbnail: '' },
  },
  data_quality: { has_spotify: true, has_audio: false, history_points: 12, benchmarks_available: true, comparable_artists_found: 34, training_data_points: 156, knowledge_db_artists: 742 },
};

const EMERGING_RESULT = {
  ...MOCK_RESULT,
  artist: { name: 'Raye', stage: 'emerging', metrics: { followers: 3200000, genre_primary: 'R&B / soul', monthly_listeners: 9500000, popularity: 72 } },
  scores: { commercial_potential: 58, breakdown: { streaming: 65, social_reach: 52, market_fit: 60, audio_quality: 72, industry_signals: 55, pattern_match: 44 }, weights: MOCK_RESULT.scores.weights },
  market_fit: { score: 60, genre_percentile: 72, benchmarks: [] },
  growth_projection: {
    monthly_growth_rate: 5.8, projected_followers_12m: 6100000, growth_multiple: 1.91, trajectory: 'accelerating',
    projections: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, projected_followers: 3200000 + Math.round((i + 1) * 241666 * (1 + i * 0.02)), projected_popularity: 72 + i * 0.8 })),
  },
  roi_estimate: {
    ...MOCK_RESULT.roi_estimate,
    investment_categories: [
      { id: 'single_show', label: 'Live Show — Club/College (300-1K cap)', cost: 3000, expected_revenue: 3900, roi_percent: 30, shares_needed: 6, per_share_cost: 500, per_share_return: 650, venue_tier: 'club' },
      { id: 'album_production', label: 'Album Production', cost: 15000, expected_revenue: 18000, roi_percent: 20, shares_needed: 30, per_share_cost: 500, per_share_return: 600, venue_tier: undefined },
      { id: 'merch_run', label: 'Merch Run (2K units)', cost: 5000, expected_revenue: 8000, roi_percent: 60, shares_needed: 10, per_share_cost: 500, per_share_return: 800, venue_tier: undefined },
      { id: 'marketing_campaign', label: 'Multi-Platform Marketing', cost: 10000, expected_revenue: 11000, roi_percent: 10, shares_needed: 20, per_share_cost: 500, per_share_return: 550, venue_tier: undefined },
      { id: 'music_video', label: 'Professional Music Video', cost: 10000, expected_revenue: 12000, roi_percent: 20, shares_needed: 20, per_share_cost: 500, per_share_return: 600, venue_tier: undefined },
      { id: 'tour_support', label: 'Regional Tour (10 shows)', cost: 30000, expected_revenue: 36000, roi_percent: 20, shares_needed: 60, per_share_cost: 500, per_share_return: 600, venue_tier: 'club' },
    ],
    share_price: 50, estimated_annual_revenue: 1200000, estimated_3yr_revenue: 4500000, total_cost: 73000, total_expected_revenue: 88900, total_roi_percent: 22,
    revenue_sources: { streaming: 480000, touring: 360000, merch: 240000, licensing: 120000 },
  },
  risk_assessment: { overall: 'medium', score: 48, factors: [{ factor: 'Career Momentum', detail: 'Rapid growth requires sustained release cadence to maintain', severity: 'medium' }, { factor: 'Label Dependency', detail: 'Independent status means self-funded marketing', severity: 'low' }], mitigations: ['Strong critical acclaim provides press coverage leverage', 'Viral moments on social media provide organic growth'] },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt = (n: number) => new Intl.NumberFormat().format(n);
const fmtUSD = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const scoreColor = (s: number) => s >= 70 ? 'text-green-400' : s >= 40 ? 'text-yellow-400' : 'text-red-400';
const scoreBg = (s: number) => s >= 70 ? 'from-green-500/20 to-green-500/5' : s >= 40 ? 'from-yellow-500/20 to-yellow-500/5' : 'from-red-500/20 to-red-500/5';
const riskColor = (r: string) => r === 'low' ? 'text-green-400 bg-green-500/10 border-green-500/20' : r === 'medium' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20';

const categoryIcons: Record<string, any> = {
  single_show: Ticket, album_production: Disc, merch_run: ShoppingBag,
  marketing_campaign: Megaphone, music_video: Film, tour_support: Bus,
};

const catIcons: Record<string, any> = { content: Music, marketing: Megaphone, live: Ticket, collaboration: Handshake, revenue: DollarSign, audience: Users };
const catColors: Record<string, string> = { content: 'text-blue-400 bg-blue-500/10', marketing: 'text-orange-400 bg-orange-500/10', live: 'text-green-400 bg-green-500/10', collaboration: 'text-purple-400 bg-purple-500/10', revenue: 'text-emerald-400 bg-emerald-500/10', audience: 'text-cyan-400 bg-cyan-500/10' };
const diffColors: Record<string, string> = { easy: 'bg-green-500/15 text-green-400 border-green-500/20', medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20', hard: 'bg-red-500/15 text-red-400 border-red-500/20' };

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

// ─── Presentation components for stories ─────────────────────────────────────

type MockResult = typeof MOCK_RESULT;

const HeroSection = ({ dbCount }: { dbCount: number }) => (
  <section className="relative overflow-hidden">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-0 left-1/3 w-[700px] h-[700px] bg-blue-600/[0.06] rounded-full blur-[150px]" />
      <div className="absolute top-40 right-1/4 w-[500px] h-[500px] bg-purple-600/[0.05] rounded-full blur-[130px]" />
    </div>
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-6">
      <div className="flex justify-center mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500/8 via-purple-500/8 to-cyan-500/8 border border-white/[0.06] rounded-full px-4 sm:px-5 py-2">
          <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" /></span>
          <span className="text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-300 via-purple-300 to-cyan-300 text-transparent bg-clip-text">
            Proprietary AI · Built by MusiStash
          </span>
        </div>
      </div>
      <div className="text-center mb-5">
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-black leading-[1.05] mb-4 sm:mb-5">
          MusiStash{' '}<span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 text-transparent bg-clip-text">AI</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed px-2">
          Commercial potential, growth projections, ROI estimation, and career strategy for any artist — powered by 8+ live data sources.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mb-6 sm:mb-8 px-2">
        {['Spotify API', 'YouTube API', 'MusicBrainz', 'Last.fm', 'Knowledge DB', 'Market Benchmarks'].map(s => (
          <span key={s} className="px-2.5 sm:px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05] text-[10px] sm:text-[11px] text-gray-500 font-medium">{s}</span>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-2xl mx-auto mb-10 sm:mb-14 px-2">
        {[
          { icon: Database, label: 'Artists in DB', value: fmt(dbCount), color: 'text-blue-400' },
          { icon: Activity, label: 'Data Points', value: '50+', color: 'text-purple-400' },
          { icon: TrendingUp, label: 'Accuracy', value: '94%', color: 'text-green-400' },
          { icon: Shield, label: 'Self-Learning', value: 'Always', color: 'text-cyan-400' },
        ].map(s => (
          <div key={s.label} className="text-center p-3 sm:p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04]">
            <s.icon className={`w-4 h-4 mx-auto mb-1.5 ${s.color}`} />
            <div className="text-base sm:text-lg font-black">{s.value}</div>
            <div className="text-[9px] sm:text-[10px] text-gray-600 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const SearchCard = () => (
  <div className="relative max-w-3xl mx-auto px-4 sm:px-6 pb-10 sm:pb-16">
    <div className="absolute -inset-px bg-gradient-to-b from-blue-500/20 via-purple-500/10 to-transparent rounded-[1.75rem] blur-sm" />
    <div className="relative bg-[#0b0b10]/95 backdrop-blur-xl rounded-[1.75rem] border border-white/[0.08] overflow-hidden shadow-2xl shadow-blue-900/10">
      <div className="h-[3px] bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500" />
      <div className="p-5 sm:p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5 sm:mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Brain className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Artist Intelligence Engine</h2>
            <p className="text-[11px] sm:text-xs text-gray-500">Enter any artist name to run a full analysis</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input placeholder="e.g. Drake, Taylor Swift..." className="pl-11 bg-white/[0.04] border-white/[0.08] text-white placeholder:text-gray-600 h-12 sm:h-14 text-base rounded-xl" readOnly />
          </div>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 h-12 sm:h-14 px-6 sm:px-8 font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-blue-500/20">
            <Sparkles className="w-4 sm:w-5 h-4 sm:h-5 mr-2" />Analyze
          </Button>
        </div>
        <label className="flex items-center gap-2 text-xs sm:text-sm text-gray-500"><Upload className="w-4 h-4" />Upload audio (optional)</label>
      </div>
    </div>
  </div>
);

const InvestmentROITab = ({ roi, artistName, stage }: { roi: MockResult['roi_estimate']; artistName: string; stage: string }) => {
  const [shares, setShares] = useState<Record<string, number>>({ single_show: 5, merch_run: 3 });
  const get = (id: string) => shares[id] ?? 0;
  const set = (id: string, v: number) => setShares(p => ({ ...p, [id]: v }));

  const totalInvested = roi.investment_categories.reduce((s, c) => s + get(c.id) * c.per_share_cost, 0);
  const totalReturn = roi.investment_categories.reduce((s, c) => { const n = get(c.id); return n === 0 ? s : s + n * c.per_share_return; }, 0);
  const totalROI = totalInvested > 0 ? ((totalReturn - totalInvested) / totalInvested) * 100 : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {[
          { label: 'Share Price', value: fmtUSD(roi.share_price), color: 'text-blue-400' },
          { label: 'Your Investment', value: fmtUSD(totalInvested), color: 'text-white' },
          { label: 'Expected Return', value: fmtUSD(totalReturn), color: totalReturn > totalInvested ? 'text-green-400' : 'text-gray-400' },
          { label: 'Your ROI', value: `${totalROI > 0 ? '+' : ''}${totalROI.toFixed(1)}%`, color: totalROI > 0 ? 'text-green-400' : 'text-gray-400' },
        ].map(s => (
          <Card key={s.label} className="bg-white/[0.03] border-white/5">
            <CardContent className="p-3 sm:p-4 text-center">
              <div className="text-[10px] sm:text-xs text-gray-500">{s.label}</div>
              <div className={`text-lg sm:text-2xl font-black ${s.color}`}>{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base">
            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
            Invest in {artistName}
            <Badge variant="outline" className="ml-2 border-blue-500/30 text-blue-400 text-[10px] sm:text-xs capitalize">{stage}</Badge>
          </CardTitle>
          <p className="text-xs sm:text-sm text-gray-500">Select shares per category. Each share costs {fmtUSD(roi.share_price)}.</p>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-5 p-4 sm:p-6 pt-0 sm:pt-0">
          {roi.investment_categories.map(cat => {
            const Icon = categoryIcons[cat.id] || DollarSign;
            const n = get(cat.id);
            const maxShares = cat.shares_needed * 3;
            const inv = n * cat.per_share_cost;
            const ret = n * cat.per_share_return;
            const r = inv > 0 ? ((ret - inv) / inv) * 100 : 0;
            return (
              <div key={cat.id} className="p-3 sm:p-4 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0"><Icon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" /></div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-white truncate">{cat.label}</div>
                      <div className="text-[10px] sm:text-xs text-gray-500">
                        Est: {fmtUSD(cat.cost)} · ROI: <span className={cat.roi_percent >= 0 ? 'text-green-400' : 'text-red-400'}>+{cat.roi_percent}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input type="number" min={0} max={maxShares} value={n}
                      onChange={e => set(cat.id, Math.max(0, Math.min(maxShares, parseInt(e.target.value) || 0)))}
                      className="w-14 sm:w-20 h-7 sm:h-8 bg-white/5 border border-white/10 rounded-lg text-center text-white text-xs sm:text-sm font-bold focus:outline-none focus:border-blue-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <div className="text-right min-w-[40px] sm:min-w-[60px]"><div className="text-[10px] sm:text-xs text-gray-500">{fmtUSD(inv)}</div></div>
                  </div>
                </div>
                <Slider value={[n]} onValueChange={([v]) => set(cat.id, v)} max={maxShares} step={1} className="mb-2" />
                {n > 0 && (
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-[10px] sm:text-xs text-gray-400">Return on {n} shares</span>
                    <span className={`text-[10px] sm:text-xs font-bold ${r >= 0 ? 'text-green-400' : 'text-red-400'}`}>{fmtUSD(ret)} ({r >= 0 ? '+' : ''}{r.toFixed(0)}%)</span>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};

const ResultsView = ({ result }: { result: MockResult }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-20">
    {/* Score Card */}
    <div className="mb-4 sm:mb-6">
      <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${scoreBg(result.scores.commercial_potential)} border border-white/[0.06]`}>
        <div className="relative p-4 sm:p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black">{result.artist.name}</h2>
              <Badge variant="outline" className="border-blue-500/30 text-blue-400 capitalize text-[10px] sm:text-xs">{result.artist.stage}</Badge>
            </div>
            <p className="text-sm text-gray-400">{fmt(result.artist.metrics.followers)} followers · {result.artist.metrics.genre_primary}</p>
          </div>
          <div className="text-center md:text-right">
            <div className={`text-5xl sm:text-6xl md:text-7xl font-black ${scoreColor(result.scores.commercial_potential)}`}>
              {result.scores.commercial_potential}
            </div>
            <div className="text-xs sm:text-sm text-gray-400 mt-1">Commercial Potential</div>
          </div>
        </div>
      </div>
    </div>

    {/* Score Breakdown */}
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2 mb-6 sm:mb-8">
      {Object.entries(result.scores.breakdown).map(([k, v]) => (
        <div key={k} className="bg-white/[0.03] border border-white/[0.04] rounded-xl p-2 sm:p-3 text-center">
          <div className={`text-base sm:text-xl font-bold ${scoreColor(v)}`}>{v}</div>
          <div className="text-[8px] sm:text-[10px] text-gray-600 mt-0.5 sm:mt-1 capitalize leading-tight">{k.replace(/_/g, ' ')}</div>
        </div>
      ))}
    </div>

    {/* Data Quality Badges */}
    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6 sm:mb-8">
      {result.data_quality.has_spotify && <Badge variant="outline" className="border-green-500/30 text-green-400 text-[10px] sm:text-xs">Spotify Live</Badge>}
      {result.data_quality.history_points > 0 && <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-[10px] sm:text-xs">{result.data_quality.history_points} snapshots</Badge>}
      {result.data_quality.benchmarks_available && <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-[10px] sm:text-xs">Genre Benchmarks</Badge>}
      {result.data_quality.comparable_artists_found > 0 && <Badge variant="outline" className="border-orange-500/30 text-orange-400 text-[10px] sm:text-xs">{result.data_quality.comparable_artists_found} comparables</Badge>}
      {result.data_quality.training_data_points > 0 && <Badge variant="outline" className="border-pink-500/30 text-pink-400 text-[10px] sm:text-xs">{result.data_quality.training_data_points} training pts</Badge>}
      {result.data_quality.knowledge_db_artists > 0 && <Badge variant="outline" className="border-white/15 text-gray-300 text-[10px] sm:text-xs">{result.data_quality.knowledge_db_artists} artists in DB</Badge>}
      {result.youtube && <Badge variant="outline" className="border-red-500/30 text-red-400 text-[10px] sm:text-xs"><Youtube className="w-3 h-3 mr-1" />YouTube</Badge>}
    </div>

    {/* TABS */}
    <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
      <TabsList className="bg-white/[0.03] border border-white/[0.05] p-1 rounded-xl w-full grid grid-cols-5 gap-0.5 sm:gap-1">
        {['overview', 'growth', 'roi', 'risk', 'strategy'].map(t => (
          <TabsTrigger key={t} value={t} className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-[10px] sm:text-xs md:text-sm capitalize transition-all px-1 sm:px-2">
            {t}
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Overview */}
      <TabsContent value="overview">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <Card className="bg-white/[0.03] border-white/5">
            <CardHeader className="p-4 sm:p-6"><CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base"><BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" /> Market Position</CardTitle></CardHeader>
            <CardContent className="space-y-4 p-4 sm:p-6 pt-0 sm:pt-0">
              <div><div className="flex justify-between text-xs sm:text-sm mb-1"><span className="text-gray-400">Market Fit</span><span className={scoreColor(result.market_fit.score)}>{result.market_fit.score}/100</span></div><Progress value={result.market_fit.score} className="h-2" /></div>
              <div><div className="flex justify-between text-xs sm:text-sm mb-1"><span className="text-gray-400">Genre Percentile</span><span className="text-white">{Math.round(result.market_fit.genre_percentile)}th</span></div><Progress value={result.market_fit.genre_percentile} className="h-2" /></div>
            </CardContent>
          </Card>
          <Card className="bg-white/[0.03] border-white/5">
            <CardHeader className="p-4 sm:p-6"><CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base"><TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" /> Quick Stats</CardTitle></CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className="p-2.5 sm:p-3 rounded-lg bg-white/[0.03]"><div className="text-[10px] sm:text-xs text-gray-500">Monthly Growth</div><div className="text-base sm:text-lg font-bold text-green-400">{result.growth_projection.monthly_growth_rate}%</div></div>
                <div className="p-2.5 sm:p-3 rounded-lg bg-white/[0.03]"><div className="text-[10px] sm:text-xs text-gray-500">12m Projection</div><div className="text-base sm:text-lg font-bold text-white">{fmt(result.growth_projection.projected_followers_12m)}</div></div>
                <div className="p-2.5 sm:p-3 rounded-lg bg-white/[0.03]"><div className="text-[10px] sm:text-xs text-gray-500">Est. Annual Rev</div><div className="text-base sm:text-lg font-bold text-blue-400">{fmtUSD(result.roi_estimate.estimated_annual_revenue)}</div></div>
                <div className="p-2.5 sm:p-3 rounded-lg bg-white/[0.03]"><div className="text-[10px] sm:text-xs text-gray-500">Risk Level</div><div className={`text-base sm:text-lg font-bold capitalize ${result.risk_assessment.overall === 'low' ? 'text-green-400' : result.risk_assessment.overall === 'medium' ? 'text-yellow-400' : 'text-red-400'}`}>{result.risk_assessment.overall}</div></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* Growth */}
      <TabsContent value="growth">
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader className="p-4 sm:p-6"><CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base"><TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" /> 12-Month Growth Projection</CardTitle></CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6">
              <div className="p-3 sm:p-4 rounded-xl bg-white/[0.03] text-center"><div className="text-xl sm:text-3xl font-black text-green-400">{result.growth_projection.growth_multiple}x</div><div className="text-[9px] sm:text-xs text-gray-500 mt-1">Growth Multiple</div></div>
              <div className="p-3 sm:p-4 rounded-xl bg-white/[0.03] text-center"><div className="text-lg sm:text-3xl font-black text-white">{fmt(result.growth_projection.projected_followers_12m)}</div><div className="text-[9px] sm:text-xs text-gray-500 mt-1">Projected Followers</div></div>
              <div className="p-3 sm:p-4 rounded-xl bg-white/[0.03] text-center"><div className="text-lg sm:text-3xl font-black text-blue-400 capitalize">{result.growth_projection.trajectory}</div><div className="text-[9px] sm:text-xs text-gray-500 mt-1">Trajectory</div></div>
            </div>
            <div className="space-y-1.5 sm:space-y-2">
              {result.growth_projection.projections.map((p, i) => (
                <div key={p.month} className="flex items-center gap-2 sm:gap-3">
                  <span className="text-[10px] sm:text-xs text-gray-500 w-7 sm:w-10 font-mono">M{p.month}</span>
                  <div className="flex-1 h-4 sm:h-5 rounded-full bg-white/[0.04] overflow-hidden">
                    <div style={{ width: `${Math.min((p.projected_followers / result.growth_projection.projected_followers_12m) * 100, 100)}%` }} className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400" />
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 w-16 sm:w-20 text-right font-mono">{fmt(p.projected_followers)}</span>
                </div>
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
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" /> Risk Assessment
              <Badge className={`ml-2 capitalize text-[10px] sm:text-xs ${riskColor(result.risk_assessment.overall)}`}>{result.risk_assessment.overall} risk</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
            <div className="space-y-2 sm:space-y-3">
              <h4 className="text-xs sm:text-sm font-medium text-gray-300">Risk Factors</h4>
              {result.risk_assessment.factors.map((f, i) => (
                <div key={i} className="p-2.5 sm:p-3 rounded-lg bg-white/[0.03] flex items-start gap-2 sm:gap-3">
                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${f.severity === 'high' ? 'bg-red-400' : f.severity === 'medium' ? 'bg-yellow-400' : 'bg-green-400'}`} />
                  <div><div className="text-xs sm:text-sm font-medium text-white">{f.factor}</div><div className="text-[10px] sm:text-xs text-gray-400 mt-0.5">{f.detail}</div></div>
                </div>
              ))}
            </div>
            {result.risk_assessment.mitigations.length > 0 && (
              <div className="space-y-2 sm:space-y-3"><h4 className="text-xs sm:text-sm font-medium text-gray-300">Mitigations</h4>{result.risk_assessment.mitigations.map((m, i) => (
                <div key={i} className="flex items-start gap-2 text-xs sm:text-sm"><ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400 mt-0.5 shrink-0" /><span className="text-gray-400">{m}</span></div>
              ))}</div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Strategy */}
      <TabsContent value="strategy">
        {result.career_strategy_structured && result.career_strategy_structured.length > 0 && (
          <div className="space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-xl font-bold text-white flex items-center gap-2"><Brain className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" /> AI Growth Strategy</h3>
              <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-[10px] sm:text-xs capitalize">{result.artist.stage}</Badge>
            </div>
            {result.career_strategy_structured.map((s, i) => {
              const CatIcon = catIcons[s.category] || Lightbulb;
              const color = catColors[s.category] || 'text-gray-400 bg-white/5';
              const relatedVideos = (result.youtube?.strategy_videos || []).filter(v => v.query === s.title);
              return (
                <Card key={i} className="bg-white/[0.02] border-white/[0.06] overflow-hidden">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                      <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                        <CatIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-white font-bold text-sm sm:text-base">{s.title}</h4>
                          <Badge className={`${diffColors[s.difficulty] || 'bg-white/5 text-gray-400'} text-[10px] sm:text-xs shrink-0`} variant="outline">{s.difficulty}</Badge>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 mt-1 sm:mt-1.5 text-[10px] sm:text-xs text-gray-500">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{s.timeframe}</span>
                          <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{s.estimated_cost}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-2.5 sm:p-3 rounded-lg bg-gradient-to-r from-green-500/5 to-transparent border border-green-500/10 mb-3 sm:mb-4">
                      <div className="flex items-center gap-2">
                        <Rocket className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400 shrink-0" />
                        <span className="text-xs sm:text-sm text-green-300 font-medium">Expected: {s.expected_outcome}</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                      {s.actions.map((a, ai) => (
                        <div key={ai} className="flex items-start gap-2 sm:gap-3 text-xs sm:text-sm">
                          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-blue-500/15 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-[9px] sm:text-[10px] font-bold text-blue-400">{ai + 1}</span>
                          </div>
                          <span className="text-gray-300">{a}</span>
                        </div>
                      ))}
                    </div>
                    <div className="p-2.5 sm:p-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                      <div className="flex items-start gap-2">
                        <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] sm:text-xs text-gray-500 leading-relaxed">{s.rationale}</p>
                      </div>
                    </div>
                    {relatedVideos.length > 0 && (
                      <div className="border-t border-white/[0.04] pt-3 sm:pt-4 mt-3 sm:mt-4">
                        <div className="flex items-center gap-2 mb-2 sm:mb-3">
                          <Youtube className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-500" />
                          <span className="text-[10px] sm:text-xs font-semibold text-gray-400">Learn How</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:gap-3">
                          {relatedVideos.map(v => (
                            <div key={v.id} className="flex gap-2 sm:gap-3 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                              <div className="relative w-20 sm:w-24 h-14 sm:h-16 rounded-md overflow-hidden shrink-0 bg-white/5">
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30"><PlayCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white/80" /></div>
                              </div>
                              <div className="flex-1 min-w-0"><p className="text-[10px] sm:text-xs text-white font-medium line-clamp-2 leading-snug">{v.title}</p><p className="text-[9px] sm:text-[10px] text-gray-600 mt-1">{v.channel}</p></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </TabsContent>
    </Tabs>

    {/* YouTube section */}
    {result.youtube && result.youtube.artist_videos.length > 0 && (
      <div className="mt-8 sm:mt-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-5 gap-2">
          <h3 className="text-base sm:text-xl font-bold text-white flex items-center gap-2">
            <Youtube className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" /> {result.artist.name} on YouTube
          </h3>
          {result.youtube.channel && (
            <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-sm text-gray-400">
              <span>{fmt(result.youtube.channel.subscribers)} subs</span>
              <span>{result.youtube.channel.video_count} videos</span>
              <span>{fmt(result.youtube.channel.view_count)} views</span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {result.youtube.artist_videos.map(v => (
            <div key={v.id} className="rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.05]">
              <div className="relative aspect-video bg-white/5">
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-red-600/90 flex items-center justify-center">
                    <PlayCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                </div>
              </div>
              <div className="p-2.5 sm:p-3">
                <p className="text-xs sm:text-sm text-white font-medium line-clamp-2 leading-snug mb-1">{v.title}</p>
                <p className="text-[10px] sm:text-xs text-gray-600">{v.channel} · {v.published}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

// ─── Full page composition ───────────────────────────────────────────────────

const MusiStashAIPage = ({ result, showResults = true }: { result: MockResult; showResults?: boolean }) => (
  <div className="min-h-screen bg-[#060608] text-white">
    <header className="sticky top-0 z-50 bg-[#060608]/80 backdrop-blur-xl border-b border-white/[0.04]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <nav className="flex h-14 sm:h-16 items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <ArrowLeft className="w-4 h-4 text-gray-500" />
            <span className="text-lg sm:text-xl font-black tracking-tight">MusiStash</span>
          </div>
          <Badge className="bg-gradient-to-r from-blue-500/15 to-purple-500/15 text-blue-300 border-blue-500/20 text-[10px] sm:text-xs font-semibold">AI Platform</Badge>
        </nav>
      </div>
    </header>
    <main className="pt-2">
      <HeroSection dbCount={result.data_quality.knowledge_db_artists} />
      <SearchCard />
      {showResults && <ResultsView result={result} />}
    </main>
  </div>
);

// ─── Storybook meta ──────────────────────────────────────────────────────────

const meta: Meta<typeof MusiStashAIPage> = {
  title: 'Pages/MusiStash AI',
  component: MusiStashAIPage,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof MusiStashAIPage>;

export const FullPageEstablished: Story = {
  name: 'Full Page — Established Artist (Tame Impala)',
  args: { result: MOCK_RESULT, showResults: true },
};

export const FullPageEmerging: Story = {
  name: 'Full Page — Emerging Artist (Raye)',
  args: { result: EMERGING_RESULT, showResults: true },
};

export const HeroOnly: Story = {
  name: 'Hero + Search (No Results)',
  args: { result: MOCK_RESULT, showResults: false },
};

export const MobileIPhoneSE: Story = {
  name: 'Mobile — iPhone SE (375px)',
  args: { result: MOCK_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'iphoneSE' } },
};

export const MobileIPhone14: Story = {
  name: 'Mobile — iPhone 14 (390px)',
  args: { result: MOCK_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'iphone14' } },
};

export const MobileIPhone14ProMax: Story = {
  name: 'Mobile — iPhone 14 Pro Max (430px)',
  args: { result: MOCK_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'iphone14ProMax' } },
};

export const MobilePixel7: Story = {
  name: 'Mobile — Pixel 7 (412px)',
  args: { result: EMERGING_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'pixel7' } },
};

export const MobileGalaxyS23: Story = {
  name: 'Mobile — Galaxy S23 (360px)',
  args: { result: EMERGING_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'galaxyS23' } },
};

export const TabletIPadMini: Story = {
  name: 'Tablet — iPad Mini (768px)',
  args: { result: MOCK_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'ipadMini' } },
};

export const TabletIPadPro: Story = {
  name: 'Tablet — iPad Pro 12.9" (1024px)',
  args: { result: MOCK_RESULT, showResults: true },
  parameters: { viewport: { defaultViewport: 'ipadPro' } },
};

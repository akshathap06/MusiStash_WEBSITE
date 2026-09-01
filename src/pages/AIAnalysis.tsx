import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import {
  Brain, Upload, Search, TrendingUp, DollarSign, Target,
  BarChart3, Music, Loader2, AlertCircle, Zap, Shield,
  ArrowUpRight, ArrowDownRight, Minus, ChevronRight, Ticket,
  Disc, ShoppingBag, Megaphone, Film, Bus,
} from "lucide-react";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";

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
      id: string;
      label: string;
      cost: number;
      expected_revenue: number;
      roi_percent: number;
      shares_needed: number;
      per_share_cost: number;
      per_share_return: number;
    }[];
    total_cost: number;
    total_expected_revenue: number;
    total_roi_percent: number;
    estimated_annual_revenue: number;
    estimated_3yr_revenue: number;
    revenue_sources: Record<string, number>;
    confidence: string;
  };
  risk_assessment: { overall: string; score: number; factors: any[]; mitigations: string[] };
  career_strategy: string;
  career_strategy_structured?: { title: string; category: string; timeframe: string; expected_outcome: string; actions: string[]; rationale: string; difficulty: string; estimated_cost: string }[] | null;
  data_quality: Record<string, any>;
}

const scoreColor = (score: number) => {
  if (score >= 70) return "text-green-400";
  if (score >= 40) return "text-yellow-400";
  return "text-red-400";
};

const scoreBg = (score: number) => {
  if (score >= 70) return "from-green-500/20 to-green-500/5";
  if (score >= 40) return "from-yellow-500/20 to-yellow-500/5";
  return "from-red-500/20 to-red-500/5";
};

const riskColor = (risk: string) => {
  if (risk === "low") return "text-green-400 bg-green-500/10 border-green-500/20";
  if (risk === "medium") return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
  return "text-red-400 bg-red-500/10 border-red-500/20";
};

const fmt = (n: number) => new Intl.NumberFormat().format(n);
const fmtUSD = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

const categoryIcons: Record<string, any> = {
  single_show: Ticket,
  album_production: Disc,
  merch_run: ShoppingBag,
  marketing_campaign: Megaphone,
  music_video: Film,
  tour_support: Bus,
};

const InvestmentROITab = ({ roi, artistName, stage }: { roi: AIResult["roi_estimate"]; artistName: string; stage: string }) => {
  const [shareSelections, setShareSelections] = useState<Record<string, number>>({});

  const getShares = (id: string) => shareSelections[id] ?? 0;
  const setShares = (id: string, val: number) => setShareSelections((prev) => ({ ...prev, [id]: val }));

  const totalInvested = roi.investment_categories.reduce(
    (sum, cat) => sum + getShares(cat.id) * cat.per_share_cost, 0
  );
  const totalReturn = roi.investment_categories.reduce(
    (sum, cat) => {
      const shares = getShares(cat.id);
      if (shares === 0) return sum;
      const shareReturn = cat.per_share_return;
      return sum + shares * shareReturn;
    }, 0
  );
  const totalROI = totalInvested > 0 ? ((totalReturn - totalInvested) / totalInvested) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-white/[0.03] border-white/5">
          <CardContent className="p-4 text-center">
            <div className="text-xs text-gray-500">Share Price</div>
            <div className="text-2xl font-black text-blue-400">{fmtUSD(roi.share_price)}</div>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.03] border-white/5">
          <CardContent className="p-4 text-center">
            <div className="text-xs text-gray-500">Your Investment</div>
            <div className="text-2xl font-black text-white">{fmtUSD(totalInvested)}</div>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.03] border-white/5">
          <CardContent className="p-4 text-center">
            <div className="text-xs text-gray-500">Expected Return</div>
            <div className={`text-2xl font-black ${totalReturn > totalInvested ? "text-green-400" : "text-gray-400"}`}>{fmtUSD(totalReturn)}</div>
          </CardContent>
        </Card>
        <Card className={`border-white/5 ${totalROI > 0 ? "bg-green-500/5" : "bg-white/[0.03]"}`}>
          <CardContent className="p-4 text-center">
            <div className="text-xs text-gray-500">Your ROI</div>
            <div className={`text-2xl font-black ${totalROI > 0 ? "text-green-400" : "text-gray-400"}`}>
              {totalROI > 0 ? "+" : ""}{totalROI.toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Investment Categories with Sliders */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            Invest in {artistName}
            <Badge variant="outline" className="ml-2 border-blue-500/30 text-blue-400 text-xs capitalize">{stage}</Badge>
          </CardTitle>
          <p className="text-sm text-gray-500">Select how many shares you want in each category. Each share costs {fmtUSD(roi.share_price)}.</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {roi.investment_categories.map((cat) => {
            const Icon = categoryIcons[cat.id] || DollarSign;
            const shares = getShares(cat.id);
            const invested = shares * cat.per_share_cost;
            const returnVal = shares * cat.per_share_return;
            const catROI = invested > 0 ? ((returnVal - invested) / invested) * 100 : 0;

            const maxShares = cat.shares_needed * 3;
            return (
              <div key={cat.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-blue-500/20 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{cat.label}</div>
                      <div className="text-xs text-gray-500">
                        Est. cost: {fmtUSD(cat.cost)} &middot; {cat.shares_needed} shares needed &middot; ROI: <span className={cat.roi_percent >= 0 ? 'text-green-400' : 'text-red-400'}>{cat.roi_percent >= 0 ? '+' : ''}{cat.roi_percent}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={maxShares}
                      value={shares}
                      onChange={(e) => setShares(cat.id, Math.max(0, Math.min(maxShares, parseInt(e.target.value) || 0)))}
                      className="w-20 h-8 bg-white/5 border border-white/10 rounded-lg text-center text-white text-sm font-bold focus:outline-none focus:border-blue-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <div className="text-right min-w-[60px]">
                      <div className="text-xs text-gray-500">{fmtUSD(invested)}</div>
                    </div>
                  </div>
                </div>

                <Slider
                  value={[shares]}
                  onValueChange={([v]) => setShares(cat.id, v)}
                  max={maxShares}
                  step={1}
                  className="mb-2"
                />

                {shares > 0 && (
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-xs text-gray-400">Return on {shares} shares</span>
                    <span className={`text-xs font-bold ${catROI >= 0 ? 'text-green-400' : 'text-red-400'}`}>{fmtUSD(returnVal)} ({catROI >= 0 ? '+' : ''}{catROI.toFixed(0)}%)</span>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Revenue Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader><CardTitle className="text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-400" /> Revenue Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="mb-4">
              <div className="text-sm text-gray-400">Estimated Annual Revenue</div>
              <div className="text-3xl font-black text-white">{fmtUSD(roi.estimated_annual_revenue)}</div>
            </div>
            {Object.entries(roi.revenue_sources).map(([source, amount]) => (
              <div key={source} className="flex items-center justify-between">
                <span className="text-sm text-gray-400 capitalize">{source}</span>
                <span className="text-sm font-medium text-white">{fmtUSD(amount as number)}</span>
              </div>
            ))}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
              <span className="text-sm text-gray-400">3-Year Total</span>
              <span className="text-sm font-bold text-blue-400">{fmtUSD(roi.estimated_3yr_revenue)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader><CardTitle className="text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> Total Investment ROI</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
              <div className="text-sm text-green-300 mb-1">All Categories Combined</div>
              <div className="text-3xl font-black text-green-400">+{roi.total_roi_percent}%</div>
              <div className="text-xs text-green-300/70 mt-1">If all shares fully funded</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-white/[0.03]">
                <div className="text-xs text-gray-500">Full Cost</div>
                <div className="text-lg font-bold text-white">{fmtUSD(roi.total_cost)}</div>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03]">
                <div className="text-xs text-gray-500">Full Return</div>
                <div className="text-lg font-bold text-green-400">{fmtUSD(roi.total_expected_revenue)}</div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03]">
              <div className="text-xs text-gray-500 mb-1">Confidence</div>
              <Badge className={`capitalize ${roi.confidence === "high" ? "bg-green-500/20 text-green-400" : roi.confidence === "medium" ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"}`}>
                {roi.confidence}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const AIAnalysis = () => {
  const [artistName, setArtistName] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AIResult | null>(null);

  const runAnalysis = async () => {
    if (!artistName.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      if (audioFile) {
        const formData = new FormData();
        formData.append("artist_name", artistName);
        formData.append("file", audioFile);
        const resp = await axios.post(API_ENDPOINTS.aiAnalyze(), formData);
        setResult(resp.data);
      } else {
        const resp = await axios.get(API_ENDPOINTS.aiArtistIntelligence(artistName));
        setResult(resp.data);
      }
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Analysis failed — check backend connection");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0c10] via-[#0f1216] to-[#0a0c10]">
      <Navbar />
      <div className="pt-20 pb-12 px-4 md:px-8 max-w-7xl mx-auto">

        {/* Header */}
        <motion.div className="text-center mb-10" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
            <Brain className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">MusiStash AI</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-3">
            Artist Intelligence Engine
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Enter an artist name or upload a track. Get commercial potential, market fit, growth projections, ROI estimates, and a career strategy — all AI-powered.
          </p>
        </motion.div>

        {/* Input Section */}
        <motion.div
          className="max-w-2xl mx-auto mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }}
        >
          <Card className="bg-white/[0.03] border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Artist name (e.g. Billie Eilish, Bad Bunny...)"
                    value={artistName}
                    onChange={(e) => setArtistName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && runAnalysis()}
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500 h-12"
                  />
                </div>
                <Button
                  onClick={runAnalysis}
                  disabled={loading || !artistName.trim()}
                  className="bg-blue-600 hover:bg-blue-500 h-12 px-8 font-bold"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
                  Analyze
                </Button>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-gray-300 transition-colors">
                  <Upload className="w-4 h-4" />
                  {audioFile ? audioFile.name : "Upload audio (optional)"}
                  <input
                    type="file"
                    accept=".mp3,audio/mpeg,.wav,.flac"
                    className="hidden"
                    onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                  />
                </label>
                {audioFile && (
                  <button onClick={() => setAudioFile(null)} className="text-xs text-red-400 hover:text-red-300">
                    Remove
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {error && (
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span className="text-red-300 text-sm">{error}</span>
          </div>
        )}

        {loading && (
          <div className="text-center py-20">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Running MusiStash AI analysis...</p>
            <p className="text-gray-500 text-sm mt-1">Pulling Spotify data, scoring market fit, projecting growth...</p>
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && !loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

              {/* Top Score Card */}
              <motion.div className="mb-8" initial="hidden" animate="visible" variants={fadeUp} custom={0}>
                <Card className={`bg-gradient-to-br ${scoreBg(result.scores.commercial_potential)} border-white/10`}>
                  <CardContent className="p-6 md:p-8">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-2xl md:text-3xl font-black text-white">{result.artist.name}</h2>
                          <Badge variant="outline" className="border-blue-500/30 text-blue-400 capitalize">{result.artist.stage}</Badge>
                        </div>
                        <p className="text-gray-400">
                          {fmt(result.artist.metrics.followers || 0)} followers &middot; {result.artist.metrics.genre_primary || "Unknown genre"}
                        </p>
                      </div>
                      <div className="text-center">
                        <div className={`text-5xl md:text-6xl font-black ${scoreColor(result.scores.commercial_potential)}`}>
                          {result.scores.commercial_potential}
                        </div>
                        <div className="text-sm text-gray-400 mt-1">Commercial Potential</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Score Breakdown */}
              <motion.div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8" initial="hidden" animate="visible" variants={fadeUp} custom={1}>
                {Object.entries(result.scores.breakdown).map(([key, val]) => (
                  <Card key={key} className="bg-white/[0.03] border-white/5">
                    <CardContent className="p-4 text-center">
                      <div className={`text-2xl font-bold ${scoreColor(val)}`}>{val}</div>
                      <div className="text-xs text-gray-500 mt-1 capitalize">{key.replace(/_/g, " ")}</div>
                    </CardContent>
                  </Card>
                ))}
              </motion.div>

              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="bg-white/[0.03] border border-white/5 p-1 rounded-xl w-full grid grid-cols-2 md:grid-cols-5 gap-1">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm">Overview</TabsTrigger>
                  <TabsTrigger value="growth" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm">Growth</TabsTrigger>
                  <TabsTrigger value="roi" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm">ROI</TabsTrigger>
                  <TabsTrigger value="risk" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm">Risk</TabsTrigger>
                  <TabsTrigger value="strategy" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm">Strategy</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview">
                  <div className="grid md:grid-cols-2 gap-6">
                    <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
                      <Card className="bg-white/[0.03] border-white/5 h-full">
                        <CardHeader><CardTitle className="text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-400" /> Market Position</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-400">Market Fit</span>
                              <span className={scoreColor(result.market_fit.score)}>{result.market_fit.score}/100</span>
                            </div>
                            <Progress value={result.market_fit.score} className="h-2" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-400">Genre Percentile</span>
                              <span className="text-white">{Math.round(result.market_fit.genre_percentile)}th</span>
                            </div>
                            <Progress value={result.market_fit.genre_percentile} className="h-2" />
                          </div>
                          <div className="pt-2 border-t border-white/5">
                            <div className="text-xs text-gray-500 mb-2">Scoring Weights</div>
                            {Object.entries(result.scores.weights).map(([k, w]) => (
                              <div key={k} className="flex justify-between text-xs text-gray-400 py-0.5">
                                <span className="capitalize">{k.replace(/_/g, " ")}</span>
                                <span>{(w * 100).toFixed(0)}%</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>

                    <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1}>
                      <Card className="bg-white/[0.03] border-white/5 h-full">
                        <CardHeader><CardTitle className="text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> Quick Stats</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-lg bg-white/[0.03]">
                              <div className="text-xs text-gray-500">Monthly Growth</div>
                              <div className="text-lg font-bold text-green-400">{result.growth_projection.monthly_growth_rate}%</div>
                            </div>
                            <div className="p-3 rounded-lg bg-white/[0.03]">
                              <div className="text-xs text-gray-500">12m Projection</div>
                              <div className="text-lg font-bold text-white">{fmt(result.growth_projection.projected_followers_12m)}</div>
                            </div>
                            <div className="p-3 rounded-lg bg-white/[0.03]">
                              <div className="text-xs text-gray-500">Est. Annual Rev</div>
                              <div className="text-lg font-bold text-blue-400">{fmtUSD(result.roi_estimate.estimated_annual_revenue)}</div>
                            </div>
                            <div className="p-3 rounded-lg bg-white/[0.03]">
                              <div className="text-xs text-gray-500">Risk Level</div>
                              <div className={`text-lg font-bold capitalize ${result.risk_assessment.overall === "low" ? "text-green-400" : result.risk_assessment.overall === "medium" ? "text-yellow-400" : "text-red-400"}`}>
                                {result.risk_assessment.overall}
                              </div>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-white/5">
                            <div className="text-xs text-gray-500 mb-2">Data Sources Used</div>
                            <div className="flex flex-wrap gap-2">
                              {result.data_quality.has_spotify && <Badge variant="outline" className="border-green-500/30 text-green-400 text-xs">Spotify Live</Badge>}
                              {result.data_quality.has_audio && <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">Audio DSP</Badge>}
                              {result.data_quality.history_points > 0 && <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">{result.data_quality.history_points} snapshots</Badge>}
                              {result.data_quality.benchmarks_available && <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-xs">Genre Benchmarks</Badge>}
                              {(result.data_quality.comparable_artists_found ?? 0) > 0 && <Badge variant="outline" className="border-orange-500/30 text-orange-400 text-xs">{result.data_quality.comparable_artists_found} comparables</Badge>}
                              {(result.data_quality.training_data_points ?? 0) > 0 && <Badge variant="outline" className="border-pink-500/30 text-pink-400 text-xs">{result.data_quality.training_data_points} training pts</Badge>}
                              {(result.data_quality.knowledge_db_artists ?? 0) > 0 && <Badge variant="outline" className="border-white/20 text-gray-300 text-xs">{result.data_quality.knowledge_db_artists} artists in DB</Badge>}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </div>
                </TabsContent>

                {/* Growth Tab */}
                <TabsContent value="growth">
                  <Card className="bg-white/[0.03] border-white/5">
                    <CardHeader><CardTitle className="text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> 12-Month Growth Projection</CardTitle></CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="p-4 rounded-xl bg-white/[0.03] text-center">
                          <div className="text-3xl font-black text-green-400">{result.growth_projection.growth_multiple}x</div>
                          <div className="text-xs text-gray-500 mt-1">Growth Multiple</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/[0.03] text-center">
                          <div className="text-3xl font-black text-white">{fmt(result.growth_projection.projected_followers_12m)}</div>
                          <div className="text-xs text-gray-500 mt-1">Projected Followers</div>
                        </div>
                        <div className="p-4 rounded-xl bg-white/[0.03] text-center">
                          <div className="text-3xl font-black text-blue-400 capitalize">{result.growth_projection.trajectory}</div>
                          <div className="text-xs text-gray-500 mt-1">Trajectory</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {result.growth_projection.projections.map((p) => (
                          <div key={p.month} className="flex items-center gap-3">
                            <span className="text-xs text-gray-500 w-12">M{p.month}</span>
                            <div className="flex-1 h-6 rounded-full bg-white/5 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all"
                                style={{ width: `${Math.min((p.projected_followers / result.growth_projection.projected_followers_12m) * 100, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-400 w-20 text-right">{fmt(p.projected_followers)}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* ROI Tab */}
                <TabsContent value="roi">
                  <InvestmentROITab roi={result.roi_estimate} artistName={result.artist.name} stage={result.artist.stage} />
                </TabsContent>

                {/* Risk Tab */}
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
                          <div key={i} className="p-3 rounded-lg bg-white/[0.03] flex items-start gap-3">
                            <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${f.severity === "high" ? "bg-red-400" : f.severity === "medium" ? "bg-yellow-400" : "bg-green-400"}`} />
                            <div>
                              <div className="text-sm font-medium text-white">{f.factor}</div>
                              <div className="text-xs text-gray-400 mt-0.5">{f.detail}</div>
                            </div>
                          </div>
                        ))}
                        {result.risk_assessment.factors.length === 0 && (
                          <p className="text-sm text-gray-500">No significant risk factors identified.</p>
                        )}
                      </div>
                      {result.risk_assessment.mitigations.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-gray-300">Mitigations</h4>
                          {result.risk_assessment.mitigations.map((m: string, i: number) => (
                            <div key={i} className="flex items-start gap-2 text-sm">
                              <ChevronRight className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                              <span className="text-gray-400">{m}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Strategy Tab */}
                <TabsContent value="strategy">
                  <Card className="bg-white/[0.03] border-white/5">
                    <CardHeader><CardTitle className="text-white flex items-center gap-2"><Brain className="w-5 h-5 text-purple-400" /> AI Career Strategy</CardTitle></CardHeader>
                    <CardContent>
                      <div className="prose prose-invert prose-sm max-w-none">
                        <div className="whitespace-pre-wrap text-gray-300 leading-relaxed">
                          {result.career_strategy}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AIAnalysis;

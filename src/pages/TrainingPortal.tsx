import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import {
  Database, Upload, Search, TrendingUp, BarChart3, Users,
  Loader2, CheckCircle2, XCircle, FileJson, FileSpreadsheet,
  RefreshCw, Trash2, Eye, Plus, Brain, Music, Globe,
  Activity, Zap, Download, Filter, ChevronRight, Bot,
  Play, Square, Clock, Layers, Radio,
} from "lucide-react";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";

const fmtNum = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
};

interface DashboardData {
  overview: {
    artist_snapshots: number;
    unique_artists: number;
    genres_tracked: number;
    market_benchmarks: number;
    success_patterns: number;
    investment_outcomes: number;
  };
  training_data: {
    total: number;
    validated: number;
    unvalidated: number;
    from_searches: number;
    from_developers: number;
    avg_quality: number;
  };
  distribution: {
    stages: Record<string, number>;
    top_genres: Record<string, number>;
  };
  activity: {
    latest_snapshot: string | null;
    latest_training: string | null;
    recent_searches: { artist: string; searched_at: string; quality: number }[];
  };
  health: string;
}

// ── Dashboard Tab ─────────────────────────────────────────────────────

const DashboardTab = ({ data, onRefresh }: { data: DashboardData | null; onRefresh: () => void }) => {
  if (!data) return <div className="text-center py-12 text-gray-500">Loading dashboard...</div>;

  const healthColor = {
    excellent: "text-green-400 bg-green-500/10",
    good: "text-blue-400 bg-blue-500/10",
    building: "text-yellow-400 bg-yellow-500/10",
    empty: "text-red-400 bg-red-500/10",
  }[data.health] || "text-gray-400 bg-gray-500/10";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge className={`${healthColor} px-3 py-1 text-sm capitalize`}>{data.health}</Badge>
          <span className="text-sm text-gray-500">Knowledge DB Health</span>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} className="border-white/10 text-gray-400">
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Artist Snapshots", value: data.overview.artist_snapshots, icon: Users },
          { label: "Unique Artists", value: data.overview.unique_artists, icon: Music },
          { label: "Genres Tracked", value: data.overview.genres_tracked, icon: Globe },
          { label: "Benchmarks", value: data.overview.market_benchmarks, icon: BarChart3 },
          { label: "Patterns", value: data.overview.success_patterns, icon: Zap },
          { label: "Investments", value: data.overview.investment_outcomes, icon: TrendingUp },
        ].map((s) => (
          <Card key={s.label} className="bg-white/[0.03] border-white/5">
            <CardContent className="p-4 text-center">
              <s.icon className="w-5 h-5 mx-auto mb-2 text-blue-400" />
              <div className="text-2xl font-black text-white">{fmtNum(s.value)}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Training Data Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-400" /> Training Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Total Data Points</span>
              <span className="text-sm font-bold text-white">{data.training_data.total}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">From User Searches</span>
              <span className="text-sm font-bold text-blue-400">{data.training_data.from_searches}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">From Developers</span>
              <span className="text-sm font-bold text-green-400">{data.training_data.from_developers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Validated</span>
              <span className="text-sm font-bold text-green-400">{data.training_data.validated}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Unvalidated</span>
              <span className="text-sm font-bold text-yellow-400">{data.training_data.unvalidated}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Avg Quality Score</span>
              <span className="text-sm font-bold text-white">{(data.training_data.avg_quality * 100).toFixed(0)}%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-400" /> Recent Searches (Auto-Learning)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {data.activity.recent_searches.length === 0 ? (
                <p className="text-sm text-gray-500">No searches yet — each user search trains the AI</p>
              ) : (
                data.activity.recent_searches.map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02]">
                    <div>
                      <span className="text-sm text-white">{s.artist}</span>
                      <span className="text-xs text-gray-600 ml-2">
                        {s.searched_at ? new Date(s.searched_at).toLocaleString() : ""}
                      </span>
                    </div>
                    <Badge variant="outline" className={`text-xs ${
                      s.quality >= 0.8 ? "border-green-500/30 text-green-400" :
                      s.quality >= 0.5 ? "border-yellow-500/30 text-yellow-400" :
                      "border-red-500/30 text-red-400"
                    }`}>
                      {(s.quality * 100).toFixed(0)}%
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Genre Distribution */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-400" /> Genre Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.distribution.top_genres).map(([genre, count]) => (
              <Badge key={genre} variant="outline" className="border-white/10 text-gray-300 px-3 py-1">
                {genre} <span className="ml-1 text-blue-400">{count}</span>
              </Badge>
            ))}
          </div>
          {Object.keys(data.distribution.stages).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(data.distribution.stages).map(([stage, count]) => (
                <Badge key={stage} className="bg-white/[0.05] text-gray-300 capitalize px-3 py-1">
                  {stage} <span className="ml-1 text-purple-400">{count}</span>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ── Import Tab ────────────────────────────────────────────────────────

const ImportTab = ({ onImportDone }: { onImportDone: () => void }) => {
  const [spotifyNames, setSpotifyNames] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const handleSpotifyLookup = async () => {
    const names = spotifyNames.split("\n").map((n) => n.trim()).filter(Boolean);
    if (!names.length) return;
    setLoading("spotify");
    setResult(null);
    try {
      const res = await axios.post(API_ENDPOINTS.trainingImportSpotify(), names);
      setResult({ type: "spotify", ...res.data });
      onImportDone();
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message });
    }
    setLoading(null);
  };

  const handleJsonImport = async () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const artists = Array.isArray(parsed) ? parsed : [parsed];
      setLoading("json");
      setResult(null);
      const res = await axios.post(API_ENDPOINTS.trainingImportArtists(), {
        artists,
        source: "developer_import",
      });
      setResult({ type: "json", ...res.data });
      onImportDone();
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message || "Invalid JSON" });
    }
    setLoading(null);
  };

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading("csv");
    setResult(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await axios.post(API_ENDPOINTS.trainingImportCSV(), form);
      setResult({ type: "csv", ...res.data });
      onImportDone();
    } catch (err: any) {
      setResult({ type: "error", message: err.response?.data?.detail || err.message });
    }
    setLoading(null);
  };

  const handleCollectAll = async () => {
    setLoading("collect");
    setResult(null);
    try {
      const res = await axios.post(API_ENDPOINTS.trainingCollectAll());
      setResult({ type: "collect", ...res.data });
      onImportDone();
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message });
    }
    setLoading(null);
  };

  return (
    <div className="space-y-6">
      {/* Spotify Lookup */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-green-400" /> Spotify Lookup Import
          </CardTitle>
          <p className="text-sm text-gray-500">Enter artist names (one per line) — we'll fetch all their data from Spotify and add it to the knowledge DB.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <textarea
            className="w-full h-32 bg-white/[0.03] border border-white/10 rounded-lg p-3 text-white text-sm placeholder-gray-600 focus:border-green-500/50 focus:outline-none resize-none"
            placeholder={"Drake\nTaylor Swift\nBillie Eilish\nKendrick Lamar\n..."}
            value={spotifyNames}
            onChange={(e) => setSpotifyNames(e.target.value)}
          />
          <Button onClick={handleSpotifyLookup} disabled={loading === "spotify"} className="bg-green-600 hover:bg-green-700">
            {loading === "spotify" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
            Lookup & Import from Spotify
          </Button>
        </CardContent>
      </Card>

      {/* JSON Import */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileJson className="w-5 h-5 text-blue-400" /> JSON Import
          </CardTitle>
          <p className="text-sm text-gray-500">Paste a JSON array of artist objects. Fields: name (required), spotify_id, followers, popularity, genre, genres, monthly_listeners, social_ig, social_tt, social_yt</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <textarea
            className="w-full h-40 bg-white/[0.03] border border-white/10 rounded-lg p-3 text-white text-sm font-mono placeholder-gray-600 focus:border-blue-500/50 focus:outline-none resize-none"
            placeholder={'[\n  { "name": "Artist Name", "genre": "pop", "followers": 50000 },\n  ...\n]'}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
          />
          <Button onClick={handleJsonImport} disabled={loading === "json"} className="bg-blue-600 hover:bg-blue-700">
            {loading === "json" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileJson className="w-4 h-4 mr-2" />}
            Import JSON
          </Button>
        </CardContent>
      </Card>

      {/* CSV Upload */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-orange-400" /> CSV Upload
          </CardTitle>
          <p className="text-sm text-gray-500">Upload a CSV with columns: name, spotify_id, followers, popularity, genre, monthly_listeners</p>
        </CardHeader>
        <CardContent>
          <label className="block">
            <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
            <div className="flex items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 cursor-pointer hover:border-orange-500/30 transition-colors">
              {loading === "csv" ? (
                <Loader2 className="w-8 h-8 text-orange-400 animate-spin" />
              ) : (
                <div className="text-center">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-orange-400" />
                  <p className="text-sm text-gray-400">Click to upload CSV</p>
                </div>
              )}
            </div>
          </label>
        </CardContent>
      </Card>

      {/* Run Full Collection */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-purple-400" /> Run Data Collection Agent
          </CardTitle>
          <p className="text-sm text-gray-500">Triggers the autonomous agent that scrapes Spotify trending data across all genres, recalculates benchmarks, and identifies success patterns.</p>
        </CardHeader>
        <CardContent>
          <Button onClick={handleCollectAll} disabled={loading === "collect"} className="bg-purple-600 hover:bg-purple-700">
            {loading === "collect" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
            Run Full Collection
          </Button>
        </CardContent>
      </Card>

      {/* Result Banner */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={`border ${result.type === "error" ? "bg-red-500/10 border-red-500/20" : "bg-green-500/10 border-green-500/20"}`}>
            <CardContent className="p-4">
              {result.type === "error" ? (
                <div className="flex items-center gap-2 text-red-400">
                  <XCircle className="w-5 h-5" /> {result.message}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    {result.type === "spotify" && `Imported ${result.imported} of ${result.found_on_spotify} artists found on Spotify (looked up ${result.looked_up})`}
                    {result.type === "json" && `Imported ${result.imported} of ${result.total} artists`}
                    {result.type === "csv" && `Imported ${result.imported} of ${result.total} artists from CSV`}
                    {result.type === "collect" && `Collection complete — ${result.stats?.artist_snapshots || 0} snapshots, ${result.stats?.market_benchmarks || 0} benchmarks`}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

// ── Browse Tab ────────────────────────────────────────────────────────

const BrowseTab = () => {
  const [browseType, setBrowseType] = useState<"artists" | "training" | "benchmarks" | "investments">("artists");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      let url = "";
      const params: Record<string, string> = {};
      if (browseType === "artists") {
        url = API_ENDPOINTS.trainingBrowseArtists();
        if (search) params.search = search;
      } else if (browseType === "training") {
        url = API_ENDPOINTS.trainingBrowseData();
      } else if (browseType === "benchmarks") {
        url = API_ENDPOINTS.trainingBrowseBenchmarks();
      } else {
        url = API_ENDPOINTS.trainingBrowseInvestments();
      }
      const res = await axios.get(url, { params });
      setData(res.data);
    } catch {
      setData(null);
    }
    setLoading(false);
  }, [browseType, search]);

  useEffect(() => { load(); }, [browseType]);

  const handleValidate = async (ids: string[]) => {
    try {
      await axios.post(API_ENDPOINTS.trainingValidate(), ids);
      load();
    } catch {}
  };

  const handleDelete = async (id: string, type: "data" | "artist") => {
    try {
      if (type === "data") {
        await axios.delete(API_ENDPOINTS.trainingDeleteData(id));
      }
      load();
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        {(["artists", "training", "benchmarks", "investments"] as const).map((t) => (
          <Button
            key={t}
            variant={browseType === t ? "default" : "outline"}
            size="sm"
            onClick={() => setBrowseType(t)}
            className={browseType === t ? "bg-blue-600" : "border-white/10 text-gray-400"}
          >
            {t === "artists" && <Users className="w-4 h-4 mr-1" />}
            {t === "training" && <Brain className="w-4 h-4 mr-1" />}
            {t === "benchmarks" && <BarChart3 className="w-4 h-4 mr-1" />}
            {t === "investments" && <TrendingUp className="w-4 h-4 mr-1" />}
            <span className="capitalize">{t === "training" ? "Training Data" : t}</span>
          </Button>
        ))}
        <Button variant="outline" size="sm" onClick={load} className="border-white/10 text-gray-400 ml-auto">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {browseType === "artists" && (
        <div className="flex gap-2">
          <Input
            placeholder="Search artists..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            className="bg-white/[0.03] border-white/10 text-white"
          />
          <Button onClick={load} className="bg-blue-600">
            <Search className="w-4 h-4" />
          </Button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12"><Loader2 className="w-8 h-8 mx-auto animate-spin text-blue-400" /></div>
      ) : !data ? (
        <div className="text-center py-12 text-gray-500">No data</div>
      ) : browseType === "artists" ? (
        <div className="space-y-2">
          <div className="text-sm text-gray-500 mb-2">{data.total} total snapshots</div>
          {data.artists?.map((a: any) => (
            <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3">
                <Music className="w-4 h-4 text-blue-400" />
                <div>
                  <span className="text-sm font-medium text-white">{a.name}</span>
                  <div className="flex gap-2 mt-0.5">
                    {a.genre && <Badge variant="outline" className="text-xs border-white/10 text-gray-400">{a.genre}</Badge>}
                    {a.stage && <Badge className="text-xs bg-white/[0.05] text-gray-400 capitalize">{a.stage}</Badge>}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-white">{a.followers ? fmtNum(a.followers) : "—"} followers</div>
                <div className="text-xs text-gray-500">Pop: {a.popularity ?? "—"} · {a.date}</div>
              </div>
            </div>
          ))}
        </div>
      ) : browseType === "training" ? (
        <div className="space-y-2">
          <div className="text-sm text-gray-500 mb-2">{data.total} total training points</div>
          {data.data?.map((d: any) => (
            <div key={d.id} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3">
                <Brain className="w-4 h-4 text-purple-400" />
                <div>
                  <span className="text-sm font-medium text-white">{d.artist_name || "Unknown"}</span>
                  <div className="flex gap-2 mt-0.5">
                    <Badge variant="outline" className="text-xs border-white/10 text-gray-400">{d.source}</Badge>
                    <Badge variant="outline" className="text-xs border-white/10 text-gray-400">{d.data_type}</Badge>
                    <Badge className={`text-xs ${d.validated ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                      {d.validated ? "Validated" : "Unvalidated"}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{(d.quality_score * 100).toFixed(0)}% quality</span>
                {!d.validated && (
                  <Button size="sm" variant="outline" className="h-7 text-xs border-green-500/20 text-green-400" onClick={() => handleValidate([d.id])}>
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Validate
                  </Button>
                )}
                <Button size="sm" variant="outline" className="h-7 text-xs border-red-500/20 text-red-400" onClick={() => handleDelete(d.id, "data")}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : browseType === "benchmarks" ? (
        <div className="space-y-2">
          {data.benchmarks?.map((b: any) => (
            <div key={b.id} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <div>
                <span className="text-sm font-medium text-white capitalize">{b.genre}</span>
                <span className="text-sm text-gray-500 ml-2">· {b.metric}</span>
              </div>
              <div className="flex gap-4 text-xs text-gray-400">
                <span>P25: {b.p25 ? fmtNum(b.p25) : "—"}</span>
                <span>P50: {b.p50 ? fmtNum(b.p50) : "—"}</span>
                <span>P75: {b.p75 ? fmtNum(b.p75) : "—"}</span>
                <span>P90: {b.p90 ? fmtNum(b.p90) : "—"}</span>
                <span className="text-blue-400">n={b.sample_size}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {data.outcomes?.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No investment outcomes recorded yet</div>
          ) : data.outcomes?.map((o: any) => (
            <div key={o.id} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <div>
                <span className="text-sm font-medium text-white">{o.artist}</span>
                <span className="text-xs text-gray-500 ml-2">{o.genre} · {o.date}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-400">${o.amount?.toLocaleString()}</span>
                {o.roi_percent != null && (
                  <span className={o.roi_percent >= 0 ? "text-green-400" : "text-red-400"}>
                    {o.roi_percent >= 0 ? "+" : ""}{o.roi_percent}%
                  </span>
                )}
                <Badge className={`capitalize text-xs ${
                  o.status === "active" ? "bg-blue-500/20 text-blue-400" :
                  o.status === "exited" ? "bg-green-500/20 text-green-400" :
                  "bg-gray-500/20 text-gray-400"
                }`}>{o.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Manual Entry Tab ──────────────────────────────────────────────────

const ManualEntryTab = ({ onEntryDone }: { onEntryDone: () => void }) => {
  const [entryType, setEntryType] = useState<"investment" | "benchmark">("investment");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [invForm, setInvForm] = useState({
    artist_name: "", investment_amount: "", current_value: "",
    genre: "", notes: "", status: "active",
  });

  const [benchForm, setBenchForm] = useState({
    genre: "", metric_name: "followers", metric_value: "",
    percentile_25: "", percentile_50: "", percentile_75: "",
    percentile_90: "", percentile_99: "", sample_size: "1",
  });

  const handleInvestment = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post(API_ENDPOINTS.trainingAddInvestment(), {
        artist_name: invForm.artist_name,
        investment_amount: parseFloat(invForm.investment_amount),
        current_value: invForm.current_value ? parseFloat(invForm.current_value) : undefined,
        genre: invForm.genre || undefined,
        notes: invForm.notes || undefined,
        status: invForm.status,
      });
      setResult({ type: "success", ...res.data });
      setInvForm({ artist_name: "", investment_amount: "", current_value: "", genre: "", notes: "", status: "active" });
      onEntryDone();
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message });
    }
    setLoading(false);
  };

  const handleBenchmark = async () => {
    setLoading(true);
    setResult(null);
    try {
      const body: any = {
        genre: benchForm.genre,
        metric_name: benchForm.metric_name,
        metric_value: parseFloat(benchForm.metric_value),
        sample_size: parseInt(benchForm.sample_size) || 1,
      };
      if (benchForm.percentile_25) body.percentile_25 = parseFloat(benchForm.percentile_25);
      if (benchForm.percentile_50) body.percentile_50 = parseFloat(benchForm.percentile_50);
      if (benchForm.percentile_75) body.percentile_75 = parseFloat(benchForm.percentile_75);
      if (benchForm.percentile_90) body.percentile_90 = parseFloat(benchForm.percentile_90);
      if (benchForm.percentile_99) body.percentile_99 = parseFloat(benchForm.percentile_99);

      const res = await axios.post(API_ENDPOINTS.trainingAddBenchmark(), body);
      setResult({ type: "success", ...res.data });
      setBenchForm({ genre: "", metric_name: "followers", metric_value: "", percentile_25: "", percentile_50: "", percentile_75: "", percentile_90: "", percentile_99: "", sample_size: "1" });
      onEntryDone();
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message });
    }
    setLoading(false);
  };

  const inputClass = "bg-white/[0.03] border-white/10 text-white placeholder-gray-600";

  return (
    <div className="space-y-6">
      <div className="flex gap-3">
        <Button
          variant={entryType === "investment" ? "default" : "outline"}
          onClick={() => setEntryType("investment")}
          className={entryType === "investment" ? "bg-green-600" : "border-white/10 text-gray-400"}
        >
          <TrendingUp className="w-4 h-4 mr-2" /> Investment Outcome
        </Button>
        <Button
          variant={entryType === "benchmark" ? "default" : "outline"}
          onClick={() => setEntryType("benchmark")}
          className={entryType === "benchmark" ? "bg-blue-600" : "border-white/10 text-gray-400"}
        >
          <BarChart3 className="w-4 h-4 mr-2" /> Market Benchmark
        </Button>
      </div>

      {entryType === "investment" ? (
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader>
            <CardTitle className="text-white">Record Investment Outcome</CardTitle>
            <p className="text-sm text-gray-500">Real investment data helps train the ROI model for more accurate predictions.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Artist name" value={invForm.artist_name} onChange={(e) => setInvForm({ ...invForm, artist_name: e.target.value })} className={inputClass} />
              <Input placeholder="Genre" value={invForm.genre} onChange={(e) => setInvForm({ ...invForm, genre: e.target.value })} className={inputClass} />
              <Input placeholder="Investment amount ($)" type="number" value={invForm.investment_amount} onChange={(e) => setInvForm({ ...invForm, investment_amount: e.target.value })} className={inputClass} />
              <Input placeholder="Current value ($)" type="number" value={invForm.current_value} onChange={(e) => setInvForm({ ...invForm, current_value: e.target.value })} className={inputClass} />
            </div>
            <Input placeholder="Notes (optional)" value={invForm.notes} onChange={(e) => setInvForm({ ...invForm, notes: e.target.value })} className={inputClass} />
            <div className="flex gap-2">
              {["active", "exited", "loss"].map((s) => (
                <Button key={s} size="sm" variant={invForm.status === s ? "default" : "outline"}
                  onClick={() => setInvForm({ ...invForm, status: s })}
                  className={invForm.status === s ? "bg-blue-600" : "border-white/10 text-gray-400"}
                >
                  {s}
                </Button>
              ))}
            </div>
            <Button onClick={handleInvestment} disabled={loading || !invForm.artist_name || !invForm.investment_amount} className="bg-green-600 hover:bg-green-700">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Record Outcome
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader>
            <CardTitle className="text-white">Add Market Benchmark</CardTitle>
            <p className="text-sm text-gray-500">Manually set industry benchmarks per genre. These are used to score artists' market fit.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Genre (e.g. pop, hip hop)" value={benchForm.genre} onChange={(e) => setBenchForm({ ...benchForm, genre: e.target.value })} className={inputClass} />
              <select
                value={benchForm.metric_name}
                onChange={(e) => setBenchForm({ ...benchForm, metric_name: e.target.value })}
                className="bg-white/[0.03] border border-white/10 text-white rounded-md px-3 py-2 text-sm"
              >
                <option value="followers">Followers</option>
                <option value="popularity">Popularity</option>
                <option value="monthly_listeners">Monthly Listeners</option>
              </select>
              <Input placeholder="Mean value" type="number" value={benchForm.metric_value} onChange={(e) => setBenchForm({ ...benchForm, metric_value: e.target.value })} className={inputClass} />
              <Input placeholder="Sample size" type="number" value={benchForm.sample_size} onChange={(e) => setBenchForm({ ...benchForm, sample_size: e.target.value })} className={inputClass} />
            </div>
            <div className="grid grid-cols-5 gap-2">
              <Input placeholder="P25" type="number" value={benchForm.percentile_25} onChange={(e) => setBenchForm({ ...benchForm, percentile_25: e.target.value })} className={`${inputClass} text-xs`} />
              <Input placeholder="P50" type="number" value={benchForm.percentile_50} onChange={(e) => setBenchForm({ ...benchForm, percentile_50: e.target.value })} className={`${inputClass} text-xs`} />
              <Input placeholder="P75" type="number" value={benchForm.percentile_75} onChange={(e) => setBenchForm({ ...benchForm, percentile_75: e.target.value })} className={`${inputClass} text-xs`} />
              <Input placeholder="P90" type="number" value={benchForm.percentile_90} onChange={(e) => setBenchForm({ ...benchForm, percentile_90: e.target.value })} className={`${inputClass} text-xs`} />
              <Input placeholder="P99" type="number" value={benchForm.percentile_99} onChange={(e) => setBenchForm({ ...benchForm, percentile_99: e.target.value })} className={`${inputClass} text-xs`} />
            </div>
            <Button onClick={handleBenchmark} disabled={loading || !benchForm.genre || !benchForm.metric_value} className="bg-blue-600 hover:bg-blue-700">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Save Benchmark
            </Button>
          </CardContent>
        </Card>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={`border ${result.type === "error" ? "bg-red-500/10 border-red-500/20" : "bg-green-500/10 border-green-500/20"}`}>
            <CardContent className="p-4">
              <div className={`flex items-center gap-2 ${result.type === "error" ? "text-red-400" : "text-green-400"}`}>
                {result.type === "error" ? <XCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                {result.type === "error" ? result.message : `Saved successfully (ID: ${result.id})`}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

// ── Agent Tab ─────────────────────────────────────────────────────────

const AVAILABLE_GENRES = [
  "pop", "hip hop", "rap", "r&b", "rock", "indie", "alternative",
  "electronic", "edm", "country", "latin", "reggaeton", "afrobeats",
  "k-pop", "jazz", "metal", "punk", "folk", "classical", "blues",
  "soul", "funk", "dancehall", "drill", "trap", "lo-fi", "phonk",
  "hyperpop", "bedroom pop", "reggae", "grime", "synthwave", "ambient",
];

interface AgentStatus {
  running: boolean;
  last_run: string | null;
  last_result: any;
  runs_completed: number;
  queue?: { pending: number; approved: number; rejected: number };
  knowledge_db?: {
    total_artists: number;
    total_training: number;
    genres: number;
    collected_today: number;
  };
}

interface QueueItem {
  id: string;
  artist_name: string;
  spotify_id: string | null;
  followers: number | null;
  popularity: number | null;
  genre: string | null;
  genres: string[];
  career_stage: string | null;
  image_url: string | null;
  quality_score: number;
  discovery_source: string;
  discovered_at: string | null;
  status: string;
}

interface SchedulerStatus {
  scheduler_running: boolean;
  interval_hours: number;
  max_artists_per_run: number;
  auto_start: boolean;
}

const AgentTab = ({ onAgentDone }: { onAgentDone: () => void }) => {
  const [status, setStatus] = useState<AgentStatus | null>(null);
  const [schedulerStatus, setSchedulerStatus] = useState<SchedulerStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [maxArtists, setMaxArtists] = useState(1000);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([
    "pop", "hip hop", "r&b", "rock", "indie", "electronic",
  ]);

  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [queueTotal, setQueueTotal] = useState(0);
  const [queueLoading, setQueueLoading] = useState(false);
  const [queueFilter, setQueueFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [queueSort, setQueueSort] = useState("quality");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [approving, setApproving] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const [agentRes, schedRes] = await Promise.all([
        axios.get(API_ENDPOINTS.agentStatus()),
        axios.get(API_ENDPOINTS.schedulerStatus()),
      ]);
      setStatus(agentRes.data);
      setSchedulerStatus(schedRes.data);
    } catch {}
  }, []);

  const loadQueue = useCallback(async () => {
    setQueueLoading(true);
    try {
      const res = await axios.get(API_ENDPOINTS.agentQueue(), {
        params: { status: queueFilter, limit: 100, sort_by: queueSort },
      });
      setQueueItems(res.data.items || []);
      setQueueTotal(res.data.total || 0);
    } catch {}
    setQueueLoading(false);
  }, [queueFilter, queueSort]);

  useEffect(() => { loadStatus(); loadQueue(); }, [loadStatus, loadQueue]);

  const prevRunning = React.useRef(false);
  useEffect(() => {
    if (!status?.running) {
      if (prevRunning.current) {
        loadQueue();
      }
      prevRunning.current = false;
      return;
    }
    prevRunning.current = true;
    const interval = setInterval(loadStatus, 5000);
    return () => clearInterval(interval);
  }, [status?.running, loadStatus, loadQueue]);

  const handleFullRun = async () => {
    setLaunching("full");
    setResult(null);
    try {
      const res = await axios.post(
        `${API_ENDPOINTS.agentRun()}?max_artists=${maxArtists}`
      );
      setResult({ type: "launched", ...res.data });
      setTimeout(() => { loadStatus(); loadQueue(); }, 1000);
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message });
    }
    setLaunching(null);
  };

  const handleQuickRun = async () => {
    setLaunching("quick");
    setResult(null);
    try {
      const res = await axios.post(API_ENDPOINTS.agentQuick(), selectedGenres, {
        params: { max_per_genre: 30 },
      });
      setResult({ type: "quick", ...res.data });
      loadStatus();
      loadQueue();
      onAgentDone();
    } catch (e: any) {
      setResult({ type: "error", message: e.response?.data?.detail || e.message });
    }
    setLaunching(null);
  };

  const toggleScheduler = async () => {
    try {
      if (schedulerStatus?.scheduler_running) {
        await axios.post(API_ENDPOINTS.schedulerStop());
      } else {
        await axios.post(API_ENDPOINTS.schedulerStart());
      }
      loadStatus();
    } catch {}
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleApproveSelected = async () => {
    if (selectedIds.size === 0) return;
    setApproving(true);
    try {
      await axios.post(API_ENDPOINTS.agentQueueApprove(), [...selectedIds]);
      setSelectedIds(new Set());
      loadQueue();
      loadStatus();
      onAgentDone();
    } catch {}
    setApproving(false);
  };

  const handleRejectSelected = async () => {
    if (selectedIds.size === 0) return;
    try {
      await axios.post(API_ENDPOINTS.agentQueueReject(), [...selectedIds]);
      setSelectedIds(new Set());
      loadQueue();
      loadStatus();
    } catch {}
  };

  const handleApproveAll = async () => {
    setApproving(true);
    try {
      await axios.post(API_ENDPOINTS.agentQueueApproveAll());
      setSelectedIds(new Set());
      loadQueue();
      loadStatus();
      onAgentDone();
    } catch {}
    setApproving(false);
  };

  const handleApproveOne = async (id: string) => {
    try {
      await axios.post(API_ENDPOINTS.agentQueueApprove(), [id]);
      loadQueue();
      loadStatus();
      onAgentDone();
    } catch {}
  };

  const handleRejectOne = async (id: string) => {
    try {
      await axios.post(API_ENDPOINTS.agentQueueReject(), [id]);
      loadQueue();
      loadStatus();
    } catch {}
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === queueItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(queueItems.map((i) => i.id)));
    }
  };

  const isRunning = status?.running;
  const pendingCount = status?.queue?.pending || 0;

  return (
    <div className="space-y-6">
      {/* Pending Review Banner */}
      {pendingCount > 0 && queueFilter === "pending" && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/20">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-amber-500/20">
                  <Eye className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <span className="text-white font-bold">{pendingCount} artists</span>
                  <span className="text-gray-400 ml-1">waiting for your review</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleApproveAll} disabled={approving}
                  className="bg-green-600 hover:bg-green-700 text-white">
                  {approving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1" />}
                  Approve All
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Agent Status */}
      <Card className="bg-white/[0.03] border-white/5 overflow-hidden">
        <div className={`h-1 ${isRunning ? "bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 animate-pulse" : "bg-white/5"}`} />
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isRunning ? "bg-blue-500/20" : "bg-white/[0.05]"}`}>
              <Bot className={`w-6 h-6 ${isRunning ? "text-blue-400 animate-pulse" : "text-gray-400"}`} />
            </div>
            <div>
              <span>Discovery Agent</span>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={isRunning
                  ? "bg-blue-500/20 text-blue-400 animate-pulse"
                  : "bg-white/[0.05] text-gray-400"
                }>
                  {isRunning ? "Running" : "Idle"}
                </Badge>
                {status?.runs_completed != null && status.runs_completed > 0 && (
                  <span className="text-xs text-gray-500">{status.runs_completed} runs completed</span>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => { loadStatus(); loadQueue(); }} className="ml-auto border-white/10 text-gray-400">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
            {[
              ...(status?.knowledge_db ? [
                { label: "Artists in DB", value: status.knowledge_db.total_artists, icon: Users, color: "text-blue-400" },
                { label: "Training Points", value: status.knowledge_db.total_training, icon: Brain, color: "text-purple-400" },
                { label: "Genres", value: status.knowledge_db.genres, icon: Globe, color: "text-green-400" },
              ] : []),
              { label: "Pending Review", value: pendingCount, icon: Eye, color: pendingCount > 0 ? "text-amber-400" : "text-gray-400" },
              { label: "Approved", value: status?.queue?.approved || 0, icon: CheckCircle2, color: "text-green-400" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.02]">
                <s.icon className={`w-5 h-5 ${s.color}`} />
                <div>
                  <div className="text-lg font-black text-white">{fmtNum(s.value)}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          {status?.last_run && (
            <div className="text-xs text-gray-500">
              Last run: {new Date(status.last_run).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Queue */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-amber-400" /> Review Queue
            </CardTitle>
            <div className="flex items-center gap-2">
              {(["pending", "approved", "rejected"] as const).map((f) => (
                <Button key={f} size="sm" variant={queueFilter === f ? "default" : "outline"}
                  onClick={() => { setQueueFilter(f); setSelectedIds(new Set()); }}
                  className={queueFilter === f
                    ? f === "pending" ? "bg-amber-600" : f === "approved" ? "bg-green-600" : "bg-red-600"
                    : "border-white/10 text-gray-400"
                  }
                >
                  <span className="capitalize">{f}</span>
                  {f === "pending" && pendingCount > 0 && (
                    <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded-full text-xs">{pendingCount}</span>
                  )}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-gray-500">Sort by:</span>
            {[
              { key: "quality", label: "Quality" },
              { key: "followers", label: "Followers" },
              { key: "popularity", label: "Popularity" },
              { key: "recent", label: "Recent" },
            ].map((s) => (
              <button key={s.key} onClick={() => setQueueSort(s.key)}
                className={`text-xs px-2 py-1 rounded ${queueSort === s.key ? "bg-white/10 text-white" : "text-gray-500 hover:text-gray-300"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {queueFilter === "pending" && queueItems.length > 0 && (
            <div className="flex items-center justify-between mb-4 p-3 rounded-lg bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <button onClick={toggleSelectAll}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    selectedIds.size === queueItems.length
                      ? "bg-blue-500 border-blue-500"
                      : "border-white/20 hover:border-white/40"
                  }`}
                >
                  {selectedIds.size === queueItems.length && <CheckCircle2 className="w-3 h-3 text-white" />}
                </button>
                <span className="text-sm text-gray-400">
                  {selectedIds.size > 0 ? `${selectedIds.size} selected` : `Select all (${queueItems.length})`}
                </span>
              </div>
              {selectedIds.size > 0 && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleApproveSelected} disabled={approving}
                    className="bg-green-600 hover:bg-green-700 h-8">
                    {approving ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <CheckCircle2 className="w-3 h-3 mr-1" />}
                    Approve ({selectedIds.size})
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleRejectSelected}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10 h-8">
                    <XCircle className="w-3 h-3 mr-1" /> Reject ({selectedIds.size})
                  </Button>
                </div>
              )}
            </div>
          )}

          {queueLoading ? (
            <div className="text-center py-8"><Loader2 className="w-8 h-8 mx-auto animate-spin text-blue-400" /></div>
          ) : queueItems.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              {queueFilter === "pending"
                ? "No pending discoveries — run the agent to find new artists"
                : `No ${queueFilter} items`}
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {queueItems.map((item) => (
                <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    selectedIds.has(item.id)
                      ? "bg-blue-500/10 border-blue-500/20"
                      : "bg-white/[0.02] border-white/5 hover:border-white/10"
                  }`}
                >
                  {queueFilter === "pending" && (
                    <button onClick={() => toggleSelect(item.id)}
                      className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                        selectedIds.has(item.id)
                          ? "bg-blue-500 border-blue-500"
                          : "border-white/20 hover:border-white/40"
                      }`}
                    >
                      {selectedIds.has(item.id) && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </button>
                  )}

                  {item.image_url ? (
                    <img src={item.image_url} alt="" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center flex-shrink-0">
                      <Music className="w-5 h-5 text-gray-600" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white truncate">{item.artist_name}</span>
                      <Badge className="text-[10px] bg-white/[0.05] text-gray-400 capitalize">{item.career_stage}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {item.genre && (
                        <span className="text-xs text-gray-500">{item.genre}</span>
                      )}
                      <span className="text-xs text-gray-600">·</span>
                      <span className="text-xs text-gray-500">
                        {item.followers ? fmtNum(item.followers) + " followers" : "—"}
                      </span>
                      <span className="text-xs text-gray-600">·</span>
                      <span className="text-xs text-gray-500">Pop: {item.popularity ?? "—"}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className={`text-xs ${
                      item.quality_score >= 0.8 ? "border-green-500/30 text-green-400" :
                      item.quality_score >= 0.5 ? "border-yellow-500/30 text-yellow-400" :
                      "border-red-500/30 text-red-400"
                    }`}>
                      {(item.quality_score * 100).toFixed(0)}%
                    </Badge>

                    {queueFilter === "pending" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleApproveOne(item.id)}
                          className="h-7 w-7 p-0 border-green-500/20 text-green-400 hover:bg-green-500/10">
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleRejectOne(item.id)}
                          className="h-7 w-7 p-0 border-red-500/20 text-red-400 hover:bg-red-500/10">
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {queueFilter === "approved" && (
                      <Badge className="bg-green-500/20 text-green-400 text-xs">Approved</Badge>
                    )}
                    {queueFilter === "rejected" && (
                      <Badge className="bg-red-500/20 text-red-400 text-xs">Rejected</Badge>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {queueTotal > queueItems.length && (
            <div className="text-center mt-3 text-xs text-gray-500">
              Showing {queueItems.length} of {queueTotal}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Full Discovery */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-400" /> Full Discovery Run
          </CardTitle>
          <p className="text-sm text-gray-500">
            Crawls Spotify using 6 strategies: genre sweep (50+ genres), related artist graph,
            new releases, editorial playlists, emerging artist search, and mood/vibe search.
            Runs in the background — you can check status above.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 mb-2 block">
              Max artists to discover: <span className="text-white font-bold">{maxArtists.toLocaleString()}</span>
            </label>
            <Slider
              value={[maxArtists]}
              onValueChange={(v) => setMaxArtists(v[0])}
              min={100}
              max={5000}
              step={100}
              className="w-full max-w-md"
            />
            <div className="flex justify-between text-xs text-gray-600 max-w-md mt-1">
              <span>100</span>
              <span>1,000</span>
              <span>2,500</span>
              <span>5,000</span>
            </div>
          </div>
          <Button
            onClick={handleFullRun}
            disabled={isRunning || launching === "full"}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {isRunning ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Agent Running...</>
            ) : launching === "full" ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Launching...</>
            ) : (
              <><Play className="w-4 h-4 mr-2" /> Launch Full Discovery</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Quick Discovery */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-green-400" /> Quick Genre Discovery
          </CardTitle>
          <p className="text-sm text-gray-500">
            Targeted discovery for specific genres. Faster than a full run — great for filling gaps
            in your knowledge DB.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => toggleGenre(genre)}
                className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                  selectedGenres.includes(genre)
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-white/[0.03] text-gray-500 border border-white/5 hover:border-white/10"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>{selectedGenres.length} genres selected</span>
            <button onClick={() => setSelectedGenres(AVAILABLE_GENRES.slice())} className="text-blue-400 hover:text-blue-300 ml-2">
              Select All
            </button>
            <button onClick={() => setSelectedGenres([])} className="text-gray-500 hover:text-gray-400">
              Clear
            </button>
          </div>
          <Button
            onClick={handleQuickRun}
            disabled={launching === "quick" || selectedGenres.length === 0}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50"
          >
            {launching === "quick" ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Discovering...</>
            ) : (
              <><Zap className="w-4 h-4 mr-2" /> Quick Discovery ({selectedGenres.length} genres)</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Auto Scheduler */}
      <Card className="bg-white/[0.03] border-white/5">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-400" /> Auto Scheduler
          </CardTitle>
          <p className="text-sm text-gray-500">
            Automatically runs the full discovery agent on a timer. Set <code className="text-orange-400">DISCOVERY_INTERVAL_HOURS</code> and <code className="text-orange-400">DISCOVERY_MAX_ARTISTS</code> in your .env to configure.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${schedulerStatus?.scheduler_running ? "bg-green-400 animate-pulse" : "bg-gray-600"}`} />
              <div>
                <span className="text-sm font-medium text-white">
                  {schedulerStatus?.scheduler_running ? "Scheduler Active" : "Scheduler Inactive"}
                </span>
                {schedulerStatus && (
                  <div className="text-xs text-gray-500 mt-0.5">
                    Every {schedulerStatus.interval_hours}h · {schedulerStatus.max_artists_per_run.toLocaleString()} artists/run
                  </div>
                )}
              </div>
            </div>
            <Button
              onClick={toggleScheduler}
              variant="outline"
              size="sm"
              className={schedulerStatus?.scheduler_running
                ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                : "border-green-500/30 text-green-400 hover:bg-green-500/10"
              }
            >
              {schedulerStatus?.scheduler_running ? (
                <><Square className="w-4 h-4 mr-1" /> Stop</>
              ) : (
                <><Play className="w-4 h-4 mr-1" /> Start</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Last Run Results */}
      {(result || status?.last_result) && (
        <Card className="bg-white/[0.03] border-white/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" /> Run Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result?.type === "error" ? (
              <div className="flex items-center gap-2 text-red-400">
                <XCircle className="w-5 h-5" /> {result.message}
              </div>
            ) : result?.type === "launched" ? (
              <div className="flex items-center gap-2 text-blue-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Agent launched — discovering up to {maxArtists.toLocaleString()} artists. Check status above for progress.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {(result?.type === "quick") && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                      <div className="text-xl font-black text-white">{result.genres_searched || 0}</div>
                      <div className="text-xs text-gray-500">Genres Searched</div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                      <div className="text-xl font-black text-white">{result.artists_found || 0}</div>
                      <div className="text-xs text-gray-500">Artists Found</div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                      <div className="text-xl font-black text-amber-400">{result.new_artists_queued || result.new_artists_stored || 0}</div>
                      <div className="text-xs text-gray-500">Queued for Review</div>
                    </div>
                  </div>
                )}
                {(() => {
                  const lr = status?.last_result;
                  if (!lr || lr.status !== "completed") return null;
                  const s = lr.strategies || {};
                  return (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                          <div className="text-xl font-black text-white">{lr.total_discovered || 0}</div>
                          <div className="text-xs text-gray-500">Total Discovered</div>
                        </div>
                        <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                          <div className="text-xl font-black text-amber-400">{s.stored || 0}</div>
                          <div className="text-xs text-gray-500">Queued for Review</div>
                        </div>
                        <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                          <div className="text-xl font-black text-yellow-400">{s.already_known || 0}</div>
                          <div className="text-xs text-gray-500">Already Known</div>
                        </div>
                        <div className="p-3 rounded-lg bg-white/[0.02] text-center">
                          <div className="text-xl font-black text-red-400">{s.failed_validation || 0}</div>
                          <div className="text-xs text-gray-500">Failed Validation</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">
                        <span className="font-medium text-white mr-2">Strategy breakdown:</span>
                        Genre sweep: {s.genre_sweep || 0} ·
                        Related crawl: {s.related_crawl || 0} ·
                        New releases: {s.new_releases || 0} ·
                        Playlists: {s.playlist_mining || 0} ·
                        Emerging: {s.emerging_search || 0} ·
                        Mood: {s.mood_search || 0}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────

const TrainingPortal = () => {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.trainingDashboard());
      setDashboard(res.data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Database className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-black text-white">Training Portal</h1>
            <Badge className="bg-purple-500/20 text-purple-400 ml-2">Developer</Badge>
          </div>
          <p className="text-gray-400 max-w-2xl">
            Manage the MusiStash AI knowledge database. Every user search automatically adds training data.
            Import more artists, record investment outcomes, and fine-tune market benchmarks to make the AI smarter.
          </p>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-white/[0.03] border border-white/5 p-1">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Activity className="w-4 h-4 mr-2" /> Dashboard
            </TabsTrigger>
            <TabsTrigger value="import" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              <Upload className="w-4 h-4 mr-2" /> Import Data
            </TabsTrigger>
            <TabsTrigger value="browse" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              <Eye className="w-4 h-4 mr-2" /> Browse DB
            </TabsTrigger>
            <TabsTrigger value="agent" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white">
              <Bot className="w-4 h-4 mr-2" /> Discovery Agent
            </TabsTrigger>
            <TabsTrigger value="manual" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white">
              <Plus className="w-4 h-4 mr-2" /> Manual Entry
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            {loading ? (
              <div className="text-center py-16"><Loader2 className="w-10 h-10 mx-auto animate-spin text-blue-400" /></div>
            ) : (
              <DashboardTab data={dashboard} onRefresh={loadDashboard} />
            )}
          </TabsContent>

          <TabsContent value="import">
            <ImportTab onImportDone={loadDashboard} />
          </TabsContent>

          <TabsContent value="browse">
            <BrowseTab />
          </TabsContent>

          <TabsContent value="agent">
            <AgentTab onAgentDone={loadDashboard} />
          </TabsContent>

          <TabsContent value="manual">
            <ManualEntryTab onEntryDone={loadDashboard} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TrainingPortal;

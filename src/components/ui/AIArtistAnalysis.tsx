import React, { useState } from 'react';
import { 
  Search, 
  Sparkles, 
  Zap, 
  Users, 
  TrendingUp, 
  Music, 
  Globe,
  Award,
  Play,
  Disc3,
  BarChart3,
  Target,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Headphones,
  Mic2,
  Calendar,
  MapPin,
  Twitter,
  Instagram,
  Youtube,
  Clock,
  Flame,
  Star
} from 'lucide-react';
import { Input } from './input';
import { Button } from './button';
import { API_ENDPOINTS } from '@/config/api';
import { motion, AnimatePresence } from 'framer-motion';

interface ArtistAnalysis {
  artist: {
    name: string;
    avatar?: string;
    genres: string[];
    followers: number;
    popularity?: number;
    market_stats: {
      net_worth_millions: number;
      instagram_followers: number;
      youtube_subscribers: number;
      monthly_streams_millions: number;
    };
  };
  similar_artist?: {
    name: string;
    avatar?: string;
    genres: string[];
    followers: number;
    popularity?: number;
    market_stats: {
      net_worth_millions: number;
      instagram_followers: number;
      youtube_subscribers: number;
      monthly_streams_millions: number;
    };
  } | null;
  resonance_score: number;
  genre_compatibility: number;
  resonance_explanation: string;
  resonance_details?: {
    score: number;
    confidence: string;
    calculation_method: string;
    reasoning: string;
    musical_similarities: string[];
    commercial_potential: string;
    target_artist: string;
    benchmark_artist: string;
  };
  analysis?: {
    overall_similarity: number;
    genre_similarity: number;
    popularity_similarity: number;
    audience_similarity: number;
    chart_similarity: number;
    streaming_similarity: number;
    insights: string[];
    data_sources: string[];
  };
  // Extended data from new APIs
  extended_data?: {
    deezer?: {
      fans: number;
      top_tracks: { title: string; rank: number }[];
      albums: { title: string; release_date: string }[];
      related_artists: { name: string; fans: number }[];
    };
    audiodb?: {
      biography: string;
      genre: string;
      style: string;
      mood: string;
      country: string;
      formed_year: number;
      career_length: number;
    };
    lastfm?: {
      listeners: number;
      playcount: number;
      similar_artists: { name: string; match: number }[];
      tags: string[];
    };
  };
}

const formatNumber = (num: number): string => {
  if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

// Circular Progress Component
const CircularProgress = ({ 
  value, 
  size = 120, 
  strokeWidth = 8, 
  color = 'blue' 
}: { 
  value: number; 
  size?: number; 
  strokeWidth?: number;
  color?: 'blue' | 'purple' | 'green' | 'orange';
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;
  
  const colors = {
    blue: { stroke: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)', text: 'text-blue-400' },
    purple: { stroke: '#A855F7', bg: 'rgba(168, 85, 247, 0.1)', text: 'text-purple-400' },
    green: { stroke: '#22C55E', bg: 'rgba(34, 197, 94, 0.1)', text: 'text-green-400' },
    orange: { stroke: '#F97316', bg: 'rgba(249, 115, 22, 0.1)', text: 'text-orange-400' },
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors[color].bg}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors[color].stroke}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-2xl font-bold ${colors[color].text}`}>
          {Math.round(value)}%
        </span>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ 
  icon, 
  label, 
  value, 
  subValue,
  color = 'blue' 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string | number;
  subValue?: string;
  color?: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white/5 rounded-2xl p-4 border border-white/5 hover:border-white/10 transition-all"
  >
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl bg-${color}-500/20 flex items-center justify-center`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-lg font-bold text-white truncate">{value}</p>
        {subValue && <p className="text-xs text-gray-400">{subValue}</p>}
      </div>
    </div>
  </motion.div>
);

// Artist Card Component  
const ArtistCard = ({ 
  artist, 
  label, 
  color = 'blue',
  isMain = false
}: { 
  artist: ArtistAnalysis['artist']; 
  label: string;
  color?: 'blue' | 'purple';
  isMain?: boolean;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className={`relative overflow-hidden rounded-3xl ${
      isMain 
        ? 'bg-gradient-to-br from-blue-500/20 via-transparent to-purple-500/20 border-2 border-blue-500/30' 
        : 'bg-white/5 border border-white/10'
    } p-6`}
  >
    {isMain && (
      <div className="absolute top-3 right-3">
        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-medium rounded-full border border-blue-500/30">
          Analyzing
        </span>
      </div>
    )}
    
    <div className="flex items-start gap-4">
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {artist.avatar ? (
          <img 
            src={artist.avatar} 
            alt={artist.name}
            className={`w-20 h-20 rounded-2xl object-cover ring-2 ${
              color === 'blue' ? 'ring-blue-500/50' : 'ring-purple-500/50'
            }`}
          />
        ) : (
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${
            color === 'blue' 
              ? 'from-blue-500 to-cyan-500' 
              : 'from-purple-500 to-pink-500'
          } flex items-center justify-center`}>
            <Mic2 className="w-8 h-8 text-white" />
          </div>
        )}
        {artist.popularity && artist.popularity > 70 && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
            <Star className="w-3 h-3 text-black fill-current" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-medium ${
          color === 'blue' ? 'text-blue-400' : 'text-purple-400'
        } uppercase tracking-wider mb-1`}>{label}</p>
        <h3 className="text-xl font-bold text-white truncate">{artist.name}</h3>
        
        <div className="flex items-center gap-3 mt-2 text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {formatNumber(artist.followers)}
          </span>
          {artist.popularity && (
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              {artist.popularity}
            </span>
          )}
        </div>
        
        {/* Genres */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {artist.genres.slice(0, 4).map((genre, i) => (
            <span 
              key={i} 
              className={`text-xs px-2.5 py-1 rounded-full ${
                color === 'blue' 
                  ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' 
                  : 'bg-purple-500/10 text-purple-300 border border-purple-500/20'
              }`}
            >
              {genre}
            </span>
          ))}
        </div>
      </div>
    </div>

    {/* Quick Stats */}
    <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/5">
      {artist.market_stats?.monthly_streams_millions > 0 && (
        <div className="text-center">
          <p className="text-lg font-bold text-white">
            {formatNumber(artist.market_stats.monthly_streams_millions * 1000000)}
          </p>
          <p className="text-xs text-gray-500">Monthly Streams</p>
        </div>
      )}
      {artist.market_stats?.youtube_subscribers > 0 && (
        <div className="text-center">
          <p className="text-lg font-bold text-white">
            {formatNumber(artist.market_stats.youtube_subscribers)}
          </p>
          <p className="text-xs text-gray-500">YouTube Subs</p>
        </div>
      )}
    </div>
  </motion.div>
);

// Score Breakdown Component
const ScoreBreakdown = ({ analysis, resonanceScore, genreCompatibility }: { 
  analysis?: ArtistAnalysis['analysis'];
  resonanceScore: number;
  genreCompatibility: number;
}) => {
  const [expanded, setExpanded] = useState(false);
  
  const metrics = [
    { label: 'Resonance Score', value: resonanceScore, color: 'blue' as const },
    { label: 'Genre Match', value: genreCompatibility * 100, color: 'purple' as const },
    { label: 'Popularity Alignment', value: (analysis?.popularity_similarity || 0.5) * 100, color: 'green' as const },
    { label: 'Audience Overlap', value: (analysis?.audience_similarity || 0.4) * 100, color: 'orange' as const },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white/5 rounded-3xl border border-white/10 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              Compatibility Analysis
            </h3>
            <p className="text-sm text-gray-500 mt-1">Multi-dimensional comparison metrics</p>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Main Scores */}
      <div className="p-6">
        <div className="flex items-center justify-center gap-8 flex-wrap">
          {metrics.slice(0, 2).map((metric, i) => (
            <div key={i} className="text-center">
              <CircularProgress value={metric.value} color={metric.color} />
              <p className="text-sm text-gray-400 mt-3">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5"
          >
            <div className="p-6 space-y-4">
              {/* Additional Metrics */}
              <div className="grid grid-cols-2 gap-4">
                {metrics.slice(2).map((metric, i) => (
                  <div key={i} className="bg-white/5 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">{metric.label}</span>
                      <span className={`text-lg font-bold text-${metric.color}-400`}>
                        {Math.round(metric.value)}%
                      </span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full bg-${metric.color}-500 rounded-full`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Insights */}
              {analysis?.insights && analysis.insights.length > 0 && (
                <div className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl p-4 border border-blue-500/10">
                  <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    AI Insights
                  </h4>
                  <ul className="space-y-2">
                    {analysis.insights.map((insight, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                        <ArrowRight className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Data Sources */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <span className="text-xs text-gray-500">Powered by:</span>
                {['Spotify', 'Last.fm', 'Deezer', 'AI'].map((source, i) => (
                  <span 
                    key={i}
                    className="text-xs px-2 py-1 bg-white/5 text-gray-400 rounded-md"
                  >
                    {source}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Commercial Potential Banner
const CommercialPotentialBanner = ({ score, potential }: { score: number; potential: string }) => {
  const getGradient = () => {
    if (score >= 80) return 'from-green-500/20 via-emerald-500/10 to-green-500/20';
    if (score >= 60) return 'from-blue-500/20 via-cyan-500/10 to-blue-500/20';
    if (score >= 40) return 'from-yellow-500/20 via-orange-500/10 to-yellow-500/20';
    return 'from-red-500/20 via-orange-500/10 to-red-500/20';
  };

  const getColor = () => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-blue-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getIcon = () => {
    if (score >= 80) return <TrendingUp className="w-6 h-6" />;
    if (score >= 60) return <Target className="w-6 h-6" />;
    if (score >= 40) return <BarChart3 className="w-6 h-6" />;
    return <TrendingUp className="w-6 h-6 rotate-180" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-r ${getGradient()} rounded-3xl p-6 border border-white/10`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center ${getColor()}`}>
            {getIcon()}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Commercial Potential</h3>
            <p className={`text-2xl font-bold ${getColor()}`}>
              {potential || (score >= 80 ? 'Exceptional' : score >= 60 ? 'Strong' : score >= 40 ? 'Moderate' : 'Developing')}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-4xl font-bold text-white">{Math.round(score)}</p>
          <p className="text-sm text-gray-400">out of 100</p>
        </div>
      </div>
    </motion.div>
  );
};

// Main Analysis Results Component
const AnalysisResults = ({ data }: { data: ArtistAnalysis }) => {
  if (!data?.resonance_score) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Commercial Potential Banner */}
      <CommercialPotentialBanner 
        score={data.resonance_score} 
        potential={data.resonance_details?.commercial_potential || ''} 
      />

      {/* Artist Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ArtistCard 
          artist={data.artist} 
          label="Target Artist" 
          color="blue" 
          isMain={true}
        />
        {data.similar_artist ? (
          <ArtistCard 
            artist={data.similar_artist} 
            label="Most Similar Artist" 
            color="purple"
          />
        ) : (
          <div className="bg-white/5 rounded-3xl border border-white/10 border-dashed p-6 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6 text-gray-500" />
              </div>
              <p className="text-gray-400 text-sm">No similar artist found</p>
              <p className="text-gray-500 text-xs mt-1">Try a more established artist</p>
            </div>
          </div>
        )}
      </div>

      {/* Score Breakdown */}
      <ScoreBreakdown 
        analysis={data.analysis}
        resonanceScore={data.resonance_score}
        genreCompatibility={data.genre_compatibility}
      />

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {data.artist.followers > 0 && (
          <StatCard
            icon={<Users className="w-5 h-5 text-blue-400" />}
            label="Followers"
            value={formatNumber(data.artist.followers)}
            color="blue"
          />
        )}
        {data.artist.market_stats?.monthly_streams_millions > 0 && (
          <StatCard
            icon={<Headphones className="w-5 h-5 text-green-400" />}
            label="Monthly Streams"
            value={formatNumber(data.artist.market_stats.monthly_streams_millions * 1000000)}
            color="green"
          />
        )}
        {data.artist.market_stats?.youtube_subscribers > 0 && (
          <StatCard
            icon={<Youtube className="w-5 h-5 text-red-400" />}
            label="YouTube"
            value={formatNumber(data.artist.market_stats.youtube_subscribers)}
            color="red"
          />
        )}
        {data.artist.market_stats?.instagram_followers > 0 && (
          <StatCard
            icon={<Instagram className="w-5 h-5 text-pink-400" />}
            label="Instagram"
            value={formatNumber(data.artist.market_stats.instagram_followers)}
            color="pink"
          />
        )}
      </div>

      {/* Analysis Summary */}
      {data.resonance_explanation && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-gradient-to-br from-white/5 to-white/[0.02] rounded-3xl p-6 border border-white/10"
        >
          <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            Analysis Summary
          </h3>
          <p className="text-gray-400 leading-relaxed">
            {data.resonance_explanation}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

// Loading State Component
const LoadingState = ({ stage }: { stage: string }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="flex flex-col items-center justify-center py-16"
  >
    <div className="relative">
      <div className="w-20 h-20 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-blue-400 animate-pulse" />
      </div>
    </div>
    <p className="text-gray-400 mt-6 text-center">
      {stage || 'Analyzing artist data...'}
    </p>
    <div className="flex items-center gap-2 mt-4">
      {['Spotify', 'Last.fm', 'Deezer', 'AI'].map((source, i) => (
        <motion.span
          key={source}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
          className="text-xs px-2 py-1 bg-white/5 text-gray-500 rounded-md"
        >
          {source}
        </motion.span>
      ))}
    </div>
  </motion.div>
);

// Main Component
const AIArtistAnalysis = () => {
  const [primaryArtist, setPrimaryArtist] = useState('');
  const [compareArtist, setCompareArtist] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<ArtistAnalysis | null>(null);
  const [loadingStage, setLoadingStage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryArtist.trim()) return;

    setIsLoading(true);
    setError('');
    setData(null);

    try {
      setLoadingStage('🎵 Fetching artist profiles...');
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000);
      
      const apiUrl = API_ENDPOINTS.analyzeArtist(primaryArtist);
      
      setTimeout(() => setLoadingStage('🔍 Analyzing music patterns...'), 2000);
      setTimeout(() => setLoadingStage('📊 Computing compatibility scores...'), 4000);
      setTimeout(() => setLoadingStage('🤖 Generating AI insights...'), 6000);
      
      const response = await fetch(apiUrl, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (!result.resonance_score) {
        throw new Error('Invalid response from analysis API');
      }
      
      setData(result);
      
    } catch (err) {
      let errorMessage = 'An error occurred during analysis';
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = 'Request timed out. Please try again.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setLoadingStage('');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">AI Artist Analysis</h2>
            <p className="text-gray-500 text-sm">
              Discover commercial potential with multi-source AI analysis
            </p>
          </div>
        </div>
      </div>

      {/* Search Form */}
      <motion.form 
        onSubmit={handleSubmit}
        className="bg-white/5 rounded-3xl p-6 border border-white/10 mb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Artist to Analyze
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                type="text"
                value={primaryArtist}
                onChange={(e) => setPrimaryArtist(e.target.value)}
                placeholder="e.g., Drake, Taylor Swift"
                className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl text-white placeholder:text-gray-600 focus:border-blue-500/50 focus:ring-blue-500/20"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Compare With (Optional)
            </label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                type="text"
                value={compareArtist}
                onChange={(e) => setCompareArtist(e.target.value)}
                placeholder="e.g., Kanye West, Ed Sheeran"
                className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl text-white placeholder:text-gray-600 focus:border-purple-500/50 focus:ring-purple-500/20"
              />
            </div>
          </div>
        </div>
        
        <Button 
          type="submit" 
          disabled={isLoading || !primaryArtist.trim()}
          className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-2xl text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 animate-spin" />
              Analyzing...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Analyze Artist
            </span>
          )}
        </Button>
        
        <p className="text-center text-xs text-gray-600 mt-3">
          Powered by Spotify, Last.fm, Deezer & AI
        </p>
      </motion.form>

      {/* Results Area */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6"
          >
            <p className="text-red-400 text-sm">{error}</p>
          </motion.div>
        )}

        {isLoading && (
          <LoadingState key="loading" stage={loadingStage} />
        )}

        {data && !isLoading && (
          <AnalysisResults key="results" data={data} />
        )}
      </AnimatePresence>
    </div>
  );
};

// Import for Brain icon
import { Brain } from 'lucide-react';

export default AIArtistAnalysis;

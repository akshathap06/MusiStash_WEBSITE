import React, { useState, useEffect } from 'react';
import { Search, Sparkles, Zap, Users, DollarSign, Music } from 'lucide-react';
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
  resonance_details: {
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
}

const ResultsDisplay = ({ data }: { data: ArtistAnalysis }) => {
  if (!data?.resonance_score) return null;

  const enhancedResonanceScore = data.resonance_score || 0;
  const genreCompatibilityScore = data.genre_compatibility || 0;

  const formatLargeNumber = (num: number) => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1) + 'B';
    } else if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Artist Comparison */}
      <div className="flex items-center justify-center gap-6">
        {/* Target Artist */}
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex-1 max-w-xs">
          <div className="flex items-center gap-3 mb-3">
            {data.artist.avatar ? (
              <img 
                src={data.artist.avatar} 
                alt={data.artist.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-green-400"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center">
                <span className="text-sm font-bold text-white">T</span>
              </div>
            )}
            <div>
              <h4 className="text-sm font-semibold text-green-400">{data.artist.name}</h4>
              <div className="text-xs text-gray-400">{formatLargeNumber(data.artist.followers)} followers</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {data.artist.genres.slice(0, 3).map((genre, i) => (
              <span key={i} className="text-xs bg-green-400/20 text-green-300 px-2 py-1 rounded">
                {genre}
              </span>
            ))}
          </div>
        </div>
        
        {/* VS Separator */}
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            VS
          </div>
          <div className="text-xs text-gray-400 mt-2">Comparison</div>
        </div>
        
        {/* Similar Artist */}
        {data.similar_artist ? (
          <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex-1 max-w-xs">
            <div className="flex items-center gap-3 mb-3">
              {data.similar_artist.avatar ? (
                <img 
                  src={data.similar_artist.avatar} 
                  alt={data.similar_artist.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-purple-400"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-400 to-pink-500 flex items-center justify-center">
                  <span className="text-sm font-bold text-white">B</span>
                </div>
              )}
              <div>
                <h4 className="text-sm font-semibold text-purple-400">{data.similar_artist.name}</h4>
                <div className="text-xs text-gray-400">{formatLargeNumber(data.similar_artist.followers)} followers</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {data.similar_artist.genres.slice(0, 3).map((genre, i) => (
                <span key={i} className="text-xs bg-purple-400/20 text-purple-300 px-2 py-1 rounded">
                  {genre}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 flex-1 max-w-xs">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-400 to-gray-500 flex items-center justify-center">
                <span className="text-sm font-bold text-white">?</span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-400">No similar artist found</h4>
                <div className="text-xs text-gray-500">AI couldn't find a suitable comparison</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Resonance Score */}
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-6 rounded-lg border border-blue-500/30">
          <div className="flex flex-col items-center text-center">
            <h3 className="text-sm font-bold text-blue-400 mb-2">Resonance Score</h3>
            <p className="text-xs text-gray-400 mb-4">AI compatibility score</p>
            <div className="relative w-20 h-20 mb-3">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="none" className="text-gray-700/50" />
                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="none" strokeDasharray={`${2 * Math.PI * 36}`} strokeDashoffset={`${2 * Math.PI * 36 * (1 - enhancedResonanceScore / 100)}`} className="text-blue-400" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-white">{Math.round(enhancedResonanceScore)}%</span>
              </div>
            </div>
            <div className="text-xs text-blue-300 font-medium">
              {enhancedResonanceScore >= 80 ? 'Exceptional Potential' :
               enhancedResonanceScore >= 70 ? 'Strong Potential' :
               enhancedResonanceScore >= 50 ? 'Moderate Potential' :
               enhancedResonanceScore >= 30 ? 'Limited Potential' : 'Very Limited Potential'}
            </div>
          </div>
        </div>

        {/* Genre Compatibility */}
        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-6 rounded-lg border border-purple-500/30">
          <div className="flex flex-col items-center text-center">
            <h3 className="text-sm font-bold text-purple-400 mb-2">Genre Compatibility</h3>
            <p className="text-xs text-gray-400 mb-4">Market alignment score</p>
            <div className="relative w-20 h-20 mb-3">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="none" className="text-gray-700/50" />
                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="none" strokeDasharray={`${2 * Math.PI * 36}`} strokeDashoffset={`${2 * Math.PI * 36 * (1 - genreCompatibilityScore)}`} className="text-purple-400" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-white">{Math.round(genreCompatibilityScore * 100)}%</span>
              </div>
            </div>
            <div className="text-xs text-purple-300 font-medium">
              {genreCompatibilityScore >= 0.8 ? 'Excellent Match' :
               genreCompatibilityScore >= 0.6 ? 'Strong Match' :
               genreCompatibilityScore >= 0.4 ? 'Moderate Match' :
               genreCompatibilityScore >= 0.2 ? 'Weak Match' : 'Poor Match'}
            </div>
          </div>
        </div>


      </div>

      {/* Artist Stats - Only show stats that are available */}
      {(() => {
        const stats = [];
        const netWorth = data.artist.market_stats?.net_worth_millions || 0;
        const monthlyStreams = data.artist.market_stats?.monthly_streams_millions || 0;
        const youtubeSubs = data.artist.market_stats?.youtube_subscribers || 0;
        const instagramFollowers = data.artist.market_stats?.instagram_followers || 0;
        const spotifyFollowers = data.artist.followers || 0;
        const commercialPotential = data.resonance_details?.commercial_potential;
        
        // Only add stats that have meaningful values
        if (netWorth > 0) {
          stats.push({
            value: `$${formatLargeNumber(netWorth * 1000000)}`,
            label: 'Net Worth',
            color: 'text-green-400',
            bg: 'from-green-500/10 to-green-500/5'
          });
        }
        if (monthlyStreams > 0) {
          stats.push({
            value: formatLargeNumber(monthlyStreams * 1000000),
            label: 'Monthly Streams',
            color: 'text-blue-400',
            bg: 'from-blue-500/10 to-blue-500/5'
          });
        }
        if (youtubeSubs > 0) {
          stats.push({
            value: formatLargeNumber(youtubeSubs),
            label: 'YouTube Subs',
            color: 'text-red-400',
            bg: 'from-red-500/10 to-red-500/5'
          });
        }
        if (instagramFollowers > 0) {
          stats.push({
            value: formatLargeNumber(instagramFollowers),
            label: 'Instagram',
            color: 'text-pink-400',
            bg: 'from-pink-500/10 to-pink-500/5'
          });
        }
        if (spotifyFollowers > 1000) {
          stats.push({
            value: formatLargeNumber(spotifyFollowers),
            label: 'Spotify Followers',
            color: 'text-green-400',
            bg: 'from-green-500/10 to-green-500/5'
          });
        }
        // Always show market position if we have analysis
        if (commercialPotential) {
          stats.push({
            value: commercialPotential,
            label: 'Market Position',
            color: commercialPotential === 'Strong' || commercialPotential === 'High' ? 'text-green-400' : 
                   commercialPotential === 'Moderate' ? 'text-yellow-400' : 'text-orange-400',
            bg: 'from-orange-500/10 to-orange-500/5'
          });
        }
        
        // If we have very few stats, show a message for emerging artists
        if (stats.length < 2) {
          return (
            <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-4 rounded-lg border border-blue-500/20">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">Emerging Artist</p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    Detailed market stats are not yet available for {data.artist.name}. As their career grows, we'll track more comprehensive data.
                  </p>
                </div>
              </div>
            </div>
          );
        }
        
        // Dynamic grid based on number of stats
        const gridCols = stats.length <= 2 ? 'grid-cols-2' : 
                         stats.length === 3 ? 'grid-cols-3' : 
                         'grid-cols-2 md:grid-cols-4';
        
        return (
          <div className={`grid ${gridCols} gap-3`}>
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className={`bg-gradient-to-br ${stat.bg} p-4 rounded-xl border border-white/5 text-center`}
              >
                <div className={`text-xl font-bold ${stat.color}`}>
                  {stat.value}
                </div>
                <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Analysis Summary */}
      <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-400" />
          Analysis Summary
        </h3>
        <div className="text-sm text-gray-300 leading-relaxed">
          {data.similar_artist ? (
            <>
              <p className="mb-3">
                {data.resonance_explanation || 
                  `${data.artist.name} shows a ${Math.round(enhancedResonanceScore)}% resonance score with ${data.similar_artist.name}, indicating ${enhancedResonanceScore >= 70 ? 'strong' : enhancedResonanceScore >= 50 ? 'moderate' : 'limited'} potential for success in similar market spaces.`}
              </p>
              <p>
                The {Math.round(genreCompatibilityScore * 100)}% genre compatibility suggests {genreCompatibilityScore >= 0.8 ? 'excellent' : genreCompatibilityScore >= 0.6 ? 'strong' : genreCompatibilityScore >= 0.4 ? 'moderate' : 'limited'} market alignment, with both artists sharing similar audience demographics and commercial appeal.
              </p>
            </>
          ) : (
            <>
              <p className="mb-3">
                <span className="font-medium text-blue-400">{data.artist.name}</span> demonstrates a {Math.round(enhancedResonanceScore)}% resonance score, indicating {enhancedResonanceScore >= 70 ? 'strong' : enhancedResonanceScore >= 50 ? 'moderate' : 'limited'} potential in their current genre space.
              </p>
              <p>
                The {Math.round(genreCompatibilityScore * 100)}% genre compatibility suggests {genreCompatibilityScore >= 0.8 ? 'excellent' : genreCompatibilityScore >= 0.6 ? 'strong' : genreCompatibilityScore >= 0.4 ? 'moderate' : 'limited'} market positioning within their established niche.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Data Quality Footer */}
      <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-gray-400">
            <span className="font-medium">Data Sources:</span> 
            <span className="ml-1 text-green-400">Spotify</span>
            <span className="ml-1 text-green-400">| YouTube</span>
            <span className="ml-1 text-green-400">| Genius</span>
            <span className="ml-1 text-green-400">| AI Analysis</span>
          </div>
          <div className="text-gray-400">
            <span className="font-medium">Quality:</span> {data.resonance_details?.confidence === 'high' ? '95' : '85'}%
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const AIRecommendationTool = () => {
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
      setLoadingStage('🎯 Retrieving artist data...');
      
      const startTime = Date.now();
      console.log(`🎵 Starting analysis for: ${primaryArtist}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      
      const apiUrl = API_ENDPOINTS.analyzeArtist(primaryArtist);
      console.log(`🔗 Calling API URL: ${apiUrl}`);
      
      const response = await fetch(
        apiUrl,
        {
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`API returned status ${response.status}: ${response.statusText}`);
      }
      
      setLoadingStage('📊 Computing compatibility scores...');
      const result = await response.json();
      
      if (!result.resonance_score) {
        throw new Error('Invalid response structure from API');
      }
      
      const endTime = Date.now();
      const loadTime = (endTime - startTime) / 1000;
      
      console.log(`✅ Analysis completed in ${loadTime}s`);
      setData(result);
      
    } catch (err) {
      let errorMessage = 'Unknown error occurred';
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = 'Request timed out after 30 seconds. Please try again.';
        } else {
          errorMessage = err.message;
        }
      }
      
      console.error('Error:', err);
      setError(`Failed to analyze artist: ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setLoadingStage('');
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="h-5 w-5 text-blue-400" />
          <h2 className="text-xl font-semibold">AI Artist Analysis</h2>
        </div>
        <p className="text-sm text-gray-400 mb-6">
          Analyze artists and find their most similar artist with market stats and resonance score
        </p>
        
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              value={primaryArtist}
              onChange={(e) => setPrimaryArtist(e.target.value)}
              placeholder="Enter artist name to analyze..."
              className="pl-10 bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-blue-500"
            />
          </div>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              value={compareArtist}
              onChange={(e) => setCompareArtist(e.target.value)}
              placeholder="Enter comparison artist (optional)..."
              className="pl-10 bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-blue-500"
            />
          </div>
          <Button 
            type="submit" 
            disabled={isLoading || !primaryArtist.trim()}
            className="bg-blue-600 hover:bg-blue-700 px-8 whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Sparkles className="h-4 w-4 animate-spin mr-2" />
                Analyzing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Generate Analysis
              </>
            )}
          </Button>
        </form>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-red-400 mb-4 p-3 bg-red-500/10 rounded-lg border border-red-500/20 text-sm"
          >
            {error}
          </motion.div>
        )}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center p-8"
          >
            <Sparkles className="h-8 w-8 text-blue-400 animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-400">
              {loadingStage || 'Processing artist data and generating analysis...'}
            </p>
            <div className="mt-4 text-xs text-gray-500">
              ⚡ Optimized for speed - typically completes in under 3 seconds
            </div>
          </motion.div>
        )}

        {data && <ResultsDisplay data={data} />}
      </AnimatePresence>
    </div>
  );
};

export default AIRecommendationTool;
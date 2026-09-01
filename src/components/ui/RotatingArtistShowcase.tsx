import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Music } from 'lucide-react';
import { artistProfileService } from '@/services/artistProfileService';
import { followingService } from '@/services/followingService';
import { supabaseService } from '@/services/supabaseService';
import ArtistProfileCard from './ArtistProfileCard';
import type { Database } from '@/lib/supabase';

type ArtistProfile = Database['public']['Tables']['artist_profiles']['Row'];

// Cache for artist stats to avoid repeated API calls
interface CachedStats {
  data: {followers: number, projects: number};
  timestamp: number;
}
const statsCache = new Map<string, CachedStats>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const RotatingArtistShowcase = () => {
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [artistStats, setArtistStats] = useState<{[key: string]: {followers: number, projects: number}}>({});

  // Memoized filtered artists to avoid recalculation
  const activeArtists = useMemo(() => {
    if (artists.length === 0) return [];
    
    // Filter for approved artists only
    const approved = artists.filter(profile => 
      profile.status === 'approved' || profile.is_verified === true
    );
    
    // Use approved artists, fallback to all artists if none approved
    const artistsToSort = approved.length > 0 ? approved : artists;
    
    // Sort by total streams (highest first) and limit to top 5
    const sortedByStreams = artistsToSort
      .sort((a, b) => (b.total_streams || 0) - (a.total_streams || 0))
      .slice(0, 5);
    
    return sortedByStreams;
  }, [artists]);

  useEffect(() => {
    loadActiveArtists();
  }, []);

  // Load stats in background after artists are loaded
  useEffect(() => {
    if (activeArtists.length > 0 && !isLoadingStats) {
      loadArtistStatsOptimized(activeArtists);
    }
  }, [activeArtists.length]);

  // Reload if no artists after initial load
  useEffect(() => {
    if (!isLoading && activeArtists.length === 0 && !error) {
      console.log('No artists found, retrying...');
      setTimeout(() => {
        loadActiveArtists();
      }, 1000); // Reduced from 2000ms to 1000ms
    }
  }, [isLoading, activeArtists.length, error]);

  useEffect(() => {
    // Auto-rotate every 5 seconds
    const interval = setInterval(() => {
      if (activeArtists.length > 0) {
        setCurrentIndex((prev) => (prev + 1) % activeArtists.length);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [activeArtists.length]);

  const loadActiveArtists = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simplified loading - just get artists first, stats later
      let allProfiles: ArtistProfile[] = [];
      let retryCount = 0;
      const maxRetries = 2; // Reduced from 3 to 2
      
      while (retryCount < maxRetries) {
        try {
          allProfiles = await artistProfileService.getAllProfiles();
          console.log('All profiles loaded:', allProfiles.length);
          
          // If we got profiles, break out of retry loop
          if (allProfiles && allProfiles.length > 0) {
            break;
          }
          
          retryCount++;
          console.log(`No profiles found on attempt ${retryCount}, retrying...`);
          if (retryCount >= maxRetries) {
            console.log('Max retries reached, will show empty state');
            break;
          }
          // Shorter backoff
          await new Promise(resolve => setTimeout(resolve, 500 * retryCount));
        } catch (err) {
          retryCount++;
          console.error(`Attempt ${retryCount} failed to load profiles:`, err);
          if (retryCount >= maxRetries) {
            throw err;
          }
          // Shorter backoff
          await new Promise(resolve => setTimeout(resolve, 500 * retryCount));
        }
      }
      
      setArtists(allProfiles);
      
      // Don't load stats here - let the separate useEffect handle it
    } catch (err) {
      console.error('Error loading artists:', err);
      setError('Failed to load artists');
    } finally {
      setIsLoading(false);
    }
  };

  const loadArtistStatsOptimized = async (artistList: ArtistProfile[]) => {
    if (artistList.length === 0) return;
    
    setIsLoadingStats(true);
    
    try {
      const stats: {[key: string]: {followers: number, projects: number}} = {};
      
      // Filter for approved artists first
      const activeArtists = artistList.filter(profile => profile.status === 'approved');
      const artistsToProcess = activeArtists.length > 0 ? activeArtists : artistList;
      
      // Process in larger batches for better performance
      const batchSize = 10; // Increased from 5 to 10
      const batches = [];
      
      for (let i = 0; i < artistsToProcess.length; i += batchSize) {
        batches.push(artistsToProcess.slice(i, i + batchSize));
      }
      
      for (const batch of batches) {
        // Process each batch in parallel
        const batchPromises = batch.map(async (artist) => {
          const cacheKey = `${artist.id}_stats`;
          const cached = statsCache.get(cacheKey);
          
          if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
            return { artistId: artist.id, stats: cached.data };
          }
          
          try {
            // Use optimized batch methods for better performance
            const [followerCounts, projectCounts] = await Promise.all([
              supabaseService.getFollowerCountsForArtists([artist.id]),
              supabaseService.getProjectCountsForArtists([artist.id])
            ]);
            
            const artistStats = {
              followers: followerCounts[artist.id] || 0,
              projects: projectCounts[artist.id] || 0
            };
            
            // Cache the result
            statsCache.set(cacheKey, {
              data: artistStats,
              timestamp: Date.now()
            });
            
            return { artistId: artist.id, stats: artistStats };
          } catch (error) {
            console.error(`Error loading stats for artist ${artist.id}:`, error);
            return { artistId: artist.id, stats: { followers: 0, projects: 0 } };
          }
        });
        
        // Wait for batch to complete
        const batchResults = await Promise.all(batchPromises);
        
        // Add results to stats object
        batchResults.forEach(({ artistId, stats }) => {
          stats[artistId] = stats;
        });
      }
      
      setArtistStats(stats);
    } catch (error) {
      console.error('Error loading artist stats:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const nextArtist = () => {
    if (activeArtists.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % activeArtists.length);
    }
  };

  const prevArtist = () => {
    if (activeArtists.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + activeArtists.length) % activeArtists.length);
    }
  };

  const goToArtist = (index: number) => {
    setCurrentIndex(index);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <Music className="w-12 h-12 mx-auto text-gray-400 mb-3" />
        <p className="text-gray-400 text-base mb-2">
          {error}
        </p>
        <button 
          onClick={loadActiveArtists}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (activeArtists.length === 0) {
    return (
      <div className="text-center py-8">
        <Music className="w-12 h-12 mx-auto text-gray-400 mb-3" />
        <p className="text-gray-400 text-base mb-2">
          No artists found
        </p>
        <p className="text-gray-500 text-sm">
          Artists will appear here once they create profiles
        </p>
        {error && (
          <p className="text-red-400 text-sm mt-2">
            Error: {error}
          </p>
        )}
      </div>
    );
  }

  const currentArtist = activeArtists[currentIndex];
  const currentStats = artistStats[currentArtist.id] || { followers: 0, projects: 0 };

  return (
    <div className="relative max-w-md mx-auto">
      <ArtistProfileCard 
        artist={currentArtist}
        showFollowButton={true}
        className="w-full"
      />
      {/* Navigation arrows - moved further outside */}
      <button 
        onClick={prevArtist} 
        className="absolute -left-12 md:-left-16 top-1/2 -translate-y-1/2 z-10 bg-black/60 rounded-full p-2 md:p-3 hover:bg-black/80 focus:outline-none shadow-lg transition-all"
      >
        <ChevronLeft className="h-5 w-5 md:h-7 md:w-7 text-white" />
      </button>
      <button 
        onClick={nextArtist} 
        className="absolute -right-12 md:-right-16 top-1/2 -translate-y-1/2 z-10 bg-black/60 rounded-full p-2 md:p-3 hover:bg-black/80 focus:outline-none shadow-lg transition-all"
      >
        <ChevronRight className="h-5 w-5 md:h-7 md:w-7 text-white" />
      </button>
      <div className="flex justify-center mt-4">
        <span className="text-xs text-gray-400">{currentIndex + 1} of {activeArtists.length} artists</span>
      </div>
    </div>
  );
};

export default RotatingArtistShowcase; 
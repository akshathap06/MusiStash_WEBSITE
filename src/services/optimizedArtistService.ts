import { supabase } from '@/lib/supabase';
import { artistProfileService } from './artistProfileService';
import { followingService } from './followingService';

interface ArtistWithFollowStatus {
  id: string;
  artist_name: string;
  bio?: string;
  biography?: string;
  genre?: string[];
  profile_photo?: string;
  banner_photo?: string;
  monthly_listeners?: number;
  total_streams?: number;
  spotify_artist_id?: string;
  instagram_handle?: string;
  twitter_handle?: string;
  youtube_channel_id?: string;
  website_url?: string;
  verified_status?: boolean;
  status?: string;
  is_verified?: boolean;
  isFollowing?: boolean;
  followerCount?: number;
  spotify_followers?: number;
  spotify_data?: any;
  success_rate?: number;
  card_gradient_start?: string;
  card_gradient_middle?: string;
  card_gradient_end?: string;
  created_at?: string;
  updated_at?: string;
  location?: string;
  influences?: string;
  user_id?: string;
  email?: string;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class OptimizedArtistService {
  private artistCache = new Map<string, CacheEntry<ArtistWithFollowStatus[]>>();
  private followStatusCache = new Map<string, CacheEntry<boolean>>();
  private followerCountCache = new Map<string, CacheEntry<number>>();
  
  private readonly CACHE_DURATION = 2 * 60 * 1000; // 2 minutes
  private readonly FOLLOW_CACHE_DURATION = 30 * 1000; // 30 seconds
  private readonly FOLLOWER_COUNT_CACHE_DURATION = 60 * 1000; // 1 minute

  /**
   * Get ALL artists (including pending) for admin dashboard - OPTIMIZED
   */
  async getAllArtistsForAdmin(userId?: string): Promise<ArtistWithFollowStatus[]> {
    const cacheKey = `admin_all_artists_${userId || 'anonymous'}`;
    const cached = this.getFromCache<ArtistWithFollowStatus[]>(this.artistCache, cacheKey);
    
    if (cached) {
      console.log('🎯 Using cached admin artist data');
      return cached;
    }

    try {
      console.log('🔄 Fetching ALL artists for admin (including pending)...');
      
      // Optimized query with specific columns to reduce data transfer and prevent timeout
      const { data: artists, error } = await supabase
        .from('artist_profiles')
        .select(`
          id,
          artist_name,
          email,
          bio,
          biography,
          genre,
          status,
          is_verified,
          profile_photo,
          banner_photo,
          monthly_listeners,
          total_streams,
          spotify_followers,
          spotify_data,
          created_at,
          updated_at,
          location,
          influences,
          user_id,
          success_rate
        `)
        .order('created_at', { ascending: false })
        .limit(100); // Reasonable limit to prevent timeout

      if (error) {
        console.error('Error fetching artists for admin:', error);
        return [];
      }

      if (!artists || artists.length === 0) {
        console.log('No artists found');
        return [];
      }

      console.log(`✅ Loaded ${artists.length} total artists for admin`);

      // Skip follow status fetching for admin to avoid timeouts
      // Admin doesn't need follow status for management tasks
      const artistsWithFollowStatus: ArtistWithFollowStatus[] = artists.map(artist => ({
        ...artist,
        isFollowing: false, // Admin doesn't need follow status
        followerCount: 0 // Will be loaded on demand if needed
      }));

      // Cache the result with shorter duration for admin data
      this.setCache(this.artistCache, cacheKey, artistsWithFollowStatus, 30000); // 30 seconds cache

      return artistsWithFollowStatus;
    } catch (error) {
      console.error('Error in getAllArtistsForAdmin:', error);
      return [];
    }
  }

  /**
   * Get approved artists with follow status for public display - OPTIMIZED
   */
  async getAllArtistsWithFollowStatus(userId?: string): Promise<ArtistWithFollowStatus[]> {
    const cacheKey = `approved_artists_${userId || 'anonymous'}`;
    const cached = this.getFromCache<ArtistWithFollowStatus[]>(this.artistCache, cacheKey);
    
    if (cached) {
      console.log('🎯 Using cached approved artist data');
      return cached;
    }

    try {
      console.log('🔄 Fetching approved artists with follow status...');
      
      // Optimized query with specific columns and status filter
      const { data: artists, error } = await supabase
        .from('artist_profiles')
        .select(`
          id,
          artist_name,
          email,
          bio,
          biography,
          genre,
          status,
          is_verified,
          profile_photo,
          banner_photo,
          monthly_listeners,
          total_streams,
          spotify_followers,
          spotify_data,
          created_at,
          updated_at,
          location,
          influences,
          user_id,
          success_rate,
          card_gradient_start,
          card_gradient_middle,
          card_gradient_end
        `)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(50); // Reasonable limit for public display

      if (error) {
        console.error('Error fetching approved artists:', error);
        return [];
      }

      if (!artists || artists.length === 0) {
        console.log('No approved artists found');
        return [];
      }

      console.log(`✅ Loaded ${artists.length} approved artists`);

      // Optimized follow status fetching - only if user is provided
      let followStatuses: Record<string, boolean> = {};
      let followerCounts: Record<string, number> = {};

      if (userId && artists.length > 0) {
        try {
          // Batch fetch follow statuses and follower counts in parallel with timeout protection
          const artistIds = artists.map(a => a.id);
          const [followStatusResult, followerCountResult] = await Promise.allSettled([
            Promise.race([
              this.batchGetFollowStatuses(userId, artistIds),
              new Promise<Record<string, boolean>>((_, reject) => 
                setTimeout(() => reject(new Error('Follow status timeout')), 5000)
              )
            ]),
            Promise.race([
              this.batchGetFollowerCounts(artistIds),
              new Promise<Record<string, number>>((_, reject) => 
                setTimeout(() => reject(new Error('Follower count timeout')), 5000)
              )
            ])
          ]);

          if (followStatusResult.status === 'fulfilled') {
            followStatuses = followStatusResult.value;
          } else {
            console.warn('Follow status fetch failed or timed out');
          }
          
          if (followerCountResult.status === 'fulfilled') {
            followerCounts = followerCountResult.value;
          } else {
            console.warn('Follower count fetch failed or timed out');
          }
        } catch (error) {
          console.error('Error batch fetching follow data:', error);
        }
      }

      // Combine artist data with follow status
      const artistsWithFollowStatus: ArtistWithFollowStatus[] = artists.map(artist => ({
        ...artist,
        isFollowing: followStatuses[artist.id] || false,
        followerCount: followerCounts[artist.id] || 0
      }));

      // Cache the result
      this.setCache(this.artistCache, cacheKey, artistsWithFollowStatus, this.CACHE_DURATION);

      return artistsWithFollowStatus;
    } catch (error) {
      console.error('Error in getAllArtistsWithFollowStatus:', error);
      return [];
    }
  }

  /**
   * Batch fetch follow statuses for multiple artists - OPTIMIZED with batching
   */
  private async batchGetFollowStatuses(userId: string, artistIds: string[]): Promise<Record<string, boolean>> {
    if (artistIds.length === 0) return {};

    try {
      // Process in smaller batches to avoid timeout
      const batchSize = 20;
      const followStatusMap: Record<string, boolean> = {};
      
      for (let i = 0; i < artistIds.length; i += batchSize) {
        const batch = artistIds.slice(i, i + batchSize);
        
        try {
          const { data: followRelationships, error } = await supabase
            .from('follow_relationships')
            .select('artist_id')
            .eq('follower_id', userId)
            .in('artist_id', batch);

          if (error) {
            console.error('Error fetching follow statuses batch:', error);
            // Set all in this batch to false and continue
            batch.forEach(id => {
              followStatusMap[id] = false;
            });
            continue;
          }

          // Create a map of followed artist IDs for this batch
          const followedArtistIds = new Set(followRelationships?.map(fr => fr.artist_id) || []);
          
          // Update result object for this batch
          batch.forEach(artistId => {
            followStatusMap[artistId] = followedArtistIds.has(artistId);
          });
        } catch (batchError) {
          console.error('Error in follow status batch:', batchError);
          // Set all in this batch to false and continue
          batch.forEach(id => {
            followStatusMap[id] = false;
          });
        }
      }

      return followStatusMap;
    } catch (error) {
      console.error('Error in batchGetFollowStatuses:', error);
      return {};
    }
  }

  /**
   * Batch fetch follower counts for multiple artists - OPTIMIZED with batching
   */
  private async batchGetFollowerCounts(artistIds: string[]): Promise<Record<string, number>> {
    if (artistIds.length === 0) return {};

    try {
      // Process in smaller batches to avoid timeout
      const batchSize = 20;
      const followerCountMap: Record<string, number> = {};
      
      for (let i = 0; i < artistIds.length; i += batchSize) {
        const batch = artistIds.slice(i, i + batchSize);
        
        try {
          const { data: followRelationships, error } = await supabase
            .from('follow_relationships')
            .select('artist_id')
            .in('artist_id', batch);

          if (error) {
            console.error('Error fetching follower counts batch:', error);
            // Set all counts to 0 for this batch and continue
            batch.forEach(id => {
              followerCountMap[id] = 0;
            });
            continue;
          }

          // Count followers for each artist in this batch
          batch.forEach(artistId => {
            const count = followRelationships?.filter(fr => fr.artist_id === artistId).length || 0;
            followerCountMap[artistId] = count;
          });
        } catch (batchError) {
          console.error('Error in follower count batch:', batchError);
          // Set all counts to 0 for this batch and continue
          batch.forEach(id => {
            followerCountMap[id] = 0;
          });
        }
      }

      return followerCountMap;
    } catch (error) {
      console.error('Error in batchGetFollowerCounts:', error);
      return {};
    }
  }

  /**
   * Update follow status for a specific artist (optimistic updates)
   */
  async updateFollowStatus(userId: string, artistId: string, isFollowing: boolean): Promise<boolean> {
    try {
      if (isFollowing) {
        // Add follow relationship
        const { error } = await supabase
          .from('follow_relationships')
          .insert({
            follower_id: userId,
            artist_id: artistId,
            followed_at: new Date().toISOString()
          });

        if (error) {
          console.error('Error adding follow relationship:', error);
          return false;
        }
      } else {
        // Remove follow relationship
        const { error } = await supabase
          .from('follow_relationships')
          .delete()
          .eq('follower_id', userId)
          .eq('artist_id', artistId);

        if (error) {
          console.error('Error removing follow relationship:', error);
          return false;
        }
      }

      // Update cache optimistically
      this.updateFollowStatusInCache(userId, artistId, isFollowing);
      this.invalidateFollowerCountCache(artistId);
      
      return true;
    } catch (error) {
      console.error('Error updating follow status:', error);
      return false;
    }
  }

  /**
   * Get follow status for a specific artist
   */
  async getFollowStatus(userId: string, artistId: string): Promise<boolean> {
    const cacheKey = `follow_${userId}_${artistId}`;
    const cached = this.getFromCache<boolean>(this.followStatusCache, cacheKey);
    
    if (cached !== null) {
      return cached;
    }

    try {
      const { data, error } = await supabase
        .from('follow_relationships')
        .select('id')
        .eq('follower_id', userId)
        .eq('artist_id', artistId)
        .single();

      const isFollowing = !error && data !== null;
      
      // Cache the result
      this.setCache(this.followStatusCache, cacheKey, isFollowing, this.FOLLOW_CACHE_DURATION);
      
      return isFollowing;
    } catch (error) {
      console.error('Error getting follow status:', error);
      return false;
    }
  }

  /**
   * Get follower count for a specific artist
   */
  async getFollowerCount(artistId: string): Promise<number> {
    const cacheKey = `follower_count_${artistId}`;
    const cached = this.getFromCache<number>(this.followerCountCache, cacheKey);
    
    if (cached !== null) {
      return cached;
    }

    try {
      const { count, error } = await supabase
        .from('follow_relationships')
        .select('*', { count: 'exact', head: true })
        .eq('artist_id', artistId);

      const followerCount = error ? 0 : (count || 0);
      
      // Cache the result
      this.setCache(this.followerCountCache, cacheKey, followerCount, this.FOLLOWER_COUNT_CACHE_DURATION);
      
      return followerCount;
    } catch (error) {
      console.error('Error getting follower count:', error);
      return 0;
    }
  }

  // Cache management methods
  clearAllCaches(): void {
    this.artistCache.clear();
    this.followStatusCache.clear();
    this.followerCountCache.clear();
  }

  private invalidateArtistCache(): void {
    this.artistCache.clear();
  }

  private invalidateFollowerCountCache(artistId: string): void {
    const keys = Array.from(this.followerCountCache.keys()).filter(key => key.includes(artistId));
    keys.forEach(key => this.followerCountCache.delete(key));
  }

  private updateFollowStatusInCache(userId: string, artistId: string, isFollowing: boolean): void {
    const cacheKey = `follow_${userId}_${artistId}`;
    this.setCache(this.followStatusCache, cacheKey, isFollowing, this.FOLLOW_CACHE_DURATION);
    
    // Also update artist cache entries
    for (const [key, entry] of this.artistCache.entries()) {
      if (key.includes(userId)) {
        const updatedArtists = entry.data.map(artist => 
          artist.id === artistId ? { ...artist, isFollowing } : artist
        );
        this.setCache(this.artistCache, key, updatedArtists, this.CACHE_DURATION);
      }
    }
  }

  private getFromCache<T>(cache: Map<string, CacheEntry<T>>, key: string): T | null {
    const entry = cache.get(key);
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
      cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  private setCache<T>(cache: Map<string, CacheEntry<T>>, key: string, data: T, duration: number): void {
    const now = Date.now();
    cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + duration
    });
  }
}

export const optimizedArtistService = new OptimizedArtistService();
import { supabase } from '@/lib/supabase';
import { optimizedArtistService } from './optimizedArtistService';

interface DashboardData {
  userProfile: any;
  followingCount: number;
  followersCount: number;
  followedArtists: any[];
  allArtists: any[];
  recentFollowers: any[];
}

class DashboardService {
  /**
   * Get all dashboard data in optimized batches
   */
  async getDashboardData(userId: string): Promise<DashboardData> {
    try {
      console.log('🔄 Loading dashboard data for user:', userId);
      
      // Get all artists with follow status in one call
      const allArtists = await optimizedArtistService.getAllArtistsWithFollowStatus(userId);
      
      // Get user profile
      const { data: userProfile } = await supabase
        .from('artist_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      // Calculate following count from optimized data
      const followedArtists = allArtists.filter(artist => artist.isFollowing);
      const followingCount = followedArtists.length;
      
      // Get followers count if user has an approved profile
      let followersCount = 0;
      let recentFollowers: any[] = [];
      
      if (userProfile && userProfile.status === 'approved') {
        try {
          followersCount = await optimizedArtistService.getFollowerCount(userProfile.id);
          
          // Get recent followers
          const { data: followers } = await supabase
            .from('follow_relationships')
            .select(`
              follower_id,
              followed_at,
              users!follow_relationships_follower_id_fkey (
                name,
                avatar
              )
            `)
            .eq('artist_id', userProfile.id)
            .order('followed_at', { ascending: false })
            .limit(5);
          
          recentFollowers = followers?.map(f => ({
            followerId: f.follower_id,
            followerName: f.users?.[0]?.name || 'Unknown User',
            followerAvatar: f.users?.[0]?.avatar || '/placeholder.svg',
            followedAt: f.followed_at
          })) || [];
        } catch (error) {
          console.error('Error loading followers data:', error);
        }
      }
      
      const dashboardData: DashboardData = {
        userProfile,
        followingCount,
        followersCount,
        followedArtists,
        allArtists,
        recentFollowers
      };
      
      console.log('✅ Dashboard data loaded:', {
        followingCount,
        followersCount,
        followedArtistsCount: followedArtists.length,
        allArtistsCount: allArtists.length
      });
      
      return dashboardData;
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      return {
        userProfile: null,
        followingCount: 0,
        followersCount: 0,
        followedArtists: [],
        allArtists: [],
        recentFollowers: []
      };
    }
  }

  /**
   * Get user profile by user ID
   */
  async getUserProfile(userId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('artist_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  /**
   * Get following count for a user
   */
  async getFollowingCount(userId: string): Promise<number> {
    try {
      const allArtists = await optimizedArtistService.getAllArtistsWithFollowStatus(userId);
      return allArtists.filter(artist => artist.isFollowing).length;
    } catch (error) {
      console.error('Error getting following count:', error);
      return 0;
    }
  }

  /**
   * Get followers count for an artist
   */
  async getFollowersCount(artistId: string): Promise<number> {
    try {
      return await optimizedArtistService.getFollowerCount(artistId);
    } catch (error) {
      console.error('Error getting followers count:', error);
      return 0;
    }
  }

  /**
   * Get recent followers for an artist
   */
  async getRecentFollowers(artistId: string, limit: number = 5): Promise<any[]> {
    try {
      const { data: followers, error } = await supabase
        .from('follow_relationships')
        .select(`
          follower_id,
          followed_at,
          users!follow_relationships_follower_id_fkey (
            name,
            avatar
          )
        `)
        .eq('artist_id', artistId)
        .order('followed_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      
      return followers?.map(f => ({
        followerId: f.follower_id,
        followerName: f.users?.[0]?.name || 'Unknown User',
        followerAvatar: f.users?.[0]?.avatar || '/placeholder.svg',
        followedAt: f.followed_at
      })) || [];
    } catch (error) {
      console.error('Error getting recent followers:', error);
      return [];
    }
  }

  /**
   * Get recent following for a user
   */
  async getRecentFollowing(userId: string, limit: number = 5): Promise<any[]> {
    try {
      const { data: following, error } = await supabase
        .from('follow_relationships')
        .select(`
          artist_id,
          followed_at,
          artist_profiles!follow_relationships_artist_id_fkey (
            artist_name,
            profile_photo
          )
        `)
        .eq('follower_id', userId)
        .order('followed_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      
      return following?.map(f => ({
        artistId: f.artist_id,
        artistName: f.artist_profiles?.[0]?.artist_name || 'Unknown Artist',
        artistAvatar: f.artist_profiles?.[0]?.profile_photo || '/placeholder.svg',
        followedAt: f.followed_at
      })) || [];
    } catch (error) {
      console.error('Error getting recent following:', error);
      return [];
    }
  }
}

export const dashboardService = new DashboardService(); 
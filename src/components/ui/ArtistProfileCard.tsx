import React, { useState, useEffect, memo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Play, 
  Heart,
  Music,
  ExternalLink,
  Users,
  Headphones,
  TrendingUp
} from 'lucide-react';
import { optimizedArtistService } from '@/services/optimizedArtistService';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

import type { Database } from '@/lib/supabase';

type ArtistProfile = Database['public']['Tables']['artist_profiles']['Row'];

interface ArtistProfileCardProps {
  artist: ArtistProfile;
  showFollowButton?: boolean;
  onFollowChange?: (artistId: string, isFollowing: boolean) => void;
  className?: string;
}

// Helper function to format large numbers
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Skeleton Card for loading state
export const ArtistCardSkeleton = () => (
  <div className="relative bg-gray-900/80 rounded-2xl overflow-hidden border border-white/5 animate-pulse">
    {/* Banner Skeleton */}
    <div className="h-32 bg-gradient-to-br from-gray-800 to-gray-700" />
    
    {/* Profile Section */}
    <div className="relative px-4 pb-4">
      {/* Avatar */}
      <div className="absolute -top-10 left-4 w-20 h-20 rounded-2xl bg-gray-700 border-4 border-gray-900" />
      
      {/* Content */}
      <div className="pt-12 space-y-3">
        <div className="h-6 bg-gray-700 rounded w-2/3" />
        <div className="flex gap-2">
          <div className="h-5 bg-gray-700 rounded-full w-16" />
          <div className="h-5 bg-gray-700 rounded-full w-20" />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="h-12 bg-gray-800 rounded-xl" />
          <div className="h-12 bg-gray-800 rounded-xl" />
          <div className="h-12 bg-gray-800 rounded-xl" />
        </div>
        <div className="h-10 bg-gray-800 rounded-xl" />
      </div>
    </div>
  </div>
);

const ArtistProfileCard: React.FC<ArtistProfileCardProps> = memo(({ 
  artist, 
  showFollowButton = true,
  onFollowChange,
  className = ""
}) => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Load follow state in background (non-blocking)
  useEffect(() => {
    if (user && isAuthenticated) {
      optimizedArtistService.getFollowStatus(user.id, artist.id)
        .then(setIsFollowing)
        .catch(() => setIsFollowing(false));
    }
    
    optimizedArtistService.getFollowerCount(artist.id)
      .then(setFollowerCount)
      .catch(() => setFollowerCount(0));
  }, [artist.id, user, isAuthenticated]);

  // Get stats from artist data
  const spotifyFollowers = artist.spotify_data?.followers || 0;
  const totalStreams = artist.total_streams || artist.spotify_data?.total_streams || 0;
  const genres = artist.genre?.slice(0, 2) || [];

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to follow artists",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const newState = !isFollowing;
    setIsFollowing(newState);
    setFollowerCount(prev => prev + (newState ? 1 : -1));
    
    try {
      await optimizedArtistService.updateFollowStatus(user!.id, artist.id, newState);
      onFollowChange?.(artist.id, newState);
    } catch (error) {
      setIsFollowing(!newState);
      setFollowerCount(prev => prev + (newState ? -1 : 1));
      toast({
        title: "Error",
        description: "Failed to update. Try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`group relative bg-[#111] rounded-2xl overflow-hidden border border-white/5 hover:border-white/10 transition-all duration-300 ${className}`}
    >
      {/* Banner Image with Gradient Overlay */}
      <div className="relative h-28 overflow-hidden">
        {artist.banner_photo && artist.banner_photo !== '/placeholder.svg' ? (
          <>
            <img 
              src={artist.banner_photo} 
              alt=""
              className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageLoaded(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/50 to-purple-600/50" />
            )}
          </>
        ) : (
          <div 
            className="w-full h-full"
            style={{
              background: `linear-gradient(135deg, ${artist.card_gradient_start || '#3b82f6'} 0%, ${artist.card_gradient_middle || '#8b5cf6'} 50%, ${artist.card_gradient_end || '#ec4899'} 100%)`
            }}
          />
        )}
        
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-black/20" />
        
        {/* Play Button - Top Right */}
        <button className="absolute top-3 right-3 w-9 h-9 rounded-full bg-green-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:scale-110 hover:bg-green-400">
          <Play className="w-4 h-4 text-black fill-current ml-0.5" />
        </button>
      </div>

      {/* Profile Picture - Overlapping Banner */}
      <div className="absolute top-16 left-4">
        <div className="w-20 h-20 rounded-2xl border-4 border-[#111] overflow-hidden bg-gray-800 shadow-xl">
          {artist.profile_photo ? (
            <img 
              src={artist.profile_photo} 
              alt={artist.artist_name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Music className="w-8 h-8 text-white" />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-4 pt-8">
        {/* Name and Genres */}
        <div className="mb-3">
          <h3 className="text-lg font-bold text-white truncate group-hover:text-blue-400 transition-colors">
            {artist.artist_name}
          </h3>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {genres.map((genre, i) => (
              <span 
                key={i}
                className="px-2 py-0.5 text-[10px] font-medium bg-white/5 text-gray-400 rounded-full"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>

        {/* Stats Row - Clean Minimal Design */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center py-2 px-1 bg-white/5 rounded-xl">
            <div className="text-sm font-bold text-white">{formatNumber(spotifyFollowers)}</div>
            <div className="text-[10px] text-gray-500 flex items-center justify-center gap-1">
              <Users className="w-2.5 h-2.5" />
              Spotify
            </div>
          </div>
          <div className="text-center py-2 px-1 bg-white/5 rounded-xl">
            <div className="text-sm font-bold text-white">{formatNumber(totalStreams)}</div>
            <div className="text-[10px] text-gray-500 flex items-center justify-center gap-1">
              <Headphones className="w-2.5 h-2.5" />
              Streams
            </div>
          </div>
          <div className="text-center py-2 px-1 bg-white/5 rounded-xl">
            <div className="text-sm font-bold text-white">{formatNumber(followerCount)}</div>
            <div className="text-[10px] text-gray-500 flex items-center justify-center gap-1">
              <Heart className="w-2.5 h-2.5" />
              Fans
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Link to={`/artist/${artist.id}`} className="flex-1">
            <Button 
              size="sm" 
              className="w-full h-9 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl border-0"
            >
              <ExternalLink className="w-3 h-3 mr-1.5" />
              View Profile
            </Button>
          </Link>
          
          {showFollowButton && (
            <Button 
              size="sm" 
              onClick={handleFollow}
              disabled={isLoading}
              className={`h-9 px-4 rounded-xl text-xs font-medium transition-all ${
                isFollowing 
                  ? "bg-white/10 text-gray-400 hover:bg-red-500/20 hover:text-red-400" 
                  : "bg-blue-600 hover:bg-blue-500 text-white"
              }`}
            >
              {isLoading ? (
                <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Heart className={`w-3 h-3 ${isFollowing ? 'fill-current' : ''}`} />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
});

ArtistProfileCard.displayName = 'ArtistProfileCard';

export default ArtistProfileCard;

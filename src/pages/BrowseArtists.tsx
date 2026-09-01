import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ArtistProfileCard, { ArtistCardSkeleton } from '@/components/ui/ArtistProfileCard';
import { optimizedArtistService } from '@/services/optimizedArtistService';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Search, Music, Loader2, RefreshCw, Sparkles, TrendingUp, Users, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BrowseArtists = () => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [displayedArtists, setDisplayedArtists] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const BATCH_SIZE = 12; // Load 12 artists at a time

  // Load artists in batches
  const loadArtists = useCallback(async (page = 0, showLoading = true) => {
    try {
      if (showLoading && page === 0) {
        setIsLoading(true);
      } else if (page > 0) {
        setIsLoadingMore(true);
      } else {
        setIsRefreshing(true);
      }
      
      const offset = page * BATCH_SIZE;
      // Optimized query - only essential fields for card display
      const { data: artists, error } = await supabase
        .from('artist_profiles')
        .select('id, artist_name, genre, profile_photo, banner_photo, total_streams, spotify_data, card_gradient_start, card_gradient_middle, card_gradient_end')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .range(offset, offset + BATCH_SIZE - 1);

      if (error) throw error;

      const artistsWithFollowStatus = artists?.map(artist => ({
        ...artist,
        isFollowing: false,
        followerCount: 0
      })) || [];

      if (page === 0) {
        setDisplayedArtists(artistsWithFollowStatus);
        setCurrentPage(0);
      } else {
        setDisplayedArtists(prev => [...prev, ...artistsWithFollowStatus]);
        setCurrentPage(page);
      }

      setHasMore(artists?.length === BATCH_SIZE);
      
    } catch (error) {
      console.error('Error loading artists:', error);
      if (page === 0) {
        setDisplayedArtists([]);
      }
      
      toast({
        title: "Loading Error",
        description: "Failed to load artists. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  }, [toast]);
    
  // Initial load
  useEffect(() => {
    loadArtists(0, true);
  }, [loadArtists]);

  // Infinite scroll observer
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadArtists(currentPage + 1, false);
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [hasMore, isLoadingMore, isLoading, currentPage, loadArtists]);

  // Get all unique genres from displayed artists
  const allGenres = ['all', ...new Set(displayedArtists.flatMap(artist => artist.genre || []))];

  // Filter artists based on search and genre
  const filteredArtists = displayedArtists.filter(artist => {
    const matchesSearch = artist.artist_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         artist.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         artist.biography?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedGenre === 'all') return matchesSearch;
    
    return matchesSearch && artist.genre && artist.genre.includes(selectedGenre);
  });

  // Handle follow change
  const handleFollowChange = useCallback((artistId: string, isFollowing: boolean) => {
    if (!user?.id) return;
    
    setDisplayedArtists(prev => 
      prev.map(artist => 
        artist.id === artistId 
          ? { ...artist, isFollowing, followerCount: artist.followerCount + (isFollowing ? 1 : -1) }
          : artist
      )
    );
    
    optimizedArtistService.updateFollowStatus(user.id, artistId, isFollowing);
  }, [user?.id]);

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <Navbar />
      
      <main className="flex-grow pt-20">
        {/* Hero Section - App Focused */}
        <section className="relative py-16 px-4 overflow-hidden">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-purple-600/5 to-transparent" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/20 rounded-full blur-[120px]" />
          
          <div className="relative max-w-6xl mx-auto text-center">
            {/* App Download CTA */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-full mb-6"
            >
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300">Download the MusiStash app for the full experience</span>
              <Sparkles className="w-4 h-4 text-blue-400" />
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-bold mb-4"
            >
              <span className="text-white">Discover </span>
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                Rising Artists
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-8"
            >
              Connect with emerging talent, invest in their journey, and be part of their success story.
            </motion.p>

            {/* Stats Row */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex justify-center gap-8 md:gap-16 mb-10"
            >
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{displayedArtists.length}+</div>
                <div className="text-sm text-gray-500">Artists</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">1.7M+</div>
                <div className="text-sm text-gray-500">Streams</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">500+</div>
                <div className="text-sm text-gray-500">Investors</div>
              </div>
            </motion.div>

            {/* Search Bar - Prominent */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="max-w-xl mx-auto mb-6"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search artists by name or genre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 py-6 bg-white/5 border-white/10 text-white placeholder-gray-500 rounded-2xl text-lg focus:border-blue-500/50 focus:ring-blue-500/20"
                />
              </div>
            </motion.div>

            {/* Genre Pills */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap justify-center gap-2"
            >
              {allGenres.slice(0, 8).map((genre) => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    selectedGenre === genre 
                      ? "bg-blue-500 text-white shadow-lg shadow-blue-500/25" 
                      : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10"
                  }`}
                >
                  {genre === 'all' ? 'All Genres' : genre}
                </button>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Artists Grid Section */}
        <section className="px-4 pb-20 max-w-7xl mx-auto">
          {/* Results Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xl font-semibold text-white">
                {searchTerm || selectedGenre !== 'all' 
                  ? `${filteredArtists.length} Results` 
                  : 'Featured Artists'}
              </h2>
              <p className="text-sm text-gray-500">
                {isRefreshing ? 'Updating...' : `Showing ${filteredArtists.length} artists`}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => loadArtists(0, false)}
              disabled={isRefreshing}
              className="text-gray-400 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Artists Grid */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {/* Skeleton Cards for fast perceived loading */}
                {[...Array(8)].map((_, i) => (
                  <ArtistCardSkeleton key={i} />
                ))}
              </motion.div>
            ) : filteredArtists.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="w-20 h-20 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
                  <Music className="h-10 w-10 text-gray-600" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">No artists found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your search or explore all genres</p>
                <Button 
                  onClick={() => { setSearchTerm(''); setSelectedGenre('all'); }}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Clear Filters
                </Button>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {filteredArtists.map((artist, index) => (
                  <motion.div
                    key={artist.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.05, 0.3) }}
                  >
                    <ArtistProfileCard 
                      artist={artist} 
                      showFollowButton={true}
                      onFollowChange={handleFollowChange}
                      className="w-full h-full"
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Infinite Scroll Trigger */}
          {hasMore && !isLoading && (
            <div 
              ref={loadMoreRef} 
              className="flex justify-center py-10"
            >
              {isLoadingMore && (
                <div className="flex items-center gap-3 text-gray-400">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Loading more artists...</span>
                </div>
              )}
            </div>
          )}

          {/* End of List */}
          {!hasMore && displayedArtists.length > 0 && (
            <div className="text-center py-10 border-t border-white/5 mt-10">
              <p className="text-gray-500">You've seen all {displayedArtists.length} artists</p>
              <p className="text-sm text-gray-600 mt-1">More artists joining every day!</p>
            </div>
          )}
        </section>

        {/* App Download CTA Section */}
        <section className="py-16 px-4 bg-gradient-to-t from-blue-950/30 to-transparent">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Get the Full Experience
              </h2>
              <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                Download the MusiStash app to invest in artists, access exclusive content, and connect directly with your favorite creators.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="bg-white text-black hover:bg-gray-100 px-8 py-6 text-lg rounded-xl">
                  <Smartphone className="mr-2 h-5 w-5" />
                  Download App
                </Button>
                <Link to="/ai-tools">
                  <Button variant="outline" className="border-blue-500 text-blue-400 hover:bg-blue-500/10 px-8 py-6 text-lg rounded-xl">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Try AI Tools
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BrowseArtists;

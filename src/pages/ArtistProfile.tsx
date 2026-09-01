import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { artistProfileService } from '@/services/artistProfileService';
import { EfficientArtistProfileService } from '@/services/efficientArtistProfileService';
import { followingService } from '@/services/followingService';
import { supabaseService } from '@/services/supabaseService';
import { useAuth } from '@/hooks/useAuth';
import { 
  Music, Users, Sparkles, ArrowLeft, Share2, Heart, Play,
  ExternalLink, Headphones, TrendingUp, Calendar, Star,
  Youtube, Instagram, Globe, ChevronRight, Verified
} from 'lucide-react';
import { formatLargeNumber } from '@/lib/utils';
import spotifyService from '@/services/spotify';
import { motion, AnimatePresence } from 'framer-motion';

const ArtistProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [artist, setArtist] = useState<any>(null);
  const [artistProjects, setArtistProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [spotifyArtist, setSpotifyArtist] = useState<any>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [activeTab, setActiveTab] = useState('about');
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) {
          setArtist(null);
          setIsLoading(false);
          return;
        }

        const efficientService = new EfficientArtistProfileService();
        let foundProfile = await efficientService.getProfileById(id);
        
        if (foundProfile && foundProfile.status === 'approved') {
          const artistData = {
            id: foundProfile.id,
            name: foundProfile.artist_name || 'Unknown Artist',
            avatar: foundProfile.profile_photo || '/assets/logo-cricle.png',
            bio: foundProfile.bio || 'No bio available',
            biography: foundProfile.biography || foundProfile.bio || '',
            genres: Array.isArray(foundProfile.genre) ? foundProfile.genre : [],
            verified: foundProfile.is_verified || false,
            successRate: foundProfile.success_rate || 75,
            musical_style: foundProfile.musical_style || '',
            influences: foundProfile.influences || '',
            career_highlights: foundProfile.career_highlights || [],
            social_links: foundProfile.social_links || {},
            is_band: foundProfile.is_band || false,
            band_members: foundProfile.band_members || [],
            band_type: foundProfile.band_type || '',
            monthly_listeners: foundProfile.monthly_listeners || 0,
            total_streams: foundProfile.total_streams || 0,
            future_releases: foundProfile.future_releases || [],
            spotify_artist_id: foundProfile.spotify_artist_id || '',
            spotify_embed_urls: foundProfile.spotify_embed_urls || [],
            spotify_data: foundProfile.spotify_data || {},
            banner_photo: foundProfile.banner_photo || ''
          };
          
          setArtist(artistData);
          
          // Load projects in background
          supabaseService.getProjectsByArtist(foundProfile.id)
            .then(projects => {
              const filtered = projects
                .filter(p => p.status !== 'cancelled')
                .map(p => ({
                  id: p.id,
                  title: p.title || 'Untitled',
                  description: p.description || '',
                  bannerImage: p.banner_image || '',
                  fundingGoal: Number(p.funding_goal) || 0,
                  currentFunding: 0,
                  status: p.status
                }));
              setArtistProjects(filtered);
            })
            .catch(() => setArtistProjects([]));
          
          // Load follower data
          followingService.getFollowerCount(foundProfile.id)
            .then(setFollowersCount)
            .catch(() => setFollowersCount(0));
          
          if (user && isAuthenticated) {
            followingService.isFollowing(user.id, foundProfile.id)
              .then(setIsFollowing)
              .catch(() => setIsFollowing(false));
          }
          
          // Load Spotify data
          if (artistData.spotify_artist_id) {
            spotifyService.getArtist(artistData.spotify_artist_id)
              .then(setSpotifyArtist)
              .catch(() => {});
          } else if (artistData.name) {
            spotifyService.searchArtist(artistData.name)
              .then(setSpotifyArtist)
              .catch(() => {});
          }
        } else {
          setArtist(null);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching artist:', error);
        setArtist(null);
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [id, user, isAuthenticated]);
  
  const handleFollow = async () => {
    if (!user || !isAuthenticated) {
      navigate('/login');
      return;
    }
    
    const newState = !isFollowing;
    setIsFollowing(newState);
    setFollowersCount(prev => prev + (newState ? 1 : -1));
    
    try {
      if (newState) {
        await followingService.followArtist(
          user.id,
          { name: user.name, avatar: user.avatar },
          artist.id,
          { name: artist.name, avatar: artist.avatar }
        );
      } else {
        await followingService.unfollowArtist(user.id, artist.id);
      }
    } catch (error) {
      setIsFollowing(!newState);
      setFollowersCount(prev => prev + (newState ? -1 : 1));
    }
  };

  const handleShare = async () => {
    try {
      const shareData = {
        title: `Check out ${artist.name} on MusiStash!`,
        text: `Discover ${artist.name}'s music on MusiStash`,
        url: window.location.href,
      };
      
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
      }
    } catch (error) {}
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
            <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-gray-400">Loading artist...</p>
        </motion.div>
      </div>
    );
  }

  // Not Found State
  if (!artist) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
              <Music className="w-10 h-10 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Artist Not Found</h2>
            <p className="text-gray-500 mb-6">This artist doesn't exist or has been removed.</p>
            <Link to="/browse-artists">
              <Button className="bg-blue-600 hover:bg-blue-700">Browse Artists</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const spotifyFollowers = spotifyArtist?.followers?.total || artist.spotify_data?.followers || 0;
  const popularity = spotifyArtist?.popularity || artist.successRate || 0;

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative">
          {/* Banner */}
          <div className="h-64 md:h-80 relative overflow-hidden">
            {artist.banner_photo && artist.banner_photo !== '/placeholder.svg' ? (
              <img 
                src={artist.banner_photo} 
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div 
                className="w-full h-full"
                style={{
                  background: `linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)`
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
          </div>
          
          {/* Profile Info Overlay */}
          <div className="relative max-w-6xl mx-auto px-4 -mt-32">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
              {/* Avatar */}
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-32 h-32 md:w-40 md:h-40 rounded-2xl border-4 border-black overflow-hidden bg-gray-800 shadow-2xl"
              >
                <img 
                  src={spotifyArtist?.images?.[0]?.url || artist.avatar} 
                  alt={artist.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>
              
              {/* Info */}
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-3xl md:text-4xl font-bold text-white"
                  >
                    {artist.name}
                  </motion.h1>
                  {artist.verified && (
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Verified className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                
                {/* Genres */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="flex flex-wrap gap-2 mb-4"
                >
                  {(spotifyArtist?.genres || artist.genres)?.slice(0, 4).map((genre: string, i: number) => (
                    <span 
                      key={i}
                      className="px-3 py-1 text-sm bg-white/10 text-gray-300 rounded-full"
                    >
                      {genre}
                    </span>
                  ))}
                </motion.div>
                
                {/* Stats Row */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex flex-wrap gap-6 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-400" />
                    <span className="text-white font-semibold">{formatLargeNumber(spotifyFollowers)}</span>
                    <span className="text-gray-500">Spotify</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-green-400" />
                    <span className="text-white font-semibold">{formatLargeNumber(artist.total_streams)}</span>
                    <span className="text-gray-500">Streams</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-400" />
                    <span className="text-white font-semibold">{formatLargeNumber(followersCount)}</span>
                    <span className="text-gray-500">Fans</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                    <span className="text-white font-semibold">{popularity}%</span>
                    <span className="text-gray-500">Popularity</span>
                  </div>
                </motion.div>
              </div>
              
              {/* Action Buttons */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex gap-3 pb-4"
              >
                {user?.id !== artist.id && (
                  <Button 
                    onClick={handleFollow}
                    className={`px-6 ${
                      isFollowing 
                        ? 'bg-white/10 text-white hover:bg-red-500/20 hover:text-red-400' 
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    <Heart className={`w-4 h-4 mr-2 ${isFollowing ? 'fill-current' : ''}`} />
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  onClick={handleShare}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Social Links Bar */}
        {(artist.social_links?.spotify || artist.social_links?.youtube || artist.social_links?.instagram) && (
          <section className="max-w-6xl mx-auto px-4 py-6">
            <div className="flex flex-wrap gap-3">
              {artist.social_links?.spotify && (
                <a href={artist.social_links.spotify} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" className="bg-green-600 hover:bg-green-500 text-white rounded-full">
                    <Play className="w-4 h-4 mr-2 fill-current" />
                    Play on Spotify
                  </Button>
                </a>
              )}
              {artist.social_links?.youtube && (
                <a href={artist.social_links.youtube} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-full">
                    <Youtube className="w-4 h-4 mr-2" />
                    YouTube
                  </Button>
                </a>
              )}
              {artist.social_links?.instagram && (
                <a href={artist.social_links.instagram} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="border-pink-500/50 text-pink-400 hover:bg-pink-500/10 rounded-full">
                    <Instagram className="w-4 h-4 mr-2" />
                    Instagram
                  </Button>
                </a>
              )}
            </div>
          </section>
        )}

        {/* Tabs Navigation */}
        <section className="max-w-6xl mx-auto px-4 py-4 border-b border-white/10">
          <div className="flex gap-1">
            {['about', 'music', 'projects'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === tab 
                    ? 'bg-white/10 text-white' 
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </section>

        {/* Tab Content */}
        <section className="max-w-6xl mx-auto px-4 py-8">
          <AnimatePresence mode="wait">
            {activeTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                  {/* Bio */}
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full" />
                      About
                    </h3>
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {artist.biography || artist.bio || "No biography available."}
                    </p>
                  </div>

                  {/* Musical Style */}
                  {artist.musical_style && (
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full" />
                        Musical Style
                      </h3>
                      <p className="text-gray-300 leading-relaxed">{artist.musical_style}</p>
                    </div>
                  )}

                  {/* Influences */}
                  {artist.influences && (
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 bg-pink-500 rounded-full" />
                        Influences
                      </h3>
                      <p className="text-gray-300 leading-relaxed">{artist.influences}</p>
                    </div>
                  )}

                  {/* Career Highlights */}
                  {artist.career_highlights?.length > 0 && (
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                        Career Highlights
                      </h3>
                      <div className="space-y-4">
                        {artist.career_highlights.map((h: any, i: number) => (
                          <div key={i} className="flex gap-4 p-4 bg-white/5 rounded-xl">
                            <div className="text-sm font-bold text-yellow-400 bg-yellow-500/10 px-3 py-1 rounded-lg h-fit">
                              {h.year || h.date || 'N/A'}
                            </div>
                            <div>
                              <div className="font-medium text-white">{h.title || h.achievement}</div>
                              <p className="text-sm text-gray-400 mt-1">{h.description || h.details}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Stats Card */}
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                    <h3 className="text-lg font-semibold text-white mb-4">Stats</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-blue-400">{formatLargeNumber(spotifyFollowers)}</div>
                        <div className="text-xs text-gray-500">Spotify Followers</div>
                      </div>
                      <div className="text-center p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-green-400">{formatLargeNumber(artist.total_streams)}</div>
                        <div className="text-xs text-gray-500">Total Streams</div>
                      </div>
                      <div className="text-center p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-pink-400">{formatLargeNumber(followersCount)}</div>
                        <div className="text-xs text-gray-500">MusiStash Fans</div>
                      </div>
                      <div className="text-center p-4 bg-white/5 rounded-xl">
                        <div className="text-2xl font-bold text-purple-400">{popularity}%</div>
                        <div className="text-xs text-gray-500">Popularity</div>
                      </div>
                    </div>
                  </div>

                  {/* Band Members */}
                  {artist.is_band && artist.band_members?.length > 0 && (
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <h3 className="text-lg font-semibold text-white mb-4">Band Members</h3>
                      <div className="flex flex-wrap gap-2">
                        {artist.band_members.map((member: string, i: number) => (
                          <span key={i} className="px-3 py-1 bg-blue-500/10 text-blue-300 rounded-full text-sm">
                            {member}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upcoming Releases */}
                  {artist.future_releases?.length > 0 && (
                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                      <h3 className="text-lg font-semibold text-white mb-4">Upcoming</h3>
                      <div className="space-y-3">
                        {artist.future_releases.map((r: any, i: number) => (
                          <div key={i} className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-blue-500/20">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-white">{r.title}</span>
                              <Badge variant="secondary" className="bg-blue-500/20 text-blue-300 text-xs">
                                {r.type}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <Calendar className="w-3 h-3" />
                              {new Date(r.releaseDate).toLocaleDateString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'music' && (
              <motion.div
                key="music"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {artist.spotify_embed_urls?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {artist.spotify_embed_urls.map((trackData: string, i: number) => {
                      let track: any = {};
                      try { track = JSON.parse(trackData); } catch { track = { name: `Track ${i + 1}`, url: trackData }; }
                      
                      return (
                        <div key={i} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5 hover:border-green-500/30 transition-colors">
                          <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-white truncate">{track.name}</div>
                            <div className="text-sm text-gray-500">{track.album || 'Single'}</div>
                          </div>
                          <a href={track.url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" className="bg-green-600 hover:bg-green-500 text-white">
                              Listen
                            </Button>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
                      <Music className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-500">No tracks available</p>
                    {artist.social_links?.spotify && (
                      <a href={artist.social_links.spotify} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block">
                        <Button className="bg-green-600 hover:bg-green-500">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Listen on Spotify
                        </Button>
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'projects' && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {artistProjects.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {artistProjects.map((project) => (
                      <Link key={project.id} to={`/project/${project.id}`}>
                        <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/5 hover:border-blue-500/30 transition-all group">
                          <div className="h-40 bg-gradient-to-br from-blue-600 to-purple-600 relative overflow-hidden">
                            {project.bannerImage && (
                              <img src={project.bannerImage} alt="" className="w-full h-full object-cover" />
                            )}
                            <div className="absolute inset-0 bg-black/40" />
                            <div className="absolute bottom-4 left-4 right-4">
                              <Badge className="bg-blue-500 text-white">{project.status}</Badge>
                            </div>
                          </div>
                          <div className="p-4">
                            <h4 className="font-semibold text-white group-hover:text-blue-400 transition-colors">{project.title}</h4>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{project.description}</p>
                            <div className="flex items-center justify-between mt-4">
                              <span className="text-sm text-gray-400">Goal: ${project.fundingGoal.toLocaleString()}</span>
                              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
                      <Star className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-500 mb-4">No active projects</p>
                    <Link to="/browse-artists">
                      <Button variant="outline" className="border-white/20 text-white">
                        Explore Other Artists
                      </Button>
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Back Button - Fixed */}
        <button
          onClick={() => navigate('/browse-artists')}
          className="fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-lg border border-white/20 rounded-full text-white hover:bg-white/20 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </main>
      
      <Footer />
    </div>
  );
};

export default ArtistProfile;

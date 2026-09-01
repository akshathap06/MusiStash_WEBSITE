import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { dashboardService } from '@/services/dashboardService';
import { artistProfileService } from '@/services/artistProfileService';
import { followingService } from '@/services/followingService';
import { 
  Music, User, Users, Heart, X, Smartphone, Sparkles, 
  Download, Brain, Target, MessageSquare, TrendingUp, 
  ChevronRight, Star, Zap, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [followingCount, setFollowingCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [recentFollowing, setRecentFollowing] = useState<any[]>([]);
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (user) {
        try {
          const dashboardData = await dashboardService.getDashboardData(user.id);
          setUserProfile(dashboardData.userProfile);
          setFollowingCount(dashboardData.followingCount);
          setFollowersCount(dashboardData.followersCount);
        } catch (error) {
          console.error('Error loading user profile:', error);
          setUserProfile(null);
        } finally {
          setProfileLoading(false);
        }
      }
    };
    
    loadUserProfile();
  }, [user]);
  
  if (isLoading || !user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-black">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
            <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <div className="text-lg text-gray-400">Loading your dashboard...</div>
        </motion.div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col min-h-screen bg-black">
      <Navbar />
      
      <main className="flex-1 pt-20">
        {/* Hero Section - Welcome + App Push */}
        <section className="relative py-12 px-4 overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-purple-600/5 to-transparent" />
          <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-purple-500/10 rounded-full blur-[120px]" />
          
          <div className="relative max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              {/* Left - Welcome */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 p-[2px]">
                    <img
                      className="w-full h-full rounded-2xl object-cover bg-gray-900"
                      src={user.avatar || '/placeholder.svg'}
                      alt={user.name}
                    />
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">
                      Welcome back, {user.name.split(' ')[0]}!
                    </h1>
                    <p className="text-gray-400">Manage your music journey</p>
                  </div>
                </div>
                
                {/* Quick Stats */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => setShowFollowingModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <Heart className="w-4 h-4 text-pink-400" />
                    <span className="text-white font-medium">{followingCount}</span>
                    <span className="text-gray-500">Following</span>
                  </button>
                  {userProfile && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span className="text-white font-medium">{followersCount}</span>
                      <span className="text-gray-500">Followers</span>
                    </div>
                  )}
                </div>
              </motion.div>
              
              {/* Right - App Download CTA */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-2xl p-6 max-w-sm"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Get the App</h3>
                    <p className="text-xs text-gray-400">Full experience on mobile</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-4">
                  Invest in artists, access exclusive content, and manage your portfolio on the go.
                </p>
                <Button className="w-full bg-white text-black hover:bg-gray-100">
                  <Download className="w-4 h-4 mr-2" />
                  Download MusiStash
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="px-4 py-8 max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/browse-artists">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-pink-500/10 to-orange-500/10 border border-pink-500/20 rounded-2xl p-5 cursor-pointer group"
              >
                <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Music className="w-5 h-5 text-pink-400" />
                </div>
                <h3 className="font-semibold text-white mb-1">Browse Artists</h3>
                <p className="text-xs text-gray-500">Discover new talent</p>
              </motion.div>
            </Link>
            
            <Link to="/ai-tools">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-5 cursor-pointer group"
              >
                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Brain className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="font-semibold text-white mb-1">AI Tools</h3>
                <p className="text-xs text-gray-500">Analyze & discover</p>
              </motion.div>
            </Link>
            
            <Link to={userProfile ? "/view-artist-profile" : "/create-artist-profile"}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-2xl p-5 cursor-pointer group"
              >
                <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <User className="w-5 h-5 text-purple-400" />
                </div>
                <h3 className="font-semibold text-white mb-1">
                  {userProfile ? "Your Profile" : "Become Artist"}
                </h3>
                <p className="text-xs text-gray-500">
                  {userProfile ? "View & edit" : "Create profile"}
                </p>
              </motion.div>
            </Link>
            
            <Link to="/agentic-manager">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-2xl p-5 cursor-pointer group"
              >
                <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Zap className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="font-semibold text-white mb-1">AI Manager</h3>
                <p className="text-xs text-gray-500">Career insights</p>
              </motion.div>
            </Link>
          </div>
        </section>

        {/* AI Tools Showcase */}
        <section className="px-4 py-8 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">AI-Powered Tools</h2>
              <p className="text-sm text-gray-500">Supercharge your music career</p>
            </div>
            <Link to="/ai-tools">
              <Button variant="ghost" className="text-blue-400 hover:text-blue-300">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 hover:border-blue-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Artist Analysis</h3>
                  <p className="text-xs text-gray-500">Commercial potential</p>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Compare artists, find similar sounds, and gauge market potential with AI.
              </p>
              <Link to="/ai-tools">
                <Button size="sm" className="w-full bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30">
                  Try Now
                </Button>
              </Link>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 hover:border-green-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Venue Finder</h3>
                  <p className="text-xs text-gray-500">Book your next show</p>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Discover venues in your area that match your genre and audience size.
              </p>
              <Link to="/ai-tools">
                <Button size="sm" className="w-full bg-green-600/20 text-green-400 border border-green-500/30 hover:bg-green-600/30">
                  Find Venues
                </Button>
              </Link>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-gray-900/50 border border-white/5 rounded-2xl p-6 hover:border-purple-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Email Generator</h3>
                  <p className="text-xs text-gray-500">Professional outreach</p>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Generate compelling pitch emails for venues, labels, and promoters.
              </p>
              <Link to="/ai-tools">
                <Button size="sm" className="w-full bg-purple-600/20 text-purple-400 border border-purple-500/30 hover:bg-purple-600/30">
                  Generate
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Featured Artists Preview */}
        <section className="px-4 py-8 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Trending Artists</h2>
              <p className="text-sm text-gray-500">Rising stars on MusiStash</p>
            </div>
            <Link to="/browse-artists">
              <Button variant="ghost" className="text-blue-400 hover:text-blue-300">
                See All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          <div className="bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 border border-white/10 rounded-2xl p-8 text-center">
            <div className="flex justify-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                <Star className="w-8 h-8 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Discover Emerging Talent</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Browse our curated selection of artists ready to make their mark in the industry.
            </p>
            <Link to="/browse-artists">
              <Button className="bg-white text-black hover:bg-gray-100 px-8">
                <Music className="w-4 h-4 mr-2" />
                Browse Artists
              </Button>
            </Link>
          </div>
        </section>

        {/* Mobile App CTA */}
        <section className="px-4 py-12 max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-8 md:p-12 relative overflow-hidden"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl" />
            </div>
            
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                  Take MusiStash Everywhere
                </h2>
                <p className="text-blue-100 max-w-md">
                  Download our mobile app to invest in artists, track your portfolio, and never miss an opportunity.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-6 text-lg rounded-xl">
                  <Smartphone className="mr-2 h-5 w-5" />
                  Download App
                </Button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
      
      {/* Following Modal */}
      <AnimatePresence>
        {showFollowingModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFollowingModal(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-gray-900 border border-white/10 rounded-2xl z-50 max-h-[80vh] overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-400" />
                  Following ({followingCount})
                </h3>
                <button
                  onClick={() => setShowFollowingModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="p-4 max-h-[60vh] overflow-y-auto">
                {recentFollowing.length > 0 ? (
                  <div className="space-y-3">
                    {recentFollowing.map((follow) => (
                      <div key={follow.artistId} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                        <div className="flex items-center gap-3">
                          <img
                            src={follow.artistAvatar}
                            alt={follow.artistName}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium text-white">{follow.artistName}</p>
                            <p className="text-xs text-gray-500">Following</p>
                          </div>
                        </div>
                        <Link to={`/artist/${follow.artistId}`}>
                          <Button variant="ghost" size="sm" className="text-blue-400">
                            View
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Users className="w-12 h-12 mx-auto text-gray-600 mb-3" />
                    <p className="text-gray-400 mb-2">Not following any artists yet</p>
                    <Link to="/browse-artists">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Discover Artists
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      <Footer />
    </div>
  );
};

export default Dashboard;

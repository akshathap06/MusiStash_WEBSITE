import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, TrendingUp, Users, ArrowRight, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import ArtistProfileCard from './ArtistProfileCard';
import { artistProfileService } from '@/services/artistProfileService';
import { supabaseService } from '@/services/supabaseService';
import type { Database } from '@/lib/supabase';

type ArtistProfile = Database['public']['Tables']['artist_profiles']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

const FeaturedSection = () => {
  const [featuredArtists, setFeaturedArtists] = useState<ArtistProfile[]>([]);
  const [activeProjects, setActiveProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [currentProjectIndex, setCurrentProjectIndex] = useState(0);

  useEffect(() => {
    const loadFeaturedArtists = async () => {
      try {
        setIsLoading(true);
        const allProfiles = await artistProfileService.getAllProfiles();
        // Get first 3 approved artists
        const approvedArtists = allProfiles.filter(profile => profile.status === 'approved').slice(0, 3);
        setFeaturedArtists(approvedArtists);
      } catch (error) {
        console.error('Error loading featured artists:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const loadActiveProjects = async () => {
      try {
        setIsLoadingProjects(true);
        console.log('FeaturedSection: Loading active projects from Supabase...');
        
        // Get active projects from Supabase ONLY - no fallback to mock data
        const projects = await supabaseService.getAllProjects();
        console.log('FeaturedSection: Found projects:', projects?.length || 0);
        
        if (projects && projects.length > 0) {
          // Filter for active projects
          const activeProjectsData = projects.filter(project => project.status === 'active');
          console.log('FeaturedSection: Active projects:', activeProjectsData);
          
          setActiveProjects(activeProjectsData);
        } else {
          // No projects in Supabase - show empty state
          console.log('FeaturedSection: No projects found in Supabase');
          setActiveProjects([]);
        }
      } catch (error) {
        console.error('Error loading active projects:', error);
        // Don't fall back to mock data - show empty state instead
        setActiveProjects([]);
      } finally {
        setIsLoadingProjects(false);
      }
    };

    loadFeaturedArtists();
    loadActiveProjects();
  }, []);

  // Helper function to calculate funding percentage
  const calculateFundingPercentage = (currentFunding: number, fundingGoal: number) => {
    return Math.min(100, Math.round((currentFunding / fundingGoal) * 100));
  };

  // Helper function to calculate days left
  const calculateDaysLeft = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  // Navigation functions
  const nextProject = () => {
    setCurrentProjectIndex((prev) => 
      prev === activeProjects.length - 1 ? 0 : prev + 1
    );
  };

  const prevProject = () => {
    setCurrentProjectIndex((prev) => 
      prev === 0 ? activeProjects.length - 1 : prev - 1
    );
  };

  const currentProject = activeProjects[currentProjectIndex];

  return (
    <div className="space-y-32">
      {/* Live Projects Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold mb-4 text-white">Live Projects</h2>
          <p className="text-gray-400 text-lg">
            Browse current projects seeking investment and be part of their success story
          </p>
        </div>

        {isLoadingProjects ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
              <p className="text-gray-400">Loading live projects...</p>
            </div>
          </div>
        ) : activeProjects.length > 0 ? (
          <div className="max-w-4xl mx-auto">
            {/* Project Carousel */}
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentProjectIndex}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  <Card className="overflow-hidden bg-[#1a1b26]/50 backdrop-blur-sm border-[#2a2b36] hover:border-blue-500/50 transition-all duration-300">
                    <div className="relative h-64 md:h-80">
                      <img 
                        src={currentProject.banner_image || '/placeholder.svg'} 
                        alt={currentProject.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/placeholder.svg';
                        }}
                      />
                      <Badge className="absolute top-3 right-3 bg-blue-500 text-white">
                        Active
                      </Badge>
                    </div>
                    
                    <div className="p-6">
                      <div className="mb-4">
                        <h3 className="text-xl font-semibold text-white mb-2">{currentProject.title}</h3>
                        <p className="text-sm text-gray-400 line-clamp-3">{currentProject.description}</p>
                      </div>

                      <div className="mb-6">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-white">${(currentProject.funding_goal || 0).toLocaleString()}</span>
                          <span className="text-blue-400">{currentProject.expected_roi || 0}% ROI</span>
                        </div>
                        <Progress 
                          value={calculateFundingPercentage(0, currentProject.funding_goal || 0)}
                          className="h-2 [&>div]:bg-blue-500 bg-gray-700"
                        />
                        <div className="flex justify-between text-xs mt-2">
                          <span className="text-gray-400">{calculateFundingPercentage(0, currentProject.funding_goal || 0)}% Funded</span>
                          <span className="text-gray-400">{calculateDaysLeft(currentProject.deadline || new Date().toISOString())} days left</span>
                        </div>
                      </div>

                      <div className="flex gap-2 mb-4">
                        {currentProject.genre && currentProject.genre.length > 0 ? (
                          currentProject.genre.slice(0, 3).map((genre, index) => (
                            <Badge 
                              key={index} 
                              variant="outline" 
                              className="bg-transparent border-gray-700 text-gray-400"
                            >
                              {genre}
                            </Badge>
                          ))
                        ) : (
                          <Badge 
                            variant="outline" 
                            className="bg-transparent border-gray-700 text-gray-400"
                          >
                            {currentProject.project_type || 'music'}
                          </Badge>
                        )}
                      </div>

                      <Link to={`/project/${currentProject.id}`} className="block">
                        <Button 
                          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
                        >
                          View Project
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </motion.div>
              </AnimatePresence>

              {/* Navigation Controls */}
              <div className="flex justify-between items-center mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevProject}
                  className="border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>

                {/* Project Indicators */}
                <div className="flex gap-2">
                  {activeProjects.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentProjectIndex(index)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentProjectIndex 
                          ? 'bg-blue-500' 
                          : 'bg-gray-600 hover:bg-gray-500'
                      }`}
                    />
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextProject}
                  className="border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>

              {/* Project Counter */}
              <div className="text-center mt-4">
                <span className="text-sm text-gray-400">
                  {currentProjectIndex + 1} of {activeProjects.length} projects
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-white mb-2">No Live Projects Available</h3>
              <p className="text-gray-400">Check back soon for new investment opportunities</p>
            </div>
          </div>
        )}

        <div className="text-center">
          <Link to="/discover-projects">
            <Button variant="outline" size="lg" className="border-blue-500/20 text-blue-400 hover:bg-blue-500/10">
              View All Projects →
            </Button>
          </Link>
        </div>
      </section>

      {/* Why Our AI Predictions Matter Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-white">Why Our AI Predictions Matter</h2>
          <p className="text-gray-400 text-lg">
            Data-driven insights that help you invest smarter in the next generation of artists
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-[#1a1b26]/50 backdrop-blur-sm border-[#2a2b36] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Smart Analysis</h3>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              Our AI analyzes audio features, market trends, and commercial patterns to predict an artist's potential for mainstream success.
            </p>
            <ul className="space-y-2">
              <li className="text-sm text-purple-400">• Audio feature analysis</li>
              <li className="text-sm text-purple-400">• Market trend tracking</li>
              <li className="text-sm text-purple-400">• Success pattern matching</li>
            </ul>
          </Card>

          <Card className="bg-[#1a1b26]/50 backdrop-blur-sm border-[#2a2b36] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Star className="h-5 w-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Resonance Score</h3>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              Get a clear percentage score showing how similar an artist's sound is to proven commercially successful artists.
            </p>
            <ul className="space-y-2">
              <li className="text-sm text-purple-400">• Sound similarity analysis</li>
              <li className="text-sm text-purple-400">• Commercial success metrics</li>
              <li className="text-sm text-purple-400">• Genre-specific benchmarks</li>
            </ul>
          </Card>

          <Card className="bg-[#1a1b26]/50 backdrop-blur-sm border-[#2a2b36] p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <h3 className="text-lg font-semibold text-white">Investment Edge</h3>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              Make informed investment decisions based on data, not just gut feeling. Reduce risk and maximize potential returns.
            </p>
            <ul className="space-y-2">
              <li className="text-sm text-purple-400">• Risk assessment</li>
              <li className="text-sm text-purple-400">• Return potential analysis</li>
              <li className="text-sm text-purple-400">• Market opportunity insights</li>
            </ul>
          </Card>
        </div>

        <div className="text-center">
          <Button 
            className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600"
          >
            Learn More About Our AI →
          </Button>
        </div>
      </section>

      {/* Featured Artists Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-white">Featured Artists</h2>
          <p className="text-gray-400 text-lg">
            Discover trending artists already using Musi$tash to connect with fans and fund their projects
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-800/50 rounded-2xl h-96"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {featuredArtists.map((artist) => (
              <motion.div
                key={artist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <ArtistProfileCard 
                  artist={artist}
                  showFollowButton={true}
                  className="w-full"
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Explore All Artists Button */}
        <div className="flex justify-center mb-32">
          <Link to="/artists" className="inline-flex items-center px-6 py-3 text-sm font-medium text-white transition-colors bg-gradient-to-r from-blue-600 to-purple-600 rounded-full hover:from-blue-700 hover:to-purple-700">
            Explore All Artists
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default FeaturedSection; 
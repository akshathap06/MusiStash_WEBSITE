import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Eye, User, Music, CheckCircle, XCircle, FolderOpen, DollarSign, Building2 } from "lucide-react";
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { artistProfileService } from '@/services/artistProfileService';
import { optimizedArtistService } from '@/services/optimizedArtistService';
import { supabaseService } from '@/services/supabaseService';
import { supabase } from '@/lib/supabase';
import { siteViewsService } from '@/services/siteViewsService';
import type { Database } from '@/lib/supabase';

type ArtistProfile = Database['public']['Tables']['artist_profiles']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<ArtistProfile[]>([]);
  const [displayedProfiles, setDisplayedProfiles] = useState<ArtistProfile[]>([]);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreProfiles, setHasMoreProfiles] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [activeUserCount, setActiveUserCount] = useState<number>(0);
  const [currentYearViews, setCurrentYearViews] = useState<number>(0);

  const PROFILES_PER_PAGE = 5;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user && user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    loadProfiles(true, 0);
    loadProjects();
    loadActiveUsers();
    loadCurrentYearViews();
  }, [user, isAuthenticated, isLoading, navigate]);

  const loadProfiles = async (reset = false, page = 0) => {
    if (reset) {
      setIsLoadingProfiles(true);
      setCurrentPage(0);
      setDisplayedProfiles([]);
      setHasMoreProfiles(true);
    } else {
      setLoadingMore(true);
    }

    try {
      console.log(`Loading profiles page ${page}...`);
      
      // Direct Supabase query - load 3 at a time for super fast loading
      const offset = page * 3;
      const { data: profileBatch, error } = await supabase
        .from('artist_profiles')
        .select(`
          id,
          user_id,
          artist_name,
          email,
          profile_photo,
          banner_photo,
          bio,
          biography,
          genre,
          location,
          social_links,
          career_highlights,
          musical_style,
          influences,
          status,
          is_verified,
          monthly_listeners,
          total_streams,
          spotify_followers,
          spotify_data,
          created_at,
          updated_at,
          card_gradient_start,
          card_gradient_middle,
          card_gradient_end,
          accent_color,
          text_color
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + 2); // Load 3 at a time (0-2 = 3 items)

      if (error) {
        console.error('Error loading profiles:', error);
        throw error;
      }

      const profiles = (profileBatch || []) as unknown as ArtistProfile[];
      
      if (reset) {
        setDisplayedProfiles(profiles);
        setCurrentPage(0);
      } else {
        setDisplayedProfiles(prev => [...prev, ...profiles]);
        setCurrentPage(page);
      }
      
      setHasMoreProfiles(profiles.length === 3);
      
      console.log(`✅ Loaded ${profiles.length} profiles for page ${page}`);
      
    } catch (error) {
      console.error('Error loading profiles:', error);
      toast({
        title: "Error",
        description: "Failed to load artist profiles. Please refresh the page.",
        variant: "destructive"
      });
      
      if (reset) {
        setDisplayedProfiles([]);
        setHasMoreProfiles(false);
      }
    } finally {
      setIsLoadingProfiles(false);
      setLoadingMore(false);
    }
  };

  const loadMoreProfiles = () => {
    if (!loadingMore && hasMoreProfiles) {
      loadProfiles(false, currentPage + 1);
    }
  };

  const loadProjects = async () => {
    setIsLoadingProjects(true);
    try {
      const allProjects = await supabaseService.getAllProjects(true); // Include all projects for admin review
      setProjects(allProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast({
        title: "Error",
        description: "Failed to load projects",
        variant: "destructive"
      });
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const loadActiveUsers = async () => {
    try {
      const count = await supabaseService.getActiveUserCount(30);
      setActiveUserCount(count);
    } catch (error) {
      setActiveUserCount(0);
    }
  };

  const loadCurrentYearViews = async () => {
    try {
      const views = await siteViewsService.getCurrentYearViews();
      setCurrentYearViews(views);
    } catch (error) {
      setCurrentYearViews(0);
    }
  };

  const handleDeleteProfile = async (profileId: string, artistName: string) => {
    if (!confirm(`Are you sure you want to delete the profile for "${artistName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const success = await artistProfileService.deleteProfile(profileId);
      
      if (success) {
        // Reload profiles
        loadProfiles(true, 0);
        
        toast({
          title: "Success",
          description: `Profile for "${artistName}" has been deleted`,
        });
      } else {
        throw new Error('Profile not found');
      }
    } catch (error) {
      console.error('Error deleting profile:', error);
      toast({
        title: "Error",
        description: "Failed to delete profile",
        variant: "destructive"
      });
    }
  };

  const handleApproveProfile = async (profileId: string, artistName: string) => {
    if (!confirm(`Are you sure you want to approve the profile for "${artistName}"?`)) {
      return;
    }

    try {
      const approvedProfile = await artistProfileService.approveProfile(profileId, user!.id);
      
      if (approvedProfile) {
        // Reload profiles
        loadProfiles(true, 0);
        
        toast({
          title: "Success",
          description: `Profile for "${artistName}" has been approved`,
        });
      } else {
        throw new Error('Profile not found');
      }
    } catch (error) {
      console.error('Error approving profile:', error);
      toast({
        title: "Error",
        description: "Failed to approve profile",
        variant: "destructive"
      });
    }
  };

  const handleRejectProfile = async (profileId: string, artistName: string) => {
    if (!confirm(`Are you sure you want to reject the profile for "${artistName}"?`)) {
      return;
    }

    try {
      const rejectedProfile = await artistProfileService.rejectProfile(profileId, user!.id);
      
      if (rejectedProfile) {
        // Reload profiles
        loadProfiles(true, 0);
        
        toast({
          title: "Success",
          description: `Profile for "${artistName}" has been rejected`,
        });
      } else {
        throw new Error('Profile not found');
      }
    } catch (error) {
      console.error('Error rejecting profile:', error);
      toast({
        title: "Error",
        description: "Failed to reject profile",
        variant: "destructive"
      });
    }
  };

  const handleApproveProject = async (projectId: string, projectTitle: string) => {
    if (!confirm(`Are you sure you want to approve the project "${projectTitle}"?`)) {
      return;
    }

    try {
      const approvedProject = await supabaseService.approveProject(projectId, user!.id);
      
      if (approvedProject) {
        // Reload projects
        loadProjects();
        
        toast({
          title: "Success",
          description: `Project "${projectTitle}" has been approved`,
        });
      } else {
        throw new Error('Project not found');
      }
    } catch (error) {
      console.error('Error approving project:', error);
      toast({
        title: "Error",
        description: "Failed to approve project",
        variant: "destructive"
      });
    }
  };

  const handleRejectProject = async (projectId: string, projectTitle: string) => {
    if (!confirm(`Are you sure you want to reject the project "${projectTitle}"?`)) {
      return;
    }

    try {
      const rejectedProject = await supabaseService.rejectProject(projectId, user!.id);
      
      if (rejectedProject) {
        // Reload projects
        loadProjects();
        
        toast({
          title: "Success",
          description: `Project "${projectTitle}" has been rejected`,
        });
      } else {
        throw new Error('Project not found');
      }
    } catch (error) {
      console.error('Error rejecting project:', error);
      toast({
        title: "Error",
        description: "Failed to reject project",
        variant: "destructive"
      });
    }
  };

  const handleDeleteProject = async (projectId: string, projectTitle: string) => {
    if (!confirm(`Are you sure you want to delete the project "${projectTitle}"? This action cannot be undone and will also delete all related investments.`)) {
      return;
    }

    try {
      const success = await supabaseService.deleteProject(projectId);
      
      if (success) {
        // Reload projects
        loadProjects();
        
        toast({
          title: "Success",
          description: `Project "${projectTitle}" has been deleted`,
        });
      } else {
        throw new Error('Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive"
      });
    }
  };

  const handleViewProfile = (profileId: string) => {
    navigate(`/admin/profile/${profileId}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-red-500 to-purple-600 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white animate-bounce" />
          </div>
          <div className="text-xl font-semibold mb-2 text-white">Loading Admin Dashboard</div>
          <div className="text-gray-300">Please wait...</div>
        </div>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-red-500 to-purple-600 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="text-xl font-semibold mb-2 text-white">Access Denied</div>
          <div className="text-gray-300">You don't have permission to access this page.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <div className="flex-1 pt-20">
        <div className="container mx-auto py-8 px-4">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2 text-white">Admin Dashboard</h1>
              <p className="text-gray-200">Manage artist profiles and platform content</p>
            </div>

            {/* Navigation */}
            <div className="mb-8">
              <div className="flex flex-wrap gap-4">
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={() => navigate('/admin/service-providers')}
                >
                  <User className="w-4 h-4 mr-2" />
                  Service Providers
                </Button>
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={() => navigate('/admin')}
                >
                  <Music className="w-4 h-4 mr-2" />
                  Artist Profiles
                </Button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
              {/* Total Artist Profiles */}
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-white">
                      Total Artist Profiles
                    </CardTitle>
                    <div className="w-8 h-8 bg-blue-500/30 rounded-full flex items-center justify-center">
                      <Music className="w-4 h-4 text-blue-300" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{displayedProfiles.length}</div>
                  <p className="text-xs text-gray-200 mt-1">Active profiles on platform</p>
                </CardContent>
              </Card>

              {/* Verified Artists */}
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-white">
                      Verified Artists
                    </CardTitle>
                    <div className="w-8 h-8 bg-green-500/30 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-green-300" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {displayedProfiles.filter(p => p.is_verified).length}
                  </div>
                  <p className="text-xs text-gray-200 mt-1">Verified artist accounts</p>
                </CardContent>
              </Card>

              {/* Active Users */}
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-white">
                      Active Users
                    </CardTitle>
                    <div className="w-8 h-8 bg-yellow-500/30 rounded-full flex items-center justify-center">
                      <Eye className="w-4 h-4 text-yellow-300" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{activeUserCount}</div>
                  <p className="text-xs text-gray-200 mt-1">Users active in last 30 days</p>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-white">
                      Recent Activity
                    </CardTitle>
                    <div className="w-8 h-8 bg-purple-500/30 rounded-full flex items-center justify-center">
                      <Eye className="w-4 h-4 text-purple-300" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {displayedProfiles.filter(p => {
                      const createdAt = new Date(p.created_at);
                      const weekAgo = new Date();
                      weekAgo.setDate(weekAgo.getDate() - 7);
                      return createdAt > weekAgo;
                    }).length}
                  </div>
                  <p className="text-xs text-gray-200 mt-1">New profiles this week</p>
                </CardContent>
              </Card>

              {/* Site Views */}
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-white">
                      Site Views
                    </CardTitle>
                    <div className="w-8 h-8 bg-green-500/30 rounded-full flex items-center justify-center">
                      <Eye className="w-4 h-4 text-green-300" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {siteViewsService.formatViews(currentYearViews)}
                  </div>
                  <p className="text-xs text-gray-200 mt-1">Total views this year</p>
                </CardContent>
              </Card>

              {/* Service Providers */}
              <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-white">
                      Service Providers
                    </CardTitle>
                    <div className="w-8 h-8 bg-purple-500/30 rounded-full flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-purple-300" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {/* TODO: Add service providers count */}
                    0
                  </div>
                  <p className="text-xs text-gray-200 mt-1">Active service providers</p>
                </CardContent>
              </Card>
            </div>

            {/* Artist Profiles Table */}
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Artist Profiles</CardTitle>
                <CardDescription className="text-gray-200">Manage all artist profiles on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingProfiles ? (
                  <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : displayedProfiles.length === 0 ? (
                  <div className="text-center py-8">
                    <Music className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-200">No artist profiles found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-white/20">
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Artist</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Genre</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Location</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Status</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Created</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedProfiles && Array.isArray(displayedProfiles) ? displayedProfiles.map((profile) => (
                          <tr key={profile.id} className="border-b border-white/10 hover:bg-white/5">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <img
                                  src={profile.profile_photo || '/placeholder.svg'}
                                  alt={profile.artist_name || 'Artist'}
                                  className="w-10 h-10 rounded-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.src = '/placeholder.svg';
                                  }}
                                />
                                <div>
                                  <div className="font-medium text-white">{profile.artist_name || 'Unknown Artist'}</div>
                                  <div className="text-sm text-gray-200">{profile.email || 'No email'}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1">
                                {profile.genre && Array.isArray(profile.genre) ? profile.genre.map((g, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs bg-blue-500/20 text-blue-200 border-blue-500/30">
                                    {g}
                                  </Badge>
                                )) : (
                                  <Badge variant="secondary" className="text-xs bg-gray-500/20 text-gray-200 border-gray-500/30">
                                    No genres
                                  </Badge>
                                )}
                              </div>
                            </td>
                             <td className="py-3 px-4 text-gray-200">{profile.location || 'No location'}</td>
                            <td className="py-3 px-4">
                              <Badge 
                                variant={
                                  profile.status === 'approved' ? "default" : 
                                  profile.status === 'pending' ? "secondary" : "destructive"
                                }
                                className={
                                  profile.status === 'approved' ? "bg-green-500/30 text-green-200 border-green-500/40" :
                                  profile.status === 'pending' ? "bg-yellow-500/30 text-yellow-200 border-yellow-500/40" :
                                  "bg-red-500/30 text-red-200 border-red-500/40"
                                }
                              >
                                {profile.status === 'approved' ? "Approved" : 
                                 profile.status === 'pending' ? "Pending" : "Rejected"}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-gray-200">
                              {new Date(profile.created_at).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewProfile(profile.id)}
                                  className="h-8 w-8 p-0 border-white/20 text-white hover:bg-white/10"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                
                                {profile.status === 'pending' && (
                                  <>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleApproveProfile(profile.id, profile.artist_name)}
                                      className="h-8 w-8 p-0 text-green-300 hover:text-green-200 hover:bg-green-500/20 border-green-500/30"
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleRejectProfile(profile.id, profile.artist_name)}
                                      className="h-8 w-8 p-0 text-red-300 hover:text-red-200 hover:bg-red-500/20 border-red-500/30"
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                                
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteProfile(profile.id, profile.artist_name)}
                                  className="h-8 w-8 p-0 text-red-300 hover:text-red-200 hover:bg-red-500/20 border-red-500/30"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-gray-200">
                              No profiles available
                            </td>
                          </tr>
                        )}
                      </tbody>
                     </table>
                     
                     {/* Load More Button */}
                     {hasMoreProfiles && !isLoadingProfiles && (
                       <div className="flex justify-center mt-6">
                         <Button
                           onClick={loadMoreProfiles}
                           disabled={loadingMore}
                           className="bg-primary text-white hover:bg-primary/90"
                         >
                           {loadingMore ? (
                             <>
                               <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                               Loading more...
                             </>
                            ) : (
                              "Load Next 3 Artists"
                            )}
                         </Button>
                       </div>
                     )}
                   </div>
                 )}
               </CardContent>
             </Card>

            {/* Projects Table */}
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm mt-8">
              <CardHeader>
                <CardTitle className="text-white">Project Management</CardTitle>
                <CardDescription className="text-gray-200">Review and approve pending projects</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingProjects ? (
                  <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : projects.length === 0 ? (
                  <div className="text-center py-8">
                    <FolderOpen className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-200">No projects found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-white/20">
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Project</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Artist</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Type</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Funding Goal</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Status</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Created</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-white">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {projects && Array.isArray(projects) ? projects.map((project) => {
                          // Find the artist profile for this project
                          const artistProfile = profiles.find(p => p.id === project.artist_id);
                          
                          return (
                            <tr key={project.id} className="border-b border-white/10 hover:bg-white/5">
                              <td className="py-3 px-4">
                                <div>
                                  <div className="font-medium text-white">{project.title}</div>
                                  <div className="text-sm text-gray-200 line-clamp-2">{project.description}</div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="text-gray-200">
                                  {artistProfile ? artistProfile.artist_name : 'Unknown Artist'}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <Badge variant="outline" className="capitalize bg-purple-500/20 text-purple-200 border-purple-500/30">
                                  {project.project_type}
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center">
                                  <DollarSign className="w-4 h-4 text-green-300 mr-1" />
                                  <span className="text-gray-200">
                                    ${project.funding_goal?.toLocaleString() || '0'}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                {(() => {
                                  const getStatusConfig = (status: string) => {
                                    switch (status) {
                                      case 'active':
                                        return { variant: "default", className: "bg-green-500/30 text-green-200 border-green-500/40", label: "Active" };
                                      case 'draft':
                                        return { variant: "secondary", className: "bg-blue-500/30 text-blue-200 border-blue-500/40", label: "Draft" };
                                      case 'pending':
                                        return { variant: "secondary", className: "bg-yellow-500/30 text-yellow-200 border-yellow-500/40", label: "Pending" };
                                      case 'funded':
                                        return { variant: "default", className: "bg-green-500/30 text-green-200 border-green-500/40", label: "Funded" };
                                      case 'completed':
                                        return { variant: "default", className: "bg-green-500/30 text-green-200 border-green-500/40", label: "Completed" };
                                      case 'cancelled':
                                        return { variant: "destructive", className: "bg-red-500/30 text-red-200 border-red-500/40", label: "Cancelled" };
                                      default:
                                        return { variant: "destructive", className: "bg-red-500/30 text-red-200 border-red-500/40", label: "Rejected" };
                                    }
                                  };
                                  
                                  const config = getStatusConfig(project.status);
                                  
                                  return (
                                    <Badge variant={config.variant as any} className={config.className}>
                                      {config.label}
                                    </Badge>
                                  );
                                })()}
                              </td>
                              <td className="py-3 px-4 text-gray-200">
                                {new Date(project.created_at).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  {project.status === 'pending' && (
                                    <>
                                      <Button
                                        size="sm"
                                        onClick={() => handleApproveProject(project.id, project.title)}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                      >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Approve
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => handleRejectProject(project.id, project.title)}
                                      >
                                        <XCircle className="w-4 h-4 mr-1" />
                                        Reject
                                      </Button>
                                    </>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => navigate(`/project/${project.id}`)}
                                    className="h-8 w-8 p-0 border-white/20 text-white hover:bg-white/10"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDeleteProject(project.id, project.title)}
                                    className="h-8 w-8 p-0 text-red-300 hover:text-red-200 hover:bg-red-500/20 border-red-500/30"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        }) : (
                          <tr>
                            <td colSpan={7} className="text-center py-8 text-gray-200">
                              No projects available
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default AdminDashboard; 
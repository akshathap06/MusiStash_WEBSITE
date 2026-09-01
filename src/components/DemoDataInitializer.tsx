import { useEffect } from 'react';
import { supabaseService } from '@/services/supabaseService';

const DemoDataInitializer = () => {
  useEffect(() => {
    const initializeDemoData = async () => {
      try {
        // Test follow table access first
        const followTableAccess = await supabaseService.testFollowTableAccess();
        
        if (!followTableAccess) {
          return; // Silent fail if follow table isn't accessible
        }
        
        // Check if demo artists already exist and are approved
        const approvedProfiles = await supabaseService.getApprovedArtistProfiles();
        const demoArtistNames = ['Aria Luna', 'Nexus Rhythm', 'Echo Horizon'];
        const existingDemoArtists = approvedProfiles.filter(profile => 
          demoArtistNames.includes(profile.artist_name)
        );
        
        if (existingDemoArtists.length !== demoArtistNames.length) {
          // Create demo artists only if they don't exist
          await supabaseService.createDemoArtists();
        }
        
        // Populate demo artist mappings
        await supabaseService.populateDemoArtistMappings();
        
        // Check if demo projects were manually deleted
        const manuallyDeletedProjects = localStorage.getItem('manually_deleted_demo_projects');
        if (manuallyDeletedProjects) {
          return;
        }
        
        // Check if demo projects exist in database
        const allProjects = await supabaseService.getAllProjects();
        const demoProjectTitles = ['Lunar Echoes - Debut Album', 'Urban Perspectives - Mixtape', 'Endless Horizons - EP'];
        const existingDemoProjects = allProjects.filter(project => 
          demoProjectTitles.includes(project.title)
        );
        
        // If demo projects don't exist in database, mark them as manually deleted to prevent recreation
        if (existingDemoProjects.length === 0) {
          localStorage.setItem('manually_deleted_demo_projects', 'true');
          return;
        }
        
        // Then create demo projects (depends on artists existing)
        await supabaseService.createDemoProjects();
      } catch (error) {
        // Silent fail - don't break the app if demo data initialization fails
      }
    };

    // Initialize demo data when component mounts
    initializeDemoData();
  }, []);

  // This component doesn't render anything
  return null;
};

export default DemoDataInitializer; 
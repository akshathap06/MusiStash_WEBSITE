import { useEffect } from 'react';
import { siteViewsService } from '@/services/siteViewsService';

export const useSiteViews = () => {
  useEffect(() => {
    // Track page view when component mounts
    const trackPageView = async () => {
      try {
        await siteViewsService.incrementSiteViews();
      } catch (error) {
        console.error('Failed to track page view:', error);
      }
    };

    // Only track on client side
    if (typeof window !== 'undefined') {
      trackPageView();
    }
  }, []); // Empty dependency array means this runs once when component mounts
}; 
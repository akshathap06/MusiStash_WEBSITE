import { supabase } from '@/lib/supabase';

export interface SiteViewsData {
  success: boolean;
  total_views?: number;
  views?: Array<{
    id: string;
    year: number;
    total_views: number;
    last_updated: string;
    created_at: string;
  }>;
  error?: string;
}

class SiteViewsService {
  private static instance: SiteViewsService;
  private lastIncrementTime: number = 0;
  private readonly INCREMENT_COOLDOWN = 60000; // 1 minute cooldown

  private constructor() {}

  public static getInstance(): SiteViewsService {
    if (!SiteViewsService.instance) {
      SiteViewsService.instance = new SiteViewsService();
    }
    return SiteViewsService.instance;
  }

  /**
   * Increment site views (with cooldown to prevent spam)
   */
  async incrementSiteViews(): Promise<{ success: boolean; message?: string; error?: string }> {
    const now = Date.now();
    
    // Check if we're within the cooldown period
    if (now - this.lastIncrementTime < this.INCREMENT_COOLDOWN) {
      return { success: true, message: "View already counted recently" };
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}/api/site-views/increment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (result.success) {
        this.lastIncrementTime = now;
      }
      
      return result;
    } catch (error) {
      console.error('Error incrementing site views:', error);
      return { success: false, error: 'Failed to increment site views' };
    }
  }

  /**
   * Get current year's total views
   */
  async getCurrentYearViews(): Promise<number> {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}/api/site-views/current-year`);
      const result: SiteViewsData = await response.json();
      
      return result.success ? (result.total_views || 0) : 0;
    } catch (error) {
      console.error('Error getting current year views:', error);
      return 0;
    }
  }

  /**
   * Get all years' views data
   */
  async getAllYearsViews(): Promise<SiteViewsData> {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}/api/site-views/all-years`);
      const result: SiteViewsData = await response.json();
      
      return result;
    } catch (error) {
      console.error('Error getting all years views:', error);
      return { success: false, views: [] };
    }
  }

  /**
   * Format large numbers with K, M, B suffixes
   */
  formatViews(views: number): string {
    if (views >= 1000000000) {
      return `${(views / 1000000000).toFixed(1)}B`;
    } else if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  }
}

export const siteViewsService = SiteViewsService.getInstance(); 
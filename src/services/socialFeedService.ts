import { supabase } from '@/lib/supabase';

export interface Post {
  post_id: string;
  user_id: string;
  post_type: 'post' | 'service' | 'marketplace';
  title?: string;
  description?: string;
  content: any;
  media_urls: string[];
  tags: string[];
  price_min?: number;
  price_max?: number;
  timeline_days?: number;
  timeline_description?: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  user_name: string;
  user_avatar: string;
  user_type: string;
  is_verified: boolean;
  like_count: number;
  user_liked: boolean;
}

export interface CreatePostData {
  title?: string;
  description?: string;
  content?: any;
  media_urls?: string[];
  post_type?: 'post' | 'service' | 'marketplace';
  service_category?: string;
  price_min?: number;
  price_max?: number;
  timeline_days?: number;
  timeline_description?: string;
  tags?: string[];
}

export class SocialFeedService {
  /**
   * Get all posts with like information
   */
  async getFeedPosts(
    userId?: string,
    limit: number = 20,
    offset: number = 0,
    category?: string,
    maxPrice?: number
  ): Promise<Post[]> {
    try {
      const { data, error } = await supabase
        .rpc('get_posts_with_likes', {
          p_user_id: userId || null,
          p_limit: limit,
          p_offset: offset,
          p_category: category || null,
          p_max_price: maxPrice || null
        });

      if (error) {
        console.error('Error fetching feed posts:', error);
        if (error.code === 'PGRST202') {
          console.log('Database functions not ready, showing empty feed');
          return [];
        }
        return [];
      }

      console.log('📱 Loaded all public posts:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('Error in getFeedPosts:', error);
      return [];
    }
  }

  /**
   * Get personalized feed for a user (following + featured)
   */
  async getUserFeed(
    userId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Post[]> {
    try {
      const { data, error } = await supabase
        .rpc('get_user_feed', {
          p_user_id: userId,
          p_limit: limit,
          p_offset: offset
        });

      if (error) {
        console.error('Error fetching user feed:', error);
        // If the function doesn't exist, fallback to general posts
        if (error.code === 'PGRST202') {
          console.log('Database functions not set up yet. Falling back to general posts.');
          return this.getFeedPosts(userId, limit, offset);
        }
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserFeed:', error);
      return [];
    }
  }

  /**
   * Create a new post
   */
  async createPost(userId: string, postData: CreatePostData): Promise<string | null> {
    try {
      console.log('🚀 Creating post with data:', postData);

      const { data, error } = await supabase
        .rpc('create_post', {
          p_user_id: userId,
          p_title: postData.title || null,
          p_description: postData.description || null,
          p_content: postData.content || {},
          p_media_urls: postData.media_urls || [],
          p_post_type: postData.post_type || 'post',
          p_service_category: postData.service_category || null,
          p_price_min: postData.price_min || null,
          p_price_max: postData.price_max || null,
          p_timeline_days: postData.timeline_days || null,
          p_timeline_description: postData.timeline_description || null,
          p_tags: postData.tags || []
        });

      if (error) {
        console.error('Error creating post:', error);
        return null;
      }

      console.log('✅ Post created successfully:', data);
      return data;
    } catch (error) {
      console.error('Error in createPost:', error);
      return null;
    }
  }

  /**
   * Toggle like on a post
   */
  async togglePostLike(postId: string, userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .rpc('toggle_post_like', {
          p_post_id: postId,
          p_user_id: userId
        });

      if (error) {
        console.error('Error toggling post like:', error);
        return false;
      }

      return data;
    } catch (error) {
      console.error('Error in togglePostLike:', error);
      return false;
    }
  }

  /**
   * Get posts by type (post, service, marketplace)
   */
  async getPostsByType(
    postType: 'post' | 'service' | 'marketplace',
    userId?: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Post[]> {
    return this.getFeedPosts(userId, limit, offset, postType);
  }

  /**
   * Get marketplace posts (with pricing)
   */
  async getMarketplacePosts(
    userId?: string,
    limit: number = 20,
    offset: number = 0,
    maxPrice?: number
  ): Promise<Post[]> {
    return this.getFeedPosts(userId, limit, offset, 'marketplace', maxPrice);
  }

  /**
   * Get service posts
   */
  async getServicePosts(
    userId?: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Post[]> {
    return this.getFeedPosts(userId, limit, offset, 'service');
  }

  /**
   * Get regular social posts
   */
  async getSocialPosts(
    userId?: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Post[]> {
    return this.getFeedPosts(userId, limit, offset, 'post');
  }

  /**
   * Upload media files for posts
   */
  async uploadMedia(file: File, userId: string): Promise<string | null> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('post-media')
        .upload(fileName, file);

      if (error) {
        console.error('Error uploading media:', error);
        return null;
      }

      const { data: urlData } = supabase.storage
        .from('post-media')
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error) {
      console.error('Error in uploadMedia:', error);
      return null;
    }
  }

  /**
   * Delete a post
   */
  async deletePost(postId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting post:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in deletePost:', error);
      return false;
    }
  }

  /**
   * Update a post
   */
  async updatePost(
    postId: string,
    userId: string,
    updates: Partial<CreatePostData>
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('posts')
        .update(updates)
        .eq('id', postId)
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating post:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updatePost:', error);
      return false;
    }
  }
}

export const socialFeedService = new SocialFeedService();

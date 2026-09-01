import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Filter, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Post } from '@/components/ui/Post';
import { CreatePost } from '@/components/ui/CreatePost';
import { Post as PostType, socialFeedService } from '@/services/socialFeedService';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

interface SocialFeedProps {
  postType?: 'post' | 'service' | 'marketplace';
  showCreateButton?: boolean;
  className?: string;
}

export const SocialFeed: React.FC<SocialFeedProps> = ({ 
  postType = 'post',
  showCreateButton = true,
  className = ''
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<string>('');

  const loadPosts = useCallback(async (reset = false) => {
    try {
      const currentOffset = reset ? 0 : offset;
      const limit = 20;
      
      let newPosts: PostType[];
      
      if (postType === 'marketplace') {
        newPosts = await socialFeedService.getMarketplacePosts(
          user?.id,
          limit,
          currentOffset,
          maxPrice ? parseFloat(maxPrice) : undefined
        );
      } else if (postType === 'service') {
        newPosts = await socialFeedService.getServicePosts(
          user?.id,
          limit,
          currentOffset
        );
      } else {
        newPosts = await socialFeedService.getSocialPosts(
          user?.id,
          limit,
          currentOffset
        );
      }

      if (reset) {
        setPosts(newPosts);
        setOffset(limit);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
        setOffset(prev => prev + limit);
      }
      
      setHasMore(newPosts.length === limit);
    } catch (error) {
      console.error('Error loading posts:', error);
      toast({
        title: "Error",
        description: "Failed to load posts. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [postType, user?.id, offset, maxPrice, toast]);

  useEffect(() => {
    loadPosts(true);
  }, [postType, filterCategory, maxPrice]);

  const handleRefresh = () => {
    setRefreshing(true);
    setOffset(0);
    loadPosts(true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadPosts(false);
    }
  };

  const handlePostCreated = () => {
    setShowCreateModal(false);
    handleRefresh();
  };

  const handlePostDeleted = (postId: string) => {
    setPosts(prev => prev.filter(post => post.post_id !== postId));
    toast({
      title: "Success",
      description: "Post deleted successfully.",
    });
  };

  const handlePostEdited = (updatedPost: PostType) => {
    setPosts(prev => prev.map(post => 
      post.post_id === updatedPost.post_id ? updatedPost : post
    ));
    toast({
      title: "Success",
      description: "Post updated successfully.",
    });
  };

  const handleLikeToggle = (postId: string, liked: boolean) => {
    setPosts(prev => prev.map(post => 
      post.post_id === postId 
        ? { ...post, user_liked: liked, like_count: liked ? post.like_count + 1 : post.like_count - 1 }
        : post
    ));
  };

  const filteredPosts = posts.filter(post => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        post.description?.toLowerCase().includes(query) ||
        post.title?.toLowerCase().includes(query) ||
        post.tags.some(tag => tag.toLowerCase().includes(query)) ||
        post.user_name.toLowerCase().includes(query)
      );
    }
    return true;
  });

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Create Button and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {postType === 'marketplace' ? 'Marketplace' : 
             postType === 'service' ? 'Services' : 'Social Feed'}
          </h2>
          {showCreateButton && (
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Create {postType === 'marketplace' ? 'Listing' : postType === 'service' ? 'Service' : 'Post'}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <CreatePost
                  initialType={postType}
                  onPostCreated={handlePostCreated}
                  onClose={() => setShowCreateModal(false)}
                />
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {/* Search */}
          <Input
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 dark:bg-gray-700 dark:border-gray-600"
          />
          
          {/* Price Filter for Marketplace */}
          {postType === 'marketplace' && (
            <Input
              type="number"
              placeholder="Max price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full sm:w-32 dark:bg-gray-700 dark:border-gray-600"
            />
          )}
          
          {/* Refresh Button */}
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={refreshing}
            className="dark:border-gray-600 dark:text-gray-300"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {loading && posts.length === 0 ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 dark:text-gray-400 text-lg mb-2">
              No posts found
            </div>
            <p className="text-gray-400 dark:text-gray-500">
              {searchQuery ? 'Try adjusting your search terms' : 'Be the first to create a post!'}
            </p>
          </div>
        ) : (
          <>
            {filteredPosts.map((post) => (
              <Post
                key={post.post_id}
                post={post}
                onLikeToggle={handleLikeToggle}
                onDelete={handlePostDeleted}
                onEdit={handlePostEdited}
              />
            ))}
            
            {/* Load More Button */}
            {hasMore && (
              <div className="flex justify-center pt-6">
                <Button
                  variant="outline"
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="dark:border-gray-600 dark:text-gray-300"
                >
                  {loading ? 'Loading...' : 'Load More Posts'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

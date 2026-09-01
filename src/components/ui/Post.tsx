import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal, Tag, DollarSign, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Post as PostType } from '@/services/socialFeedService';
import { socialFeedService } from '@/services/socialFeedService';
import { useAuth } from '@/hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';

interface PostProps {
  post: PostType;
  onLikeToggle?: (postId: string, liked: boolean) => void;
  onDelete?: (postId: string) => void;
  onEdit?: (post: PostType) => void;
}

export const Post: React.FC<PostProps> = ({ 
  post, 
  onLikeToggle, 
  onDelete, 
  onEdit 
}) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.user_liked);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [isLiking, setIsLiking] = useState(false);

  const handleLikeToggle = async () => {
    if (!user || isLiking) return;
    
    setIsLiking(true);
    try {
      const newLikedState = await socialFeedService.togglePostLike(post.post_id, user.id);
      setIsLiked(newLikedState);
      setLikeCount(prev => newLikedState ? prev + 1 : prev - 1);
      
      if (onLikeToggle) {
        onLikeToggle(post.post_id, newLikedState);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(post.post_id);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(post);
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `$${(price / 1000000).toFixed(1)}M`;
    } else if (price >= 1000) {
      return `$${(price / 1000).toFixed(1)}K`;
    }
    return `$${price}`;
  };

  const isOwnPost = user?.id === post.user_id;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 mb-4 overflow-hidden">
      {/* Post Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.user_avatar} alt={post.user_name} />
            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
              {post.user_name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-900 dark:text-white">
                {post.user_name}
              </span>
              {post.is_verified && (
                <Badge variant="secondary" className="text-xs">
                  ✓ Verified
                </Badge>
              )}
              {post.user_type !== 'user' && (
                <Badge variant="outline" className="text-xs">
                  {post.user_type}
                </Badge>
              )}
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </span>
          </div>
        </div>
        
        {isOwnPost && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                Edit Post
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleDelete}
                className="text-red-600 dark:text-red-400"
              >
                Delete Post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Post Content */}
      <div className="p-4">
        {post.title && (
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {post.title}
          </h3>
        )}
        
        {post.description && (
          <p className="text-gray-700 dark:text-gray-300 mb-3">
            {post.description}
          </p>
        )}

        {/* Media */}
        {post.media_urls && post.media_urls.length > 0 && (
          <div className="mb-3">
            {post.media_urls.length === 1 ? (
              <img
                src={post.media_urls[0]}
                alt="Post media"
                className="w-full h-auto rounded-lg max-h-96 object-cover"
              />
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {post.media_urls.slice(0, 4).map((url, index) => (
                  <img
                    key={index}
                    src={url}
                    alt={`Post media ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Post Type Specific Info */}
        {post.post_type === 'marketplace' && (post.price_min || post.price_max) && (
          <div className="flex items-center space-x-2 mb-3">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {post.price_min && post.price_max 
                ? `${formatPrice(post.price_min)} - ${formatPrice(post.price_max)}`
                : post.price_min 
                  ? `From ${formatPrice(post.price_min)}`
                  : `Up to ${formatPrice(post.price_max!)}`
              }
            </span>
          </div>
        )}

        {post.post_type === 'service' && post.timeline_days && (
          <div className="flex items-center space-x-2 mb-3">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {post.timeline_days} days
            </span>
            {post.timeline_description && (
              <span className="text-sm text-gray-500 dark:text-gray-500">
                • {post.timeline_description}
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                <Tag className="h-3 w-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLikeToggle}
              disabled={isLiking}
              className={`flex items-center space-x-2 ${
                isLiked 
                  ? 'text-red-500 hover:text-red-600' 
                  : 'text-gray-500 hover:text-gray-600'
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{likeCount}</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex items-center space-x-2 text-gray-500 hover:text-gray-600">
              <MessageCircle className="h-5 w-5" />
              <span>Comment</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex items-center space-x-2 text-gray-500 hover:text-gray-600">
              <Share2 className="h-5 w-5" />
              <span>Share</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

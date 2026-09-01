import React, { useState, useRef } from 'react';
import { Plus, Image, X, Tag, DollarSign, Calendar, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { socialFeedService, CreatePostData } from '@/services/socialFeedService';
import { useToast } from '@/hooks/use-toast';

interface CreatePostProps {
  onPostCreated?: () => void;
  onClose?: () => void;
  initialType?: 'post' | 'service' | 'marketplace';
}

export const CreatePost: React.FC<CreatePostProps> = ({ 
  onPostCreated, 
  onClose,
  initialType = 'post'
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [postType, setPostType] = useState<'post' | 'service' | 'marketplace'>(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [timelineDays, setTimelineDays] = useState('');
  const [timelineDescription, setTimelineDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setMediaFiles(prev => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
    setMediaUrls(prev => prev.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags(prev => [...prev, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = async () => {
    if (!user) return;
    
    if (!description.trim() && mediaFiles.length === 0) {
      toast({
        title: "Error",
        description: "Please add some content or media to your post.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Upload media files first
      const uploadedUrls: string[] = [];
      for (const file of mediaFiles) {
        const url = await socialFeedService.uploadMedia(file, user.id);
        if (url) {
          uploadedUrls.push(url);
        }
      }

      // Create post data
      const postData: CreatePostData = {
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        content: {},
        media_urls: [...mediaUrls, ...uploadedUrls],
        post_type: postType,
        tags: tags,
      };

      // Add type-specific data
      if (postType === 'marketplace') {
        if (priceMin) postData.price_min = parseFloat(priceMin);
        if (priceMax) postData.price_max = parseFloat(priceMax);
      }

      if (postType === 'service') {
        if (timelineDays) postData.timeline_days = parseInt(timelineDays);
        if (timelineDescription) postData.timeline_description = timelineDescription;
      }

      // Create the post
      const postId = await socialFeedService.createPost(user.id, postData);
      
      if (postId) {
        toast({
          title: "Success",
          description: "Your post has been created successfully!",
        });
        
        // Reset form
        setTitle('');
        setDescription('');
        setTags([]);
        setMediaFiles([]);
        setMediaUrls([]);
        setPriceMin('');
        setPriceMax('');
        setTimelineDays('');
        setTimelineDescription('');
        
        if (onPostCreated) {
          onPostCreated();
        }
        
        if (onClose) {
          onClose();
        }
      } else {
        throw new Error('Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Create New {postType.charAt(0).toUpperCase() + postType.slice(1)}
        </h2>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Post Type Selector */}
      <div className="mb-6">
        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
          Post Type
        </Label>
        <Select value={postType} onValueChange={(value: any) => setPostType(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="post">Social Post</SelectItem>
            <SelectItem value="service">Service Offer</SelectItem>
            <SelectItem value="marketplace">Marketplace Item</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Title */}
      {postType !== 'post' && (
        <div className="mb-4">
          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Title
          </Label>
          <Input
            placeholder={`Enter ${postType} title...`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
      )}

      {/* Description */}
      <div className="mb-4">
        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
          Description
        </Label>
        <Textarea
          placeholder={`What's on your mind? ${postType === 'service' ? 'Describe your service...' : postType === 'marketplace' ? 'Describe your item...' : ''}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleKeyPress}
          rows={4}
          className="dark:bg-gray-700 dark:border-gray-600 resize-none"
        />
      </div>

      {/* Type-specific fields */}
      {postType === 'marketplace' && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Min Price ($)
            </Label>
            <Input
              type="number"
              placeholder="0.00"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              className="dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Max Price ($)
            </Label>
            <Input
              type="number"
              placeholder="0.00"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              className="dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
        </div>
      )}

      {postType === 'service' && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Timeline (days)
            </Label>
            <Input
              type="number"
              placeholder="7"
              value={timelineDays}
              onChange={(e) => setTimelineDays(e.target.value)}
              className="dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Timeline Description
            </Label>
            <Input
              placeholder="e.g., 1-2 weeks"
              value={timelineDescription}
              onChange={(e) => setTimelineDescription(e.target.value)}
              className="dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
        </div>
      )}

      {/* Media Upload */}
      <div className="mb-4">
        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
          Media
        </Label>
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="mx-auto"
          >
            <Image className="h-4 w-4 mr-2" />
            Add Photos/Videos
          </Button>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            You can add multiple files
          </p>
        </div>
        
        {/* Media Preview */}
        {mediaFiles.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {mediaFiles.map((file, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-1 right-1 h-6 w-6 p-0 bg-red-500 text-white hover:bg-red-600"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="mb-6">
        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
          Tags
        </Label>
        <div className="flex gap-2 mb-2">
          <Input
            placeholder="Add a tag..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTag()}
            className="flex-1 dark:bg-gray-700 dark:border-gray-600"
          />
          <Button variant="outline" onClick={addTag} size="sm">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {tag}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => removeTag(tag)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || (!description.trim() && mediaFiles.length === 0)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
        >
          {isSubmitting ? (
            'Creating...'
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Create Post
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

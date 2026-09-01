/**
 * MusiStash Internal Documents
 * Company documents everyone can access
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  FileText,
  Plus,
  Download,
  Trash2,
  Search,
  FolderOpen,
  File,
  FileImage,
  FileSpreadsheet,
  Presentation,
  Link as LinkIcon,
  ExternalLink,
  Upload,
  Eye,
  Clock,
  User,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface CompanyDocument {
  id: string;
  title: string;
  description?: string;
  category: string;
  file_url?: string;
  file_name?: string;
  file_type?: string;
  file_size?: number;
  external_link?: string;
  uploaded_by?: string;
  uploaded_by_name?: string;
  created_at: string;
  updated_at: string;
}

const categories = [
  { value: 'general', label: 'General', icon: FolderOpen },
  { value: 'onboarding', label: 'Onboarding', icon: User },
  { value: 'policies', label: 'Policies & Guidelines', icon: FileText },
  { value: 'templates', label: 'Templates', icon: File },
  { value: 'presentations', label: 'Presentations', icon: Presentation },
  { value: 'financials', label: 'Financials', icon: FileSpreadsheet },
  { value: 'branding', label: 'Branding & Assets', icon: FileImage },
  { value: 'contracts', label: 'Contracts & Legal', icon: FileText },
];

const getFileIcon = (fileType?: string) => {
  if (!fileType) return File;
  if (fileType.includes('pdf')) return FileText;
  if (fileType.includes('image')) return FileImage;
  if (fileType.includes('sheet') || fileType.includes('excel') || fileType.includes('csv')) return FileSpreadsheet;
  if (fileType.includes('presentation') || fileType.includes('powerpoint')) return Presentation;
  return File;
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const InternalDocuments = () => {
  const { employee, isAuthenticated, isLoading: authLoading, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  
  const [documents, setDocuments] = useState<CompanyDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    external_link: '',
    file: null as File | null
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('internal_documents')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.log('Documents table may not exist:', error);
        setDocuments([]);
      } else {
        setDocuments(data || []);
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Max 50MB
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File too large. Max size is 50MB.');
        return;
      }
      setFormData(prev => ({ ...prev, file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title) {
      toast.error('Title is required');
      return;
    }

    if (!formData.file && !formData.external_link) {
      toast.error('Please upload a file or provide an external link');
      return;
    }

    setIsUploading(true);

    try {
      let fileUrl = '';
      let fileName = '';
      let fileType = '';
      let fileSize = 0;

      // Upload file to Supabase Storage if provided
      if (formData.file) {
        const fileExt = formData.file.name.split('.').pop();
        const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('internal-documents')
          .upload(uniqueName, formData.file);

        if (uploadError) {
          // If bucket doesn't exist, inform user
          if (uploadError.message.includes('not found')) {
            toast.error('Storage not configured. Please run the SQL setup first.');
            setIsUploading(false);
            return;
          }
          throw uploadError;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('internal-documents')
          .getPublicUrl(uniqueName);

        fileUrl = urlData.publicUrl;
        fileName = formData.file.name;
        fileType = formData.file.type;
        fileSize = formData.file.size;
      }

      // Insert document record
      const { error: insertError } = await supabase
        .from('internal_documents')
        .insert({
          title: formData.title,
          description: formData.description || null,
          category: formData.category,
          file_url: fileUrl || null,
          file_name: fileName || null,
          file_type: fileType || null,
          file_size: fileSize || null,
          external_link: formData.external_link || null,
          uploaded_by: employee?.id,
          uploaded_by_name: employee?.name
        });

      if (insertError) throw insertError;

      toast.success('Document added successfully!');
      setDialogOpen(false);
      setFormData({
        title: '',
        description: '',
        category: 'general',
        external_link: '',
        file: null
      });
      loadDocuments();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document. Make sure storage is configured.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (doc: CompanyDocument) => {
    if (!confirm(`Are you sure you want to delete "${doc.title}"?`)) return;

    try {
      // Delete from storage if file exists
      if (doc.file_url) {
        const fileName = doc.file_url.split('/').pop();
        if (fileName) {
          await supabase.storage.from('internal-documents').remove([fileName]);
        }
      }

      // Delete record
      const { error } = await supabase
        .from('internal_documents')
        .delete()
        .eq('id', doc.id);

      if (error) throw error;

      toast.success('Document deleted');
      loadDocuments();
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  const handleView = (doc: CompanyDocument) => {
    if (doc.external_link) {
      window.open(doc.external_link, '_blank');
    } else if (doc.file_url) {
      window.open(doc.file_url, '_blank');
    }
  };

  // Filter documents
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = 
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (categoryFilter === 'all') return true;
    return doc.category === categoryFilter;
  });

  // Group by category
  const documentsByCategory = filteredDocuments.reduce((acc, doc) => {
    const cat = doc.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(doc);
    return acc;
  }, {} as Record<string, CompanyDocument[]>);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <InternalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <FolderOpen className="w-8 h-8 text-cyan-400" />
              Company Documents
            </h1>
            <p className="text-gray-400 mt-1">
              Shared documents and resources for the team
            </p>
          </div>
          {isAdmin && (
            <Button 
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Document
            </Button>
          )}
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="pl-10 bg-gray-800/50 border-gray-700 text-white"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-48 bg-gray-800/50 border-gray-700 text-white">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="text-white hover:bg-gray-700">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.value} value={cat.value} className="text-white hover:bg-gray-700">
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Documents */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
          </div>
        ) : filteredDocuments.length > 0 ? (
          <div className="space-y-8">
            {Object.entries(documentsByCategory).map(([category, docs]) => {
              const categoryInfo = categories.find(c => c.value === category) || categories[0];
              const CategoryIcon = categoryInfo.icon;
              
              return (
                <div key={category}>
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
                    <CategoryIcon className="w-5 h-5 text-cyan-400" />
                    {categoryInfo.label}
                    <Badge variant="outline" className="ml-2 text-gray-400">
                      {docs.length}
                    </Badge>
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {docs.map(doc => {
                      const FileIcon = getFileIcon(doc.file_type);
                      const isLink = !!doc.external_link && !doc.file_url;
                      
                      return (
                        <Card 
                          key={doc.id} 
                          className="bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group"
                        >
                          <CardContent className="p-5">
                            <div className="flex items-start gap-4">
                              <div className={cn(
                                "w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0",
                                isLink ? "bg-blue-500/20" : "bg-cyan-500/20"
                              )}>
                                {isLink ? (
                                  <LinkIcon className="w-6 h-6 text-blue-400" />
                                ) : (
                                  <FileIcon className="w-6 h-6 text-cyan-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-white truncate">{doc.title}</h3>
                                {doc.description && (
                                  <p className="text-sm text-gray-400 mt-1 line-clamp-2">{doc.description}</p>
                                )}
                                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                                  {doc.file_size && (
                                    <span>{formatFileSize(doc.file_size)}</span>
                                  )}
                                  {doc.uploaded_by_name && (
                                    <span className="flex items-center gap-1">
                                      <User className="w-3 h-3" />
                                      {doc.uploaded_by_name}
                                    </span>
                                  )}
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(doc.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-800">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleView(doc)}
                                className="flex-1 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                              >
                                {isLink ? (
                                  <>
                                    <ExternalLink className="w-4 h-4 mr-1" />
                                    Open Link
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-4 h-4 mr-1" />
                                    View
                                  </>
                                )}
                              </Button>
                              {doc.file_url && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => window.open(doc.file_url, '_blank')}
                                  className="text-gray-400 hover:text-white"
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                              )}
                              {isAdmin && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDelete(doc)}
                                  className="text-gray-400 hover:text-red-400"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <FolderOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No documents found</h3>
            <p className="text-gray-500 mt-1">
              {searchQuery ? 'Try a different search term' : 'Add documents for the team to access'}
            </p>
          </div>
        )}
      </div>

      {/* Add Document Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-cyan-400" />
              Add Document
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Upload a file or add an external link
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Employee Handbook"
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}
              >
                <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {categories.map(cat => (
                    <SelectItem key={cat.value} value={cat.value} className="text-white hover:bg-gray-700">
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of the document..."
                rows={2}
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Upload File</Label>
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-4 text-center hover:border-gray-600 transition-colors">
                <input
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.txt,.csv"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  {formData.file ? (
                    <div className="flex items-center justify-center gap-2 text-cyan-400">
                      <FileText className="w-5 h-5" />
                      <span>{formData.file.name}</span>
                    </div>
                  ) : (
                    <div className="text-gray-500">
                      <Upload className="w-8 h-8 mx-auto mb-2" />
                      <p>Click to upload or drag and drop</p>
                      <p className="text-xs mt-1">PDF, DOC, XLS, PPT, images (max 50MB)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-gray-900 px-2 text-gray-500">Or</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">External Link</Label>
              <Input
                value={formData.external_link}
                onChange={(e) => setFormData(prev => ({ ...prev, external_link: e.target.value }))}
                placeholder="https://docs.google.com/..."
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                Cancel
              </Button>
              <Button type="submit" disabled={isUploading} className="bg-cyan-500 hover:bg-cyan-600">
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Add Document'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </InternalLayout>
  );
};

export default InternalDocuments;









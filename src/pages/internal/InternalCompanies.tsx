/**
 * MusiStash Internal Reference Companies
 * Track inspiration and benchmark companies
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, ReferenceCompany } from '@/services/internalPortalService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Building2, 
  Plus, 
  Edit2, 
  Trash2, 
  Globe,
  ExternalLink,
  Lightbulb
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const categories = ['edtech', 'healthtech', 'fintech', 'security', 'saas', 'music', 'marketplace', 'other'];

const InternalCompanies = () => {
  const { isAuthenticated, isLoading: authLoading, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<ReferenceCompany[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<ReferenceCompany | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website_url: '',
    category: '',
    why_relevant: '',
    key_learnings: '',
    notes: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      const data = await internalPortalService.getReferenceCompanies();
      setCompanies(data);
    } catch (error) {
      console.error('Error loading companies:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (company?: ReferenceCompany) => {
    if (company) {
      setEditingCompany(company);
      setFormData({
        name: company.name,
        description: company.description || '',
        website_url: company.website_url || '',
        category: company.category || '',
        why_relevant: company.why_relevant || '',
        key_learnings: company.key_learnings || '',
        notes: company.notes || ''
      });
    } else {
      setEditingCompany(null);
      setFormData({
        name: '',
        description: '',
        website_url: '',
        category: '',
        why_relevant: '',
        key_learnings: '',
        notes: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const companyData = {
      name: formData.name,
      description: formData.description || undefined,
      website_url: formData.website_url || undefined,
      category: formData.category || undefined,
      why_relevant: formData.why_relevant || undefined,
      key_learnings: formData.key_learnings || undefined,
      notes: formData.notes || undefined
    };

    try {
      if (editingCompany) {
        const success = await internalPortalService.updateReferenceCompany(editingCompany.id, companyData);
        if (success) {
          toast.success('Company updated');
          loadCompanies();
        }
      } else {
        const newCompany = await internalPortalService.createReferenceCompany(companyData);
        if (newCompany) {
          toast.success('Company added');
          loadCompanies();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save company');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this company?')) return;
    
    try {
      const success = await internalPortalService.deleteReferenceCompany(id);
      if (success) {
        toast.success('Company deleted');
        loadCompanies();
      }
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'edtech': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'healthtech': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'fintech': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'security': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'saas': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'music': return 'bg-pink-500/20 text-pink-400 border-pink-500/30';
      case 'marketplace': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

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
              <Building2 className="w-8 h-8 text-orange-400" />
              Reference Companies
            </h1>
            <p className="text-gray-400 mt-1">
              Inspiration and benchmarking from successful companies
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Company
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingCompany ? 'Edit Company' : 'Add Reference Company'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingCompany ? 'Update company details' : 'Add a company for inspiration/benchmarking'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Name *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Category</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat} className="text-white hover:bg-gray-700 capitalize">{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Website URL</Label>
                  <Input
                    value={formData.website_url}
                    onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                    placeholder="https://..."
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Why Relevant?</Label>
                  <Textarea
                    value={formData.why_relevant}
                    onChange={(e) => setFormData({ ...formData, why_relevant: e.target.value })}
                    rows={2}
                    placeholder="Why is this company relevant to MusiStash?"
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Key Learnings</Label>
                  <Textarea
                    value={formData.key_learnings}
                    onChange={(e) => setFormData({ ...formData, key_learnings: e.target.value })}
                    rows={2}
                    placeholder="What can we learn from them?"
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-cyan-500 hover:bg-cyan-600">
                    {editingCompany ? 'Save Changes' : 'Add Company'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Companies Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : companies.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {companies.map(company => (
              <Card key={company.id} className="bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center text-xl font-bold text-orange-400">
                        {company.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{company.name}</h3>
                        {company.category && (
                          <Badge variant="outline" className={cn("mt-1", getCategoryColor(company.category))}>
                            {company.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(company)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      {isAdmin && (
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(company.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {company.description && (
                    <p className="text-sm text-gray-400 mb-3">{company.description}</p>
                  )}
                  
                  {company.key_learnings && (
                    <div className="p-3 rounded bg-yellow-500/5 border border-yellow-500/20 mb-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Lightbulb className="w-4 h-4 text-yellow-400" />
                        <span className="text-xs text-yellow-400 font-medium">Key Learning</span>
                      </div>
                      <p className="text-sm text-gray-300 line-clamp-2">{company.key_learnings}</p>
                    </div>
                  )}
                  
                  {company.website_url && (
                    <a 
                      href={company.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300"
                    >
                      <Globe className="w-4 h-4" />
                      Visit Website
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Building2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No reference companies yet</h3>
            <p className="text-gray-500 mt-1">Add companies for inspiration and benchmarking</p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalCompanies;









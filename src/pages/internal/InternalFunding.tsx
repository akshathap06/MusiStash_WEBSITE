/**
 * MusiStash Internal Funding Targets
 * Track venture, angel, and program funding opportunities
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, FundingTarget } from '@/services/internalPortalService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  DollarSign, 
  Plus, 
  Edit2, 
  Trash2, 
  Globe,
  ExternalLink,
  Building2,
  Briefcase,
  Rocket,
  Landmark
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const organizationTypes = ['venture', 'angel', 'accelerator', 'grant', 'public_program'];
const categories = ['Venture / Institutional', 'Florida-Based & Public Programs', 'Angel Networks', 'Accelerators', 'Other'];
const statuses = ['identified', 'researching', 'applied', 'in_review', 'accepted', 'rejected'];
const priorities = ['high', 'medium', 'low'];

const InternalFunding = () => {
  const { isAuthenticated, isLoading: authLoading, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  const [targets, setTargets] = useState<FundingTarget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<FundingTarget | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    organization_type: 'venture',
    category: '',
    website_url: '',
    contact_person: '',
    contact_email: '',
    status: 'identified',
    application_deadline: '',
    funding_range: '',
    priority: 'medium',
    notes: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadTargets();
  }, []);

  const loadTargets = async () => {
    try {
      const data = await internalPortalService.getFundingTargets();
      setTargets(data);
    } catch (error) {
      console.error('Error loading funding targets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (target?: FundingTarget) => {
    if (target) {
      setEditingTarget(target);
      setFormData({
        name: target.name,
        organization_type: target.organization_type || 'venture',
        category: target.category || '',
        website_url: target.website_url || '',
        contact_person: target.contact_person || '',
        contact_email: target.contact_email || '',
        status: target.status,
        application_deadline: target.application_deadline || '',
        funding_range: target.funding_range || '',
        priority: target.priority,
        notes: target.notes || ''
      });
    } else {
      setEditingTarget(null);
      setFormData({
        name: '',
        organization_type: 'venture',
        category: '',
        website_url: '',
        contact_person: '',
        contact_email: '',
        status: 'identified',
        application_deadline: '',
        funding_range: '',
        priority: 'medium',
        notes: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const targetData = {
      name: formData.name,
      organization_type: formData.organization_type || undefined,
      category: formData.category || undefined,
      website_url: formData.website_url || undefined,
      contact_person: formData.contact_person || undefined,
      contact_email: formData.contact_email || undefined,
      status: formData.status as FundingTarget['status'],
      application_deadline: formData.application_deadline || undefined,
      funding_range: formData.funding_range || undefined,
      priority: formData.priority as FundingTarget['priority'],
      notes: formData.notes || undefined
    };

    try {
      if (editingTarget) {
        const success = await internalPortalService.updateFundingTarget(editingTarget.id, targetData);
        if (success) {
          toast.success('Funding target updated');
          loadTargets();
        }
      } else {
        const newTarget = await internalPortalService.createFundingTarget(targetData);
        if (newTarget) {
          toast.success('Funding target added');
          loadTargets();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save funding target');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this funding target?')) return;
    
    try {
      const success = await internalPortalService.deleteFundingTarget(id);
      if (success) {
        toast.success('Funding target deleted');
        loadTargets();
      }
    } catch (error) {
      toast.error('Failed to delete funding target');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'identified': return 'bg-gray-500/20 text-gray-400';
      case 'researching': return 'bg-blue-500/20 text-blue-400';
      case 'applied': return 'bg-yellow-500/20 text-yellow-400';
      case 'in_review': return 'bg-cyan-500/20 text-cyan-400';
      case 'accepted': return 'bg-green-500/20 text-green-400';
      case 'rejected': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'venture': return Briefcase;
      case 'angel': return DollarSign;
      case 'accelerator': return Rocket;
      case 'grant': return Landmark;
      case 'public_program': return Building2;
      default: return DollarSign;
    }
  };

  // Group by category
  const groupedTargets = targets.reduce((acc, target) => {
    const cat = target.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(target);
    return acc;
  }, {} as Record<string, FundingTarget[]>);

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
              <DollarSign className="w-8 h-8 text-green-400" />
              Funding Targets
            </h1>
            <p className="text-gray-400 mt-1">
              Track venture, angel, and program opportunities
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Target
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingTarget ? 'Edit Funding Target' : 'Add Funding Target'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingTarget ? 'Update funding target details' : 'Add a new funding opportunity'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Type</Label>
                    <Select value={formData.organization_type} onValueChange={(v) => setFormData({ ...formData, organization_type: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {organizationTypes.map(type => (
                          <SelectItem key={type} value={type} className="text-white hover:bg-gray-700 capitalize">{type.replace('_', ' ')}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Category</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat} className="text-white hover:bg-gray-700">{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Contact Person</Label>
                    <Input
                      value={formData.contact_person}
                      onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Contact Email</Label>
                    <Input
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Status</Label>
                    <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {statuses.map(s => (
                          <SelectItem key={s} value={s} className="text-white hover:bg-gray-700 capitalize">{s.replace('_', ' ')}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Priority</Label>
                    <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {priorities.map(p => (
                          <SelectItem key={p} value={p} className="text-white hover:bg-gray-700 capitalize">{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Application Deadline</Label>
                    <Input
                      type="date"
                      value={formData.application_deadline}
                      onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Funding Range</Label>
                    <Input
                      value={formData.funding_range}
                      onChange={(e) => setFormData({ ...formData, funding_range: e.target.value })}
                      placeholder="e.g., $50k - $200k"
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Notes</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-cyan-500 hover:bg-cyan-600">
                    {editingTarget ? 'Save Changes' : 'Add Target'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Total Targets</p>
              <p className="text-2xl font-bold text-white">{targets.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Applied</p>
              <p className="text-2xl font-bold text-yellow-400">{targets.filter(t => t.status === 'applied' || t.status === 'in_review').length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">High Priority</p>
              <p className="text-2xl font-bold text-orange-400">{targets.filter(t => t.priority === 'high').length}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Accepted</p>
              <p className="text-2xl font-bold text-green-400">{targets.filter(t => t.status === 'accepted').length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Grouped Targets */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedTargets).map(([category, categoryTargets]) => (
              <div key={category}>
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-green-400" />
                  {category}
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categoryTargets.map(target => {
                    const TypeIcon = getTypeIcon(target.organization_type || 'venture');
                    return (
                      <Card key={target.id} className="bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                                <TypeIcon className="w-5 h-5 text-green-400" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-white">{target.name}</h3>
                                {target.organization_type && (
                                  <p className="text-sm text-gray-400 capitalize">{target.organization_type.replace('_', ' ')}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(target)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              {isAdmin && (
                                <Button size="sm" variant="ghost" onClick={() => handleDelete(target.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge variant="outline" className={getStatusColor(target.status)}>
                              {target.status.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline" className={getPriorityColor(target.priority)}>
                              {target.priority}
                            </Badge>
                          </div>

                          {target.funding_range && (
                            <p className="text-sm text-green-400 font-medium mb-2">{target.funding_range}</p>
                          )}

                          {target.notes && (
                            <p className="text-sm text-gray-400 line-clamp-2 mb-3">{target.notes}</p>
                          )}
                          
                          <div className="flex items-center gap-2 pt-3 border-t border-gray-800">
                            {target.website_url && (
                              <a href={target.website_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:text-cyan-400 transition-colors">
                                <Globe className="w-4 h-4" />
                              </a>
                            )}
                            {target.application_deadline && (
                              <span className="text-xs text-gray-500">
                                Deadline: {new Date(target.application_deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {targets.length === 0 && !isLoading && (
          <div className="text-center py-20">
            <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No funding targets yet</h3>
            <p className="text-gray-500 mt-1">Add your first funding opportunity</p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalFunding;









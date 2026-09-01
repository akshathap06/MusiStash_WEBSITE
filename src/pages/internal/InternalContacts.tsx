/**
 * MusiStash Internal Contacts CRM
 * Manage advisors, investors, and partners with AI enrichment
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalContact } from '@/services/internalPortalService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  UserCircle, 
  Plus, 
  Edit2, 
  Trash2, 
  Linkedin,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  Search,
  Building2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Target,
  Award,
  Briefcase,
  Users,
  Loader2,
  Info,
  Star,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const contactTypes = ['advisor', 'investor', 'partner', 'lead', 'other'];
const statuses = ['new', 'contacted', 'in_conversation', 'committed', 'passed'];
const priorities = ['high', 'medium', 'low'];

const InternalContacts = () => {
  const { employee, isAuthenticated, isLoading: authLoading, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<InternalContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<InternalContact | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [enrichingIds, setEnrichingIds] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    title: '',
    contact_type: 'advisor',
    linkedin_url: '',
    website_url: '',
    status: 'new',
    priority: 'medium',
    notes: '',
    next_followup_date: '',
    // Enrichment fields
    bio: '',
    job_role: '',
    expertise: '',
    achievements: '',
    why_important: '',
    how_can_help: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const data = await internalPortalService.getContacts();
      setContacts(data);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCardExpanded = (id: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleEnrichWithAI = async (contact: InternalContact) => {
    if (!contact.linkedin_url && !contact.company) {
      toast.error('LinkedIn URL or company is needed for AI enrichment');
      return;
    }

    setEnrichingIds(prev => new Set(prev).add(contact.id));
    
    try {
      const enrichment = await internalPortalService.enrichContactWithAI(contact);
      if (enrichment) {
        toast.success('Contact enriched with AI insights!');
        loadContacts();
        setExpandedCards(prev => new Set(prev).add(contact.id));
      } else {
        toast.error('Failed to enrich contact');
      }
    } catch (error) {
      toast.error('AI enrichment failed');
    } finally {
      setEnrichingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(contact.id);
        return newSet;
      });
    }
  };

  const handleOpenDialog = (contact?: InternalContact) => {
    if (contact) {
      setEditingContact(contact);
      setFormData({
        name: contact.name,
        email: contact.email || '',
        phone: contact.phone || '',
        company: contact.company || '',
        title: contact.title || '',
        contact_type: contact.contact_type,
        linkedin_url: contact.linkedin_url || '',
        website_url: contact.website_url || '',
        status: contact.status,
        priority: contact.priority,
        notes: contact.notes || '',
        next_followup_date: contact.next_followup_date || '',
        bio: contact.bio || '',
        job_role: contact.job_role || '',
        expertise: contact.expertise?.join(', ') || '',
        achievements: contact.achievements?.join(', ') || '',
        why_important: contact.why_important || '',
        how_can_help: contact.how_can_help || ''
      });
    } else {
      setEditingContact(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        title: '',
        contact_type: 'advisor',
        linkedin_url: '',
        website_url: '',
        status: 'new',
        priority: 'medium',
        notes: '',
        next_followup_date: '',
        bio: '',
        job_role: '',
        expertise: '',
        achievements: '',
        why_important: '',
        how_can_help: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const contactData = {
      name: formData.name,
      email: formData.email || undefined,
      phone: formData.phone || undefined,
      company: formData.company || undefined,
      title: formData.title || undefined,
      contact_type: formData.contact_type as InternalContact['contact_type'],
      linkedin_url: formData.linkedin_url || undefined,
      website_url: formData.website_url || undefined,
      status: formData.status as InternalContact['status'],
      priority: formData.priority as InternalContact['priority'],
      notes: formData.notes || undefined,
      next_followup_date: formData.next_followup_date || undefined,
      bio: formData.bio || undefined,
      job_role: formData.job_role || undefined,
      expertise: formData.expertise ? formData.expertise.split(',').map(s => s.trim()).filter(Boolean) : undefined,
      achievements: formData.achievements ? formData.achievements.split(',').map(s => s.trim()).filter(Boolean) : undefined,
      why_important: formData.why_important || undefined,
      how_can_help: formData.how_can_help || undefined,
      created_by: employee?.id
    };

    try {
      if (editingContact) {
        const success = await internalPortalService.updateContact(editingContact.id, contactData);
        if (success) {
          toast.success('Contact updated');
          loadContacts();
        }
      } else {
        const newContact = await internalPortalService.createContact(contactData);
        if (newContact) {
          toast.success('Contact added');
          loadContacts();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save contact');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    try {
      const success = await internalPortalService.deleteContact(id);
      if (success) {
        toast.success('Contact deleted');
        loadContacts();
      }
    } catch (error) {
      toast.error('Failed to delete contact');
    }
  };

  const handleStatusChange = async (contact: InternalContact, newStatus: string) => {
    try {
      const updates: Partial<InternalContact> = { status: newStatus as InternalContact['status'] };
      if (newStatus === 'contacted') {
        updates.last_contacted_at = new Date().toISOString();
      }
      const success = await internalPortalService.updateContact(contact.id, updates);
      if (success) {
        toast.success('Status updated');
        loadContacts();
      }
    } catch (error) {
      toast.error('Failed to update status');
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
      case 'new': return 'bg-blue-500/20 text-blue-400';
      case 'contacted': return 'bg-yellow-500/20 text-yellow-400';
      case 'in_conversation': return 'bg-cyan-500/20 text-cyan-400';
      case 'committed': return 'bg-green-500/20 text-green-400';
      case 'passed': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'advisor': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'investor': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'partner': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'lead': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  // Filter contacts
  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = 
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.bio?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (filter === 'all') return true;
    if (filter === 'active') return contact.status !== 'passed';
    return contact.contact_type === filter;
  });

  // Stats
  const stats = {
    total: contacts.length,
    advisors: contacts.filter(c => c.contact_type === 'advisor').length,
    investors: contacts.filter(c => c.contact_type === 'investor').length,
    active: contacts.filter(c => c.status !== 'passed').length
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
              <UserCircle className="w-8 h-8 text-blue-400" />
              Contacts CRM
            </h1>
            <p className="text-gray-400 mt-1">
              Manage advisors, investors, and partners with AI-powered insights
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingContact ? 'Edit Contact' : 'Add Contact'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingContact ? 'Update contact details and insights' : 'Add a new contact to the CRM'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Basic Info */}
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
                    <Label className="text-gray-300">Type</Label>
                    <Select value={formData.contact_type} onValueChange={(v) => setFormData({ ...formData, contact_type: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {contactTypes.map(type => (
                          <SelectItem key={type} value={type} className="text-white hover:bg-gray-700 capitalize">{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Email</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Phone</Label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Company</Label>
                    <Input
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Title</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">LinkedIn URL</Label>
                  <Input
                    value={formData.linkedin_url}
                    onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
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
                
                {/* Divider for Enrichment Fields */}
                <div className="border-t border-gray-700 pt-4">
                  <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2 mb-4">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Contact Insights (manual or AI-enriched)
                  </h4>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-gray-300">Bio / Background</Label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={2}
                    placeholder="Professional background and experience..."
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Current Role</Label>
                  <Input
                    value={formData.job_role}
                    onChange={(e) => setFormData({ ...formData, job_role: e.target.value })}
                    placeholder="Their current position and responsibilities"
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Expertise Areas (comma-separated)</Label>
                  <Input
                    value={formData.expertise}
                    onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                    placeholder="Venture Capital, Music Industry, Tech Startups"
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Achievements (comma-separated)</Label>
                  <Input
                    value={formData.achievements}
                    onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                    placeholder="Founded XYZ, Invested in ABC, Award winner"
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300 flex items-center gap-2">
                    <Target className="w-3 h-3 text-orange-400" />
                    Why Important to Contact?
                  </Label>
                  <Textarea
                    value={formData.why_important}
                    onChange={(e) => setFormData({ ...formData, why_important: e.target.value })}
                    rows={2}
                    placeholder="Why this person is valuable to MusiStash..."
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300 flex items-center gap-2">
                    <Zap className="w-3 h-3 text-cyan-400" />
                    How Can They Help?
                  </Label>
                  <Textarea
                    value={formData.how_can_help}
                    onChange={(e) => setFormData({ ...formData, how_can_help: e.target.value })}
                    rows={2}
                    placeholder="Specific ways they could support MusiStash..."
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Notes</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-cyan-500 hover:bg-cyan-600">
                    {editingContact ? 'Save Changes' : 'Add Contact'}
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
              <p className="text-sm text-gray-500">Total Contacts</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Advisors</p>
              <p className="text-2xl font-bold text-purple-400">{stats.advisors}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Investors</p>
              <p className="text-2xl font-bold text-green-400">{stats.investors}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Active</p>
              <p className="text-2xl font-bold text-cyan-400">{stats.active}</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts..."
              className="pl-10 bg-gray-800/50 border-gray-700 text-white"
            />
          </div>
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="bg-gray-800/50 border border-gray-700/50">
              <TabsTrigger value="all" className="data-[state=active]:bg-cyan-500">All</TabsTrigger>
              <TabsTrigger value="advisor" className="data-[state=active]:bg-cyan-500">Advisors</TabsTrigger>
              <TabsTrigger value="investor" className="data-[state=active]:bg-cyan-500">Investors</TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-cyan-500">Active</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Contacts Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : filteredContacts.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredContacts.map(contact => {
              const isExpanded = expandedCards.has(contact.id);
              const isEnriching = enrichingIds.has(contact.id);
              const hasEnrichment = contact.bio || contact.why_important || contact.expertise?.length;
              
              return (
                <Card 
                  key={contact.id} 
                  className={cn(
                    "bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group",
                    isExpanded && "border-cyan-800/50"
                  )}
                >
                  <CardContent className="p-5">
                    {/* Header Row */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {contact.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{contact.name}</h3>
                          {contact.job_role ? (
                            <p className="text-sm text-gray-400">{contact.job_role}</p>
                          ) : contact.title && contact.company ? (
                            <p className="text-sm text-gray-400">{contact.title} at {contact.company}</p>
                          ) : contact.company ? (
                            <p className="text-sm text-gray-400">{contact.company}</p>
                          ) : contact.title ? (
                            <p className="text-sm text-gray-400">{contact.title}</p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(contact)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        {isAdmin && (
                          <Button size="sm" variant="ghost" onClick={() => handleDelete(contact.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <Badge variant="outline" className={getTypeColor(contact.contact_type)}>
                        {contact.contact_type}
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(contact.status)}>
                        {contact.status.replace('_', ' ')}
                      </Badge>
                      <Badge variant="outline" className={getPriorityColor(contact.priority)}>
                        {contact.priority}
                      </Badge>
                      {hasEnrichment && (
                        <Badge variant="outline" className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                          <Sparkles className="w-3 h-3 mr-1" />
                          AI Enriched
                        </Badge>
                      )}
                    </div>
                    
                    {/* Bio Preview */}
                    {contact.bio && (
                      <p className="text-sm text-gray-400 mb-3 line-clamp-2">{contact.bio}</p>
                    )}
                    
                    {/* Why Important - Always Show if Available */}
                    {contact.why_important && (
                      <div className="bg-orange-950/30 border border-orange-800/30 rounded-lg p-3 mb-3">
                        <div className="flex items-center gap-2 text-orange-400 text-xs font-medium mb-1">
                          <Target className="w-3 h-3" />
                          Why Important
                        </div>
                        <p className="text-sm text-gray-300 line-clamp-2">{contact.why_important}</p>
                      </div>
                    )}
                    
                    {/* Expertise Tags */}
                    {contact.expertise && contact.expertise.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {contact.expertise.slice(0, isExpanded ? undefined : 3).map((exp, i) => (
                          <Badge key={i} variant="outline" className="text-xs bg-gray-800/50 text-gray-300 border-gray-700">
                            {exp}
                          </Badge>
                        ))}
                        {!isExpanded && contact.expertise.length > 3 && (
                          <Badge variant="outline" className="text-xs bg-gray-800/50 text-gray-400 border-gray-700">
                            +{contact.expertise.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                    
                    {/* Expanded Content */}
                    {isExpanded && (
                      <div className="space-y-3 mt-4 pt-4 border-t border-gray-800">
                        {/* How Can Help */}
                        {contact.how_can_help && (
                          <div className="bg-cyan-950/30 border border-cyan-800/30 rounded-lg p-3">
                            <div className="flex items-center gap-2 text-cyan-400 text-xs font-medium mb-1">
                              <Zap className="w-3 h-3" />
                              How They Can Help
                            </div>
                            <p className="text-sm text-gray-300">{contact.how_can_help}</p>
                          </div>
                        )}
                        
                        {/* Achievements */}
                        {contact.achievements && contact.achievements.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 text-yellow-400 text-xs font-medium mb-2">
                              <Award className="w-3 h-3" />
                              Achievements
                            </div>
                            <ul className="text-sm text-gray-300 space-y-1">
                              {contact.achievements.map((ach, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <Star className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                                  {ach}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {/* Notes */}
                        {contact.notes && (
                          <div>
                            <div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1">
                              <Info className="w-3 h-3" />
                              Notes
                            </div>
                            <p className="text-sm text-gray-400">{contact.notes}</p>
                          </div>
                        )}
                        
                        {/* Last Enriched */}
                        {contact.last_enriched_at && (
                          <p className="text-xs text-gray-500">
                            AI enriched: {new Date(contact.last_enriched_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    )}
                    
                    {/* Actions Row */}
                    <div className="flex items-center gap-2 pt-3 border-t border-gray-800 mt-3">
                      {contact.email && (
                        <a href={`mailto:${contact.email}`} className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:text-white transition-colors">
                          <Mail className="w-4 h-4" />
                        </a>
                      )}
                      {contact.phone && (
                        <a href={`tel:${contact.phone}`} className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:text-white transition-colors">
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                      {contact.linkedin_url && (
                        <a href={contact.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:text-blue-400 transition-colors">
                          <Linkedin className="w-4 h-4" />
                        </a>
                      )}
                      
                      {/* AI Enrich Button */}
                      {(contact.linkedin_url || contact.company) && !hasEnrichment && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEnrichWithAI(contact)}
                          disabled={isEnriching}
                          className="h-8 text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
                        >
                          {isEnriching ? (
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          ) : (
                            <Sparkles className="w-3 h-3 mr-1" />
                          )}
                          {isEnriching ? 'Enriching...' : 'Enrich with AI'}
                        </Button>
                      )}
                      
                      <div className="flex-1" />
                      
                      {/* Expand/Collapse */}
                      {(contact.bio || contact.how_can_help || contact.achievements?.length || contact.notes) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleCardExpanded(contact.id)}
                          className="h-8 text-xs text-gray-400 hover:text-white"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-3 h-3 mr-1" />
                              Less
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3 h-3 mr-1" />
                              More
                            </>
                          )}
                        </Button>
                      )}
                      
                      {contact.status === 'new' && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleStatusChange(contact, 'contacted')}
                          className="h-7 text-xs bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                        >
                          Mark Contacted
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <UserCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No contacts found</h3>
            <p className="text-gray-500 mt-1">
              {searchQuery ? 'Try a different search term' : 'Add your first contact to get started'}
            </p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalContacts;

/**
 * MusiStash Internal Timeline
 * View and manage milestones and deadlines
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalMilestone, TeamMember } from '@/services/internalPortalService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  CalendarDays, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2,
  Clock,
  AlertTriangle,
  Target,
  Rocket,
  Flag,
  Users,
  UserPlus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const milestoneTypes = ['deadline', 'phase', 'launch', 'review'];
const priorities = ['critical', 'high', 'medium', 'low'];
const statuses = ['upcoming', 'in_progress', 'completed', 'missed'];

const InternalTimeline = () => {
  const { isAuthenticated, isLoading: authLoading, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  const [milestones, setMilestones] = useState<InternalMilestone[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<InternalMilestone | null>(null);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    milestone_type: 'deadline',
    priority: 'high',
    status: 'upcoming',
    start_date: '',
    end_date: '',
    notes: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [milestonesData, membersData] = await Promise.all([
        internalPortalService.getMilestones(),
        internalPortalService.getTeamMembers()
      ]);
      setMilestones(milestonesData);
      setTeamMembers(membersData.filter(m => m.status === 'active'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (milestone?: InternalMilestone) => {
    if (milestone) {
      setEditingMilestone(milestone);
      setFormData({
        title: milestone.title,
        description: milestone.description || '',
        milestone_type: milestone.milestone_type,
        priority: milestone.priority,
        status: milestone.status,
        start_date: milestone.start_date || '',
        end_date: milestone.end_date || '',
        notes: milestone.notes || ''
      });
      setSelectedAssignees(milestone.assigned_to || []);
    } else {
      setEditingMilestone(null);
      setFormData({
        title: '',
        description: '',
        milestone_type: 'deadline',
        priority: 'high',
        status: 'upcoming',
        start_date: '',
        end_date: '',
        notes: ''
      });
      setSelectedAssignees([]);
    }
    setDialogOpen(true);
  };

  const toggleAssignee = (memberId: string) => {
    setSelectedAssignees(prev => 
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const getAssigneeNames = (ids: string[]): string[] => {
    return ids.map(id => {
      const member = teamMembers.find(m => m.id === id);
      return member?.name || 'Unknown';
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const milestoneData = {
      title: formData.title,
      description: formData.description || undefined,
      milestone_type: formData.milestone_type as InternalMilestone['milestone_type'],
      priority: formData.priority as InternalMilestone['priority'],
      status: formData.status as InternalMilestone['status'],
      start_date: formData.start_date || undefined,
      end_date: formData.end_date || undefined,
      notes: formData.notes || undefined,
      assigned_to: selectedAssignees.length > 0 ? selectedAssignees : undefined,
      assigned_to_names: selectedAssignees.length > 0 ? getAssigneeNames(selectedAssignees) : undefined
    };

    try {
      if (editingMilestone) {
        const success = await internalPortalService.updateMilestone(editingMilestone.id, milestoneData);
        if (success) {
          toast.success('Milestone updated');
          loadData();
        }
      } else {
        const newMilestone = await internalPortalService.createMilestone(milestoneData);
        if (newMilestone) {
          toast.success('Milestone created');
          loadData();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save milestone');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this milestone?')) return;
    
    try {
      const success = await internalPortalService.deleteMilestone(id);
      if (success) {
        toast.success('Milestone deleted');
        loadData();
      }
    } catch (error) {
      toast.error('Failed to delete milestone');
    }
  };

  const handleStatusChange = async (milestone: InternalMilestone, newStatus: string) => {
    try {
      const success = await internalPortalService.updateMilestone(milestone.id, { status: newStatus as InternalMilestone['status'] });
      if (success) {
        toast.success('Status updated');
        loadData();
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400 bg-green-500/20';
      case 'in_progress': return 'text-cyan-400 bg-cyan-500/20';
      case 'upcoming': return 'text-blue-400 bg-blue-500/20';
      case 'missed': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deadline': return Flag;
      case 'phase': return Target;
      case 'launch': return Rocket;
      case 'review': return CheckCircle2;
      default: return CalendarDays;
    }
  };

  const getDaysRemaining = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Group milestones by status
  const groupedMilestones = {
    critical: milestones.filter(m => m.priority === 'critical' && m.status !== 'completed'),
    in_progress: milestones.filter(m => m.status === 'in_progress'),
    upcoming: milestones.filter(m => m.status === 'upcoming'),
    completed: milestones.filter(m => m.status === 'completed')
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  const MilestoneCard = ({ milestone }: { milestone: InternalMilestone }) => {
    const TypeIcon = getTypeIcon(milestone.milestone_type);
    const daysRemaining = milestone.end_date ? getDaysRemaining(milestone.end_date) : null;

    return (
      <Card className={cn(
        "bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all",
        milestone.status === 'completed' && 'opacity-60'
      )}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
              milestone.priority === 'critical' ? 'bg-red-500/20' :
              milestone.status === 'completed' ? 'bg-green-500/20' :
              'bg-cyan-500/20'
            )}>
              <TypeIcon className={cn(
                "w-6 h-6",
                milestone.priority === 'critical' ? 'text-red-400' :
                milestone.status === 'completed' ? 'text-green-400' :
                'text-cyan-400'
              )} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-white">{milestone.title}</h3>
                <div className="flex items-center gap-1">
                  {isAdmin && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(milestone)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(milestone.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
              
              {milestone.description && (
                <p className="text-sm text-gray-400 mt-1">{milestone.description}</p>
              )}
              
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Badge variant="outline" className={getPriorityColor(milestone.priority)}>
                  {milestone.priority}
                </Badge>
                <Badge variant="outline" className={getStatusColor(milestone.status)}>
                  {milestone.status.replace('_', ' ')}
                </Badge>
                <Badge variant="outline" className="bg-gray-700/50 text-gray-300 border-gray-600 capitalize">
                  {milestone.milestone_type}
                </Badge>
              </div>

              {/* Assigned Team Members */}
              {milestone.assigned_to_names && milestone.assigned_to_names.length > 0 && (
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <div className="flex flex-wrap gap-1">
                    {milestone.assigned_to_names.map((name, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-medium">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Date info */}
              <div className="flex items-center gap-4 mt-4 text-sm">
                {milestone.start_date && (
                  <div className="text-gray-500">
                    Start: {new Date(milestone.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                )}
                {milestone.end_date && (
                  <div className={cn(
                    "font-medium",
                    daysRemaining !== null && daysRemaining <= 3 && milestone.status !== 'completed' ? 'text-red-400' : 'text-gray-400'
                  )}>
                    Due: {new Date(milestone.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {daysRemaining !== null && milestone.status !== 'completed' && (
                      <span className="ml-2">
                        ({daysRemaining > 0 ? `${daysRemaining} days left` : daysRemaining === 0 ? 'Today!' : `${Math.abs(daysRemaining)} days overdue`})
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Quick status change */}
              {milestone.status !== 'completed' && isAdmin && (
                <div className="mt-4 pt-4 border-t border-gray-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Quick update:</span>
                    {milestone.status !== 'in_progress' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleStatusChange(milestone, 'in_progress')}
                        className="h-7 text-xs bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                      >
                        Start
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleStatusChange(milestone, 'completed')}
                      className="h-7 text-xs bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20"
                    >
                      Complete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <InternalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <CalendarDays className="w-8 h-8 text-blue-400" />
              Timeline
            </h1>
            <p className="text-gray-400 mt-1">
              Track milestones and critical deadlines
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Milestone
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingMilestone ? 'Edit Milestone' : 'Create Milestone'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingMilestone ? 'Update milestone details' : 'Add a new milestone to the timeline'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Type</Label>
                    <Select value={formData.milestone_type} onValueChange={(v) => setFormData({ ...formData, milestone_type: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {milestoneTypes.map(type => (
                          <SelectItem key={type} value={type} className="text-white hover:bg-gray-700 capitalize">{type}</SelectItem>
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
                    <Label className="text-gray-300">Start Date</Label>
                    <Input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">End Date</Label>
                    <Input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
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
                
                {/* Team Member Assignment */}
                <div className="space-y-3">
                  <Label className="text-gray-300 flex items-center gap-2">
                    <Users className="w-4 h-4 text-cyan-400" />
                    Assign Team Members
                  </Label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-3 rounded-lg bg-gray-800/30 border border-gray-700/50">
                    {teamMembers.length > 0 ? (
                      teamMembers.map(member => (
                        <div
                          key={member.id}
                          className={cn(
                            "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors",
                            selectedAssignees.includes(member.id)
                              ? "bg-cyan-500/20 border border-cyan-500/40"
                              : "hover:bg-gray-700/50 border border-transparent"
                          )}
                          onClick={() => toggleAssignee(member.id)}
                        >
                          <Checkbox 
                            checked={selectedAssignees.includes(member.id)}
                            className="border-gray-600"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{member.name}</p>
                            <p className="text-xs text-gray-500 truncate">{member.role}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm col-span-2 text-center py-2">No team members available</p>
                    )}
                  </div>
                  {selectedAssignees.length > 0 && (
                    <p className="text-xs text-cyan-400">{selectedAssignees.length} member(s) assigned</p>
                  )}
                </div>

                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-cyan-500 hover:bg-cyan-600">
                    {editingMilestone ? 'Save Changes' : 'Create Milestone'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Critical Milestones */}
        {groupedMilestones.critical.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <h2 className="text-lg font-semibold text-white">🔥 Critical Deadlines</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {groupedMilestones.critical.map(milestone => (
                <MilestoneCard key={milestone.id} milestone={milestone} />
              ))}
            </div>
          </div>
        )}

        {/* In Progress */}
        {groupedMilestones.in_progress.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-semibold text-white">In Progress</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {groupedMilestones.in_progress.map(milestone => (
                <MilestoneCard key={milestone.id} milestone={milestone} />
              ))}
            </div>
          </div>
        )}

        {/* Upcoming */}
        {groupedMilestones.upcoming.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-semibold text-white">Upcoming</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {groupedMilestones.upcoming.map(milestone => (
                <MilestoneCard key={milestone.id} milestone={milestone} />
              ))}
            </div>
          </div>
        )}

        {/* Completed */}
        {groupedMilestones.completed.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <h2 className="text-lg font-semibold text-white">Completed</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {groupedMilestones.completed.map(milestone => (
                <MilestoneCard key={milestone.id} milestone={milestone} />
              ))}
            </div>
          </div>
        )}

        {milestones.length === 0 && !isLoading && (
          <div className="text-center py-20">
            <CalendarDays className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No milestones yet</h3>
            <p className="text-gray-500 mt-1">Create your first milestone to start tracking</p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalTimeline;


/**
 * MusiStash Internal Team Management
 * View and manage team members, roles, and responsibilities
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, TeamMember } from '@/services/internalPortalService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Linkedin,
  Mail,
  UserCircle,
  Code,
  Megaphone,
  HeartHandshake,
  HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const departmentIcons: Record<string, React.ElementType> = {
  'Core Development': Code,
  'Marketing & Growth': Megaphone,
  'Onboarding': HeartHandshake,
  'Unassigned': HelpCircle
};

const departments = ['Core Development', 'Marketing & Growth', 'Onboarding', 'Executive', 'Unassigned'];
const statuses = ['active', 'pending', 'needed', 'inactive'];

const InternalTeam = () => {
  const { isAuthenticated, isLoading: authLoading, isAdmin } = useInternalAuth();
  const navigate = useNavigate();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    department: '',
    responsibilities: '',
    linkedin_url: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    try {
      const data = await internalPortalService.getTeamMembers();
      setMembers(data);
    } catch (error) {
      console.error('Error loading team members:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (member?: TeamMember) => {
    if (member) {
      setEditingMember(member);
      setFormData({
        name: member.name,
        email: member.email || '',
        role: member.role,
        department: member.department || '',
        responsibilities: (member.responsibilities || []).join('\n'),
        linkedin_url: member.linkedin_url || '',
        status: member.status,
        notes: member.notes || ''
      });
    } else {
      setEditingMember(null);
      setFormData({
        name: '',
        email: '',
        role: '',
        department: '',
        responsibilities: '',
        linkedin_url: '',
        status: 'active',
        notes: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const memberData = {
      name: formData.name,
      email: formData.email || undefined,
      role: formData.role,
      department: formData.department,
      responsibilities: formData.responsibilities.split('\n').filter(r => r.trim()),
      linkedin_url: formData.linkedin_url || undefined,
      status: formData.status as TeamMember['status'],
      notes: formData.notes || undefined
    };

    try {
      if (editingMember) {
        const success = await internalPortalService.updateTeamMember(editingMember.id, memberData);
        if (success) {
          toast.success('Team member updated');
          loadTeamMembers();
        }
      } else {
        const newMember = await internalPortalService.createTeamMember(memberData);
        if (newMember) {
          toast.success('Team member added');
          loadTeamMembers();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save team member');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;
    
    try {
      const success = await internalPortalService.deleteTeamMember(id);
      if (success) {
        toast.success('Team member removed');
        loadTeamMembers();
      }
    } catch (error) {
      toast.error('Failed to remove team member');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'needed': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'inactive': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  // Group members by department
  const membersByDepartment = members.reduce((acc, member) => {
    const dept = member.department || 'Unassigned';
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(member);
    return acc;
  }, {} as Record<string, TeamMember[]>);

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
              <Users className="w-8 h-8 text-purple-400" />
              Team Management
            </h1>
            <p className="text-gray-400 mt-1">
              {members.length} team members across {Object.keys(membersByDepartment).length} departments
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingMember ? 'Edit Team Member' : 'Add Team Member'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingMember ? 'Update team member information' : 'Add a new member to the team'}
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
                    <Label className="text-gray-300">Email</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Role *</Label>
                    <Input
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      placeholder="e.g., Development, Marketing"
                      required
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300">Department</Label>
                    <Select value={formData.department} onValueChange={(v) => setFormData({ ...formData, department: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {departments.map(dept => (
                          <SelectItem key={dept} value={dept} className="text-white hover:bg-gray-700">{dept}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        {statuses.map(status => (
                          <SelectItem key={status} value={status} className="text-white hover:bg-gray-700 capitalize">{status}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Responsibilities (one per line)</Label>
                  <Textarea
                    value={formData.responsibilities}
                    onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                    placeholder="Enter responsibilities, one per line"
                    rows={3}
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
                    {editingMember ? 'Save Changes' : 'Add Member'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Team by Department */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(membersByDepartment).map(([department, deptMembers]) => {
              const DeptIcon = departmentIcons[department] || UserCircle;
              
              return (
                <div key={department}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center">
                      <DeptIcon className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-white">{department}</h2>
                      <p className="text-sm text-gray-500">{deptMembers.length} members</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {deptMembers.map(member => (
                      <Card key={member.id} className="bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold">
                                {member.name.charAt(0)}
                              </div>
                              <div>
                                <h3 className="font-semibold text-white">{member.name}</h3>
                                <p className="text-sm text-gray-400">{member.role}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className={getStatusColor(member.status)}>
                              {member.status}
                            </Badge>
                          </div>
                          
                          {member.responsibilities && member.responsibilities.length > 0 && (
                            <div className="mb-4">
                              <p className="text-xs text-gray-500 mb-2">Responsibilities:</p>
                              <ul className="space-y-1">
                                {member.responsibilities.slice(0, 3).map((resp, idx) => (
                                  <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                                    <span className="text-cyan-400 mt-1">•</span>
                                    {resp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2 pt-3 border-t border-gray-800">
                            {member.email && (
                              <a href={`mailto:${member.email}`} className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:text-white transition-colors">
                                <Mail className="w-4 h-4" />
                              </a>
                            )}
                            {member.linkedin_url && (
                              <a href={member.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:text-blue-400 transition-colors">
                                <Linkedin className="w-4 h-4" />
                              </a>
                            )}
                            <div className="flex-1" />
                            {isAdmin && (
                              <>
                                <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(member)} className="text-gray-400 hover:text-white">
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => handleDelete(member.id)} className="text-gray-400 hover:text-red-400">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Hiring Needs Banner */}
        <Card className="bg-gradient-to-r from-red-500/10 via-orange-500/10 to-yellow-500/10 border-orange-500/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-orange-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-white mb-1">Hiring Needs</h3>
                <p className="text-gray-300 text-sm">
                  Marketing Team: <span className="text-orange-400 font-medium">7 people needed</span> • 
                  Artist Onboarding: <span className="text-orange-400 font-medium">2 roles needed</span> • 
                  Service Provider Onboarding: <span className="text-orange-400 font-medium">2 roles needed</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </InternalLayout>
  );
};

export default InternalTeam;









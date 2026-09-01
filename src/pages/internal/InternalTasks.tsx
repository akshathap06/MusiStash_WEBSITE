/**
 * MusiStash Internal Tasks Management
 * Create, track, and manage tasks with priority and assignments
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalTask, TeamMember } from '@/services/internalPortalService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ListTodo, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2,
  Circle,
  AlertTriangle,
  Clock,
  Filter,
  Calendar,
  Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const categories = ['App QA', 'Team Recruitment', 'Artist Onboarding', 'Service Provider Onboarding', 'Marketing', 'Engineering', 'Fundraising', 'Other'];
const priorities = ['critical', 'high', 'medium', 'low'];
const statuses = ['pending', 'in_progress', 'completed', 'blocked', 'cancelled'];

const InternalTasks = () => {
  const { employee, isAuthenticated, isLoading: authLoading } = useInternalAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<InternalTask[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<InternalTask | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    status: 'pending',
    assigned_to: '',
    assigned_to_name: '',
    due_date: '',
    notes: ''
  });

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
      const [tasksData, membersData] = await Promise.all([
        internalPortalService.getTasks(),
        internalPortalService.getTeamMembers()
      ]);
      setTasks(tasksData);
      setTeamMembers(membersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (task?: InternalTask) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        description: task.description || '',
        category: task.category || '',
        priority: task.priority,
        status: task.status,
        assigned_to: task.assigned_to || '',
        assigned_to_name: task.assigned_to_name || '',
        due_date: task.due_date || '',
        notes: task.notes || ''
      });
      // Set multi-select assignees
      setSelectedAssignees(task.assigned_to_ids || (task.assigned_to ? [task.assigned_to] : []));
    } else {
      setEditingTask(null);
      setFormData({
        title: '',
        description: '',
        category: '',
        priority: 'medium',
        status: 'pending',
        assigned_to: '',
        assigned_to_name: '',
        due_date: '',
        notes: ''
      });
      setSelectedAssignees([]);
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get assigned person's names for group tasks
    const assigneeNames = getAssigneeNames(selectedAssignees);
    
    // For backward compatibility, also set single assignee if only one selected
    const singleAssignee = selectedAssignees.length === 1 ? selectedAssignees[0] : undefined;
    const singleAssigneeName = selectedAssignees.length === 1 ? assigneeNames[0] : undefined;
    
    const taskData = {
      title: formData.title,
      description: formData.description || undefined,
      category: formData.category || undefined,
      priority: formData.priority as InternalTask['priority'],
      status: formData.status as InternalTask['status'],
      assigned_to: singleAssignee,
      assigned_to_name: singleAssigneeName,
      assigned_to_ids: selectedAssignees.length > 0 ? selectedAssignees : undefined,
      assigned_to_names_list: selectedAssignees.length > 0 ? assigneeNames : undefined,
      due_date: formData.due_date || undefined,
      notes: formData.notes || undefined,
      created_by: employee?.id
    };

    try {
      if (editingTask) {
        const success = await internalPortalService.updateTask(editingTask.id, taskData);
        if (success) {
          toast.success('Task updated');
          loadData();
          setDialogOpen(false);
        } else {
          toast.error('Failed to update task. Please check the form data.');
        }
      } else {
        const newTask = await internalPortalService.createTask(taskData);
        if (newTask) {
          toast.success('Task created');
          loadData();
          setDialogOpen(false);
        } else {
          toast.error('Failed to create task. Please check the console for details.');
        }
      }
    } catch (error: any) {
      console.error('Task save error:', error);
      toast.error(error?.message || 'Failed to save task');
    }
  };

  const handleToggleComplete = async (task: InternalTask) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const success = await internalPortalService.updateTask(task.id, { status: newStatus });
      if (success) {
        toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened');
        loadData();
      }
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const success = await internalPortalService.deleteTask(id);
      if (success) {
        toast.success('Task deleted');
        loadData();
      }
    } catch (error) {
      toast.error('Failed to delete task');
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
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'in_progress': return 'bg-cyan-500/20 text-cyan-400';
      case 'pending': return 'bg-gray-500/20 text-gray-400';
      case 'blocked': return 'bg-red-500/20 text-red-400';
      case 'cancelled': return 'bg-gray-600/20 text-gray-500';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    if (filter === 'active') return task.status !== 'completed' && task.status !== 'cancelled';
    if (filter === 'completed') return task.status === 'completed';
    if (filter === 'critical') return task.priority === 'critical' && task.status !== 'completed';
    return true;
  });

  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    critical: tasks.filter(t => t.priority === 'critical' && t.status !== 'completed').length
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  const TaskCard = ({ task }: { task: InternalTask }) => (
    <div className={cn(
      "p-4 rounded-lg bg-gray-800/30 border transition-all hover:bg-gray-800/50 group",
      task.status === 'completed' ? 'border-gray-800/50 opacity-60' : 'border-gray-700/30'
    )}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => handleToggleComplete(task)}
          className={cn(
            "mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
            task.status === 'completed' 
              ? 'bg-green-500 border-green-500' 
              : 'border-gray-600 hover:border-cyan-500'
          )}
        >
          {task.status === 'completed' && <CheckCircle2 className="w-3 h-3 text-white" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={cn(
              "font-medium",
              task.status === 'completed' ? 'text-gray-500 line-through' : 'text-white'
            )}>
              {task.title}
            </h4>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(task)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                <Edit2 className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(task.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
          
          {task.description && (
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">{task.description}</p>
          )}
          
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge variant="outline" className={getPriorityColor(task.priority)}>
              {task.priority}
            </Badge>
            <Badge variant="outline" className={getStatusColor(task.status)}>
              {task.status.replace('_', ' ')}
            </Badge>
            {task.category && (
              <Badge variant="outline" className="bg-gray-700/50 text-gray-300 border-gray-600">
                {task.category}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 flex-wrap">
            {/* Show group assignees or single assignee - clickable to view profile */}
            {task.assigned_to_names_list && task.assigned_to_names_list.length > 0 && task.assigned_to_ids ? (
              <div className="flex items-center gap-1 flex-wrap">
                <Users className="w-3 h-3 text-purple-400" />
                {task.assigned_to_names_list.map((name, idx) => (
                  <span 
                    key={idx} 
                    className="px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs cursor-pointer hover:bg-purple-500/40 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (task.assigned_to_ids && task.assigned_to_ids[idx]) {
                        navigate(`/internal/employee/${task.assigned_to_ids[idx]}`);
                      }
                    }}
                  >
                    {name}
                  </span>
                ))}
              </div>
            ) : task.assigned_to_name && task.assigned_to && (
              <span 
                className="flex items-center gap-1 cursor-pointer hover:text-purple-300 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/internal/employee/${task.assigned_to}`);
                }}
              >
                <Circle className="w-3 h-3 fill-purple-500 text-purple-500" />
                {task.assigned_to_name}
              </span>
            )}
            {task.due_date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <InternalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <ListTodo className="w-8 h-8 text-cyan-400" />
              Tasks
            </h1>
            <p className="text-gray-400 mt-1">
              Track and manage team workstreams
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingTask ? 'Edit Task' : 'Create Task'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingTask ? 'Update task details' : 'Add a new task to the tracker'}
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
                    <Label className="text-gray-300">Due Date</Label>
                    <Input
                      type="date"
                      value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                    />
                  </div>
                </div>
                {/* Multi-select Team Members for Group Tasks */}
                <div className="space-y-3">
                  <Label className="text-gray-300 flex items-center gap-2">
                    <Users className="w-4 h-4 text-cyan-400" />
                    Assign Team Members (Group Task)
                  </Label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-3 rounded-lg bg-gray-800/30 border border-gray-700/50">
                    {teamMembers.filter(m => m.status === 'active').length > 0 ? (
                      teamMembers.filter(m => m.status === 'active').map(member => (
                        <div
                          key={member.id}
                          className={cn(
                            "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors",
                            selectedAssignees.includes(member.id)
                              ? "bg-cyan-500/20 border border-cyan-500/40"
                              : "hover:bg-gray-700/50 border border-transparent"
                          )}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleAssignee(member.id);
                          }}
                        >
                          <Checkbox 
                            checked={selectedAssignees.includes(member.id)}
                            onCheckedChange={() => toggleAssignee(member.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="border-gray-600 data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{member.name}</p>
                            <p className="text-xs text-gray-500 truncate">{member.role}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm col-span-2 text-center py-2">No active team members</p>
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
                    {editingTask ? 'Save Changes' : 'Create Task'}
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
              <p className="text-sm text-gray-500">Total Tasks</p>
              <p className="text-2xl font-bold text-white">{taskStats.total}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-green-400">{taskStats.completed}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">In Progress</p>
              <p className="text-2xl font-bold text-cyan-400">{taskStats.inProgress}</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">Critical</p>
              <p className="text-2xl font-bold text-red-400">{taskStats.critical}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <Tabs value={filter} onValueChange={setFilter} className="w-full">
          <TabsList className="bg-gray-800/50 border border-gray-700/50">
            <TabsTrigger value="all" className="data-[state=active]:bg-cyan-500">All</TabsTrigger>
            <TabsTrigger value="active" className="data-[state=active]:bg-cyan-500">Active</TabsTrigger>
            <TabsTrigger value="completed" className="data-[state=active]:bg-cyan-500">Completed</TabsTrigger>
            <TabsTrigger value="critical" className="data-[state=active]:bg-cyan-500">
              <AlertTriangle className="w-4 h-4 mr-1" />
              Critical
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Tasks List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : filteredTasks.length > 0 ? (
          <div className="space-y-3">
            {filteredTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <ListTodo className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No tasks found</h3>
            <p className="text-gray-500 mt-1">Create a new task to get started</p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalTasks;


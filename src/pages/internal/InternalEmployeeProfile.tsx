/**
 * MusiStash Internal Employee Profile
 * View employee details and their assigned tasks
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, TeamMember, InternalTask } from '@/services/internalPortalService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User,
  Mail,
  Linkedin,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  ListTodo,
  Calendar,
  Briefcase,
  Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';

const priorityColors = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/50',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  low: 'bg-green-500/20 text-green-400 border-green-500/50',
};

const statusColors = {
  pending: 'bg-gray-500/20 text-gray-400',
  in_progress: 'bg-blue-500/20 text-blue-400',
  completed: 'bg-green-500/20 text-green-400',
  blocked: 'bg-red-500/20 text-red-400',
  cancelled: 'bg-gray-500/20 text-gray-500',
};

const InternalEmployeeProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, isLoading: authLoading } = useInternalAuth();
  const navigate = useNavigate();
  
  const [member, setMember] = useState<TeamMember | null>(null);
  const [tasks, setTasks] = useState<InternalTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (id) {
      loadProfileData();
    }
  }, [id]);

  const loadProfileData = async () => {
    try {
      // Load team members and find this one
      const members = await internalPortalService.getTeamMembers();
      const foundMember = members.find(m => m.id === id);
      setMember(foundMember || null);

      // Load all tasks and filter for this member
      const allTasks = await internalPortalService.getTasks();
      const memberTasks = allTasks.filter(task => 
        task.assigned_to === id || 
        (task.assigned_to_ids && task.assigned_to_ids.includes(id))
      );
      setTasks(memberTasks);
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-400" />;
      case 'blocked':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      default:
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };

  if (authLoading || isLoading) {
    return (
      <InternalLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-gray-400">Loading profile...</div>
        </div>
      </InternalLayout>
    );
  }

  if (!member) {
    return (
      <InternalLayout>
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="mb-4 text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-6 text-center">
              <User className="w-16 h-16 mx-auto text-gray-600 mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">Team Member Not Found</h2>
              <p className="text-gray-400">The team member you're looking for doesn't exist.</p>
            </CardContent>
          </Card>
        </div>
      </InternalLayout>
    );
  }

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;

  return (
    <InternalLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Profile Header */}
        <Card className="bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-4xl font-bold text-white">
                {member.name.charAt(0).toUpperCase()}
              </div>
              
              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-white">{member.name}</h1>
                  <Badge className={cn(
                    member.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                    member.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                    'bg-gray-500/20 text-gray-400 border-gray-500/50'
                  )}>
                    {member.status}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-4 text-gray-400">
                  {member.role && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      <span>{member.role}</span>
                    </div>
                  )}
                  {member.department && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      <span>{member.department}</span>
                    </div>
                  )}
                  {member.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <a href={`mailto:${member.email}`} className="hover:text-cyan-400 transition-colors">
                        {member.email}
                      </a>
                    </div>
                  )}
                  {member.linkedin_url && (
                    <a 
                      href={member.linkedin_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 hover:text-cyan-400 transition-colors"
                    >
                      <Linkedin className="w-4 h-4" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                </div>

                {member.responsibilities && member.responsibilities.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 mb-2">Responsibilities</p>
                    <div className="flex flex-wrap gap-2">
                      {member.responsibilities.map((resp, idx) => (
                        <Badge key={idx} variant="outline" className="border-gray-600 text-gray-300">
                          {resp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {member.notes && (
                  <p className="mt-4 text-gray-400 text-sm">{member.notes}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-4 text-center">
              <ListTodo className="w-8 h-8 mx-auto mb-2 text-cyan-400" />
              <p className="text-2xl font-bold text-white">{tasks.length}</p>
              <p className="text-sm text-gray-400">Total Tasks</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-4 text-center">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-400" />
              <p className="text-2xl font-bold text-white">{completedTasks}</p>
              <p className="text-sm text-gray-400">Completed</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-4 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-blue-400" />
              <p className="text-2xl font-bold text-white">{inProgressTasks}</p>
              <p className="text-sm text-gray-400">In Progress</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900/50 border-gray-800">
            <CardContent className="pt-4 text-center">
              <Circle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-2xl font-bold text-white">{pendingTasks}</p>
              <p className="text-sm text-gray-400">Pending</p>
            </CardContent>
          </Card>
        </div>

        {/* Assigned Tasks */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-cyan-400" />
              Assigned Tasks
            </CardTitle>
            <CardDescription>Tasks assigned to {member.name}</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <ListTodo className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No tasks assigned yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map(task => (
                  <div 
                    key={task.id}
                    className="flex items-center gap-4 p-4 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors cursor-pointer"
                    onClick={() => navigate('/internal/tasks')}
                  >
                    {getStatusIcon(task.status)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate">{task.title}</h4>
                      {task.description && (
                        <p className="text-sm text-gray-400 truncate">{task.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={cn('text-xs', priorityColors[task.priority as keyof typeof priorityColors])}>
                        {task.priority}
                      </Badge>
                      <Badge className={cn('text-xs', statusColors[task.status as keyof typeof statusColors])}>
                        {task.status.replace('_', ' ')}
                      </Badge>
                      {task.due_date && (
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" />
                          {new Date(task.due_date).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </InternalLayout>
  );
};

export default InternalEmployeeProfile;






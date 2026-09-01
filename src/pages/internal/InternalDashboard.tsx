/**
 * MusiStash Internal Dashboard
 * Main overview page with stats and quick actions
 */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalMilestone, InternalTask, InternalNote } from '@/services/internalPortalService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  Users, 
  ListTodo, 
  CalendarDays, 
  UserCircle, 
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Target,
  Zap,
  TrendingUp,
  StickyNote
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  criticalTasks: number;
  totalContacts: number;
  activeContacts: number;
  upcomingMilestones: number;
  teamSize: number;
  fundingTargets: number;
  openNotes: number;
}

const InternalDashboard = () => {
  const { employee, isAuthenticated, isLoading: authLoading } = useInternalAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [milestones, setMilestones] = useState<InternalMilestone[]>([]);
  const [recentTasks, setRecentTasks] = useState<InternalTask[]>([]);
  const [openNotes, setOpenNotes] = useState<InternalNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [dashStats, milestonesData, tasksData, notesData] = await Promise.all([
          internalPortalService.getDashboardStats(),
          internalPortalService.getMilestones(),
          internalPortalService.getTasks(),
          internalPortalService.getNotes()
        ]);
        
        setStats(dashStats);
        setMilestones(milestonesData.slice(0, 3));
        setRecentTasks(tasksData.filter(t => t.status !== 'completed').slice(0, 5));
        setOpenNotes(notesData.filter(n => n.status === 'open').slice(0, 3));
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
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
      case 'upcoming': return 'bg-blue-500/20 text-blue-400';
      case 'missed': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    color, 
    subtitle,
    link
  }: { 
    title: string; 
    value: number | string; 
    icon: React.ElementType; 
    color: string;
    subtitle?: string;
    link?: string;
  }) => (
    <Card className="bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            <p className="text-3xl font-bold text-white">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          </div>
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
            color
          )}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        {link && (
          <Link to={link} className="inline-flex items-center gap-1 text-sm text-cyan-400 mt-4 hover:gap-2 transition-all">
            View Details <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </CardContent>
    </Card>
  );

  return (
    <InternalLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">
              {getGreeting()}, {employee?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-400 mt-1">
              Here's what's happening at MusiStash today
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700">
              <Link to="/internal/tasks">
                <ListTodo className="w-4 h-4 mr-2" />
                Add Task
              </Link>
            </Button>
          </div>
        </div>

        {/* Mission Statement Banner */}
        <Card className="bg-gradient-to-r from-cyan-500/10 via-teal-500/10 to-blue-500/10 border-cyan-500/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">Our Mission</h3>
                <p className="text-gray-300 leading-relaxed">
                  To empower independent artists to raise capital without sacrificing ownership or creative control, 
                  while enabling fans to participate in the financial upside of the music they believe in.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Tasks"
            value={stats?.pendingTasks || 0}
            icon={ListTodo}
            color="bg-cyan-500/20 text-cyan-400"
            subtitle={`${stats?.criticalTasks || 0} critical`}
            link="/internal/tasks"
          />
          <StatCard
            title="Team Members"
            value={stats?.teamSize || 0}
            icon={Users}
            color="bg-purple-500/20 text-purple-400"
            link="/internal/team"
          />
          <StatCard
            title="Contacts"
            value={stats?.activeContacts || 0}
            icon={UserCircle}
            color="bg-blue-500/20 text-blue-400"
            subtitle={`${stats?.totalContacts || 0} total`}
            link="/internal/contacts"
          />
          <StatCard
            title="Funding Targets"
            value={stats?.fundingTargets || 0}
            icon={DollarSign}
            color="bg-green-500/20 text-green-400"
            link="/internal/funding"
          />
        </div>

        {/* Task Progress */}
        {stats && stats.totalTasks > 0 && (
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                Overall Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Progress 
                  value={(stats.completedTasks / stats.totalTasks) * 100} 
                  className="flex-1 h-3 bg-gray-800"
                />
                <span className="text-white font-semibold min-w-[60px]">
                  {Math.round((stats.completedTasks / stats.totalTasks) * 100)}%
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-2">
                {stats.completedTasks} of {stats.totalTasks} tasks completed
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Milestones */}
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg text-white flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-cyan-400" />
                  Upcoming Milestones
                </CardTitle>
                <CardDescription className="text-gray-500">Critical deadlines & phases</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-cyan-400 hover:text-cyan-300">
                <Link to="/internal/timeline">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {milestones.length > 0 ? (
                milestones.map(milestone => (
                  <div key={milestone.id} className="p-4 rounded-lg bg-gray-800/30 border border-gray-700/30">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-white">{milestone.title}</h4>
                        {milestone.description && (
                          <p className="text-sm text-gray-400 mt-1 line-clamp-1">{milestone.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className={getPriorityColor(milestone.priority)}>
                            {milestone.priority}
                          </Badge>
                          <Badge variant="outline" className={getStatusColor(milestone.status)}>
                            {milestone.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      {milestone.end_date && (
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-gray-500">Due</p>
                          <p className="text-sm font-medium text-white">
                            {new Date(milestone.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No upcoming milestones</p>
              )}
            </CardContent>
          </Card>

          {/* Active Tasks */}
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg text-white flex items-center gap-2">
                  <ListTodo className="w-5 h-5 text-cyan-400" />
                  Active Tasks
                </CardTitle>
                <CardDescription className="text-gray-500">Current workstreams</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-cyan-400 hover:text-cyan-300">
                <Link to="/internal/tasks">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentTasks.length > 0 ? (
                recentTasks.map(task => (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-colors">
                    <div className={cn(
                      "w-2 h-2 rounded-full flex-shrink-0",
                      task.priority === 'critical' ? 'bg-red-500' :
                      task.priority === 'high' ? 'bg-orange-500' :
                      task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{task.title}</p>
                      <p className="text-xs text-gray-500">{task.category}</p>
                    </div>
                    {task.assigned_to_name && (
                      <span className="text-xs text-gray-400 bg-gray-700/50 px-2 py-1 rounded">
                        {task.assigned_to_name}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No active tasks</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Open Notes / Action Items */}
        {openNotes.length > 0 && (
          <Card className="bg-gray-900/50 border-gray-800/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg text-white flex items-center gap-2">
                  <StickyNote className="w-5 h-5 text-yellow-400" />
                  Open Items
                </CardTitle>
                <CardDescription className="text-gray-500">Action items & decisions needed</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-cyan-400 hover:text-cyan-300">
                <Link to="/internal/notes">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {openNotes.map(note => (
                  <div key={note.id} className="p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                    <h4 className="font-medium text-white line-clamp-1">{note.title}</h4>
                    {note.content && (
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">{note.content}</p>
                    )}
                    <Badge variant="outline" className={cn("mt-2", getPriorityColor(note.priority))}>
                      {note.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/internal/team" className="p-4 rounded-lg bg-gray-900/50 border border-gray-800/50 hover:border-cyan-500/30 transition-all group">
            <Users className="w-6 h-6 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium text-white">Team</p>
            <p className="text-xs text-gray-500">Manage members</p>
          </Link>
          <Link to="/internal/contacts" className="p-4 rounded-lg bg-gray-900/50 border border-gray-800/50 hover:border-cyan-500/30 transition-all group">
            <UserCircle className="w-6 h-6 text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium text-white">Contacts</p>
            <p className="text-xs text-gray-500">CRM & outreach</p>
          </Link>
          <Link to="/internal/funding" className="p-4 rounded-lg bg-gray-900/50 border border-gray-800/50 hover:border-cyan-500/30 transition-all group">
            <DollarSign className="w-6 h-6 text-green-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium text-white">Funding</p>
            <p className="text-xs text-gray-500">Track investors</p>
          </Link>
          <Link to="/internal/templates" className="p-4 rounded-lg bg-gray-900/50 border border-gray-800/50 hover:border-cyan-500/30 transition-all group">
            <Zap className="w-6 h-6 text-yellow-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium text-white">Templates</p>
            <p className="text-xs text-gray-500">Message templates</p>
          </Link>
        </div>
      </div>
    </InternalLayout>
  );
};

export default InternalDashboard;









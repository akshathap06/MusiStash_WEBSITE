/**
 * MusiStash Internal Calendar
 * Track tasks, milestones, calls, and events
 */

import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalTask, InternalMilestone, InternalContact, InternalNote, FundingTarget } from '@/services/internalPortalService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Target,
  CheckSquare,
  Phone,
  Video,
  Users,
  MapPin,
  Bell,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

// Event type for calls/meetings
interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: 'call' | 'meeting' | 'deadline' | 'reminder' | 'other';
  start_time: string;
  end_time?: string;
  location?: string;
  attendees?: string[];
  is_all_day: boolean;
  color?: string;
  created_by?: string;
  created_at: string;
}

// Combined calendar item (can be task, milestone, event, contact followup, note, or funding deadline)
interface CalendarItem {
  id: string;
  title: string;
  subtitle?: string;
  date: Date;
  type: 'task' | 'milestone' | 'event' | 'contact' | 'note' | 'funding';
  priority?: string;
  status?: string;
  eventType?: string;
  time?: string;
  color: string;
  icon?: string;
  original: InternalTask | InternalMilestone | CalendarEvent | InternalContact | InternalNote | FundingTarget;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const eventTypes = [
  { value: 'call', label: 'Call', icon: Phone, color: 'bg-blue-500' },
  { value: 'meeting', label: 'Meeting', icon: Video, color: 'bg-purple-500' },
  { value: 'deadline', label: 'Deadline', icon: Target, color: 'bg-red-500' },
  { value: 'reminder', label: 'Reminder', icon: Bell, color: 'bg-yellow-500' },
  { value: 'other', label: 'Other', icon: CalendarIcon, color: 'bg-gray-500' },
];

const InternalCalendar = () => {
  const { employee, isAuthenticated, isLoading: authLoading } = useInternalAuth();
  const navigate = useNavigate();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState<InternalTask[]>([]);
  const [milestones, setMilestones] = useState<InternalMilestone[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [contacts, setContacts] = useState<InternalContact[]>([]);
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [fundingTargets, setFundingTargets] = useState<FundingTarget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedItem, setSelectedItem] = useState<CalendarItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [newEventForm, setNewEventForm] = useState({
    title: '',
    description: '',
    event_type: 'call',
    date: '',
    start_time: '',
    end_time: '',
    location: '',
    is_all_day: false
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
      const [tasksData, milestonesData, eventsData, contactsData, notesData, fundingData] = await Promise.all([
        internalPortalService.getTasks(),
        internalPortalService.getMilestones(),
        loadEvents(),
        internalPortalService.getContacts(),
        internalPortalService.getNotes(),
        internalPortalService.getFundingTargets()
      ]);
      setTasks(tasksData);
      setMilestones(milestonesData);
      setEvents(eventsData);
      setContacts(contactsData);
      setNotes(notesData);
      setFundingTargets(fundingData);
    } catch (error) {
      console.error('Error loading calendar data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadEvents = async (): Promise<CalendarEvent[]> => {
    try {
      const { data, error } = await supabase
        .from('internal_calendar_events')
        .select('*')
        .order('start_time', { ascending: true });
      
      if (error) {
        // Table might not exist yet, return empty
        console.log('Events table may not exist:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      return [];
    }
  };

  const createEvent = async () => {
    if (!newEventForm.title || !newEventForm.date) {
      toast.error('Title and date are required');
      return;
    }

    try {
      const startDateTime = newEventForm.is_all_day 
        ? `${newEventForm.date}T00:00:00`
        : `${newEventForm.date}T${newEventForm.start_time || '09:00'}:00`;
      
      const endDateTime = newEventForm.end_time 
        ? `${newEventForm.date}T${newEventForm.end_time}:00`
        : undefined;

      const { data, error } = await supabase
        .from('internal_calendar_events')
        .insert({
          title: newEventForm.title,
          description: newEventForm.description || null,
          event_type: newEventForm.event_type,
          start_time: startDateTime,
          end_time: endDateTime,
          location: newEventForm.location || null,
          is_all_day: newEventForm.is_all_day,
          created_by: employee?.id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Event created!');
      setEventDialogOpen(false);
      setNewEventForm({
        title: '',
        description: '',
        event_type: 'call',
        date: '',
        start_time: '',
        end_time: '',
        location: '',
        is_all_day: false
      });
      loadData();
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event. Make sure to run the SQL setup.');
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('internal_calendar_events')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      toast.success('Event deleted');
      setDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  // Get calendar items for a specific date
  const getCalendarItems = useMemo(() => {
    const items: CalendarItem[] = [];

    // Add tasks
    tasks.forEach(task => {
      if (task.due_date) {
        items.push({
          id: `task-${task.id}`,
          title: task.title,
          date: new Date(task.due_date),
          type: 'task',
          priority: task.priority,
          status: task.status,
          color: task.priority === 'critical' ? 'bg-red-500' : 
                 task.priority === 'high' ? 'bg-orange-500' : 
                 task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500',
          original: task
        });
      }
    });

    // Add milestones
    milestones.forEach(milestone => {
      if (milestone.end_date) {
        items.push({
          id: `milestone-${milestone.id}`,
          title: milestone.title,
          date: new Date(milestone.end_date),
          type: 'milestone',
          priority: milestone.priority,
          status: milestone.status,
          color: milestone.priority === 'critical' ? 'bg-red-600' : 
                 milestone.priority === 'high' ? 'bg-purple-500' : 
                 'bg-cyan-500',
          original: milestone
        });
      }
    });

    // Add contact follow-ups
    contacts.forEach(contact => {
      if (contact.next_followup_date) {
        items.push({
          id: `contact-${contact.id}`,
          title: `Follow up: ${contact.name}`,
          subtitle: contact.company || contact.title,
          date: new Date(contact.next_followup_date),
          type: 'contact',
          priority: contact.priority,
          status: contact.status,
          color: contact.priority === 'high' ? 'bg-pink-500' : 
                 contact.priority === 'medium' ? 'bg-pink-400' : 'bg-pink-300',
          original: contact
        });
      }
    });

    // Add notes with due dates
    notes.forEach(note => {
      if (note.due_date) {
        items.push({
          id: `note-${note.id}`,
          title: note.title,
          date: new Date(note.due_date),
          type: 'note',
          priority: note.priority,
          status: note.status,
          color: note.priority === 'high' ? 'bg-amber-500' : 
                 note.priority === 'medium' ? 'bg-amber-400' : 'bg-amber-300',
          original: note
        });
      }
    });

    // Add funding application deadlines
    fundingTargets.forEach(funding => {
      if (funding.application_deadline) {
        items.push({
          id: `funding-${funding.id}`,
          title: `Deadline: ${funding.name}`,
          subtitle: funding.funding_range,
          date: new Date(funding.application_deadline),
          type: 'funding',
          priority: funding.priority,
          status: funding.status,
          color: funding.priority === 'high' ? 'bg-emerald-500' : 
                 funding.priority === 'medium' ? 'bg-emerald-400' : 'bg-emerald-300',
          original: funding
        });
      }
    });

    // Add events
    events.forEach(event => {
      const eventDate = new Date(event.start_time);
      const eventType = eventTypes.find(t => t.value === event.event_type);
      items.push({
        id: `event-${event.id}`,
        title: event.title,
        date: eventDate,
        type: 'event',
        eventType: event.event_type,
        time: event.is_all_day ? 'All day' : eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        color: eventType?.color || 'bg-blue-500',
        original: event
      });
    });

    return items;
  }, [tasks, milestones, events, contacts, notes, fundingTargets]);

  // Get items for a specific day
  const getItemsForDay = (date: Date) => {
    return getCalendarItems.filter(item => 
      item.date.toDateString() === date.toDateString()
    );
  };

  // Calendar grid
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();
    
    const days: (Date | null)[] = [];
    
    // Add empty slots for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  }, [currentDate]);

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    const items = getItemsForDay(date);
    if (items.length > 0) {
      setDialogOpen(true);
    } else {
      // Open create event dialog with date pre-filled
      setNewEventForm(prev => ({
        ...prev,
        date: date.toISOString().split('T')[0]
      }));
      setEventDialogOpen(true);
    }
  };

  const handleItemClick = (item: CalendarItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const openCreateEventDialog = () => {
    setNewEventForm({
      title: '',
      description: '',
      event_type: 'call',
      date: new Date().toISOString().split('T')[0],
      start_time: '',
      end_time: '',
      location: '',
      is_all_day: false
    });
    setEventDialogOpen(true);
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
              <CalendarIcon className="w-8 h-8 text-cyan-400" />
              Calendar
            </h1>
            <p className="text-gray-400 mt-1">
              Track tasks, milestones, calls, and events
            </p>
          </div>
          <Button 
            onClick={openCreateEventDialog}
            className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Event
          </Button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-sm text-gray-400">Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500" />
            <span className="text-sm text-gray-400">Milestones</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-sm text-gray-400">Calls/Events</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-pink-500" />
            <span className="text-sm text-gray-400">Contact Follow-ups</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-sm text-gray-400">Notes</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-sm text-gray-400">Funding Deadlines</span>
          </div>
        </div>

        {/* Calendar Card */}
        <Card className="bg-gray-900/50 border-gray-800/50">
          <CardHeader className="border-b border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={goToPreviousMonth}
                  className="text-gray-400 hover:text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl font-semibold text-white min-w-[200px] text-center">
                  {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={goToNextMonth}
                  className="text-gray-400 hover:text-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={goToToday}
                className="border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Today
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
              </div>
            ) : (
              <>
                {/* Days Header */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {DAYS.map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>
                
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((date, index) => {
                    if (!date) {
                      return <div key={`empty-${index}`} className="h-28 bg-gray-900/30 rounded-lg" />;
                    }
                    
                    const dayItems = getItemsForDay(date);
                    const hasItems = dayItems.length > 0;
                    
                    return (
                      <div
                        key={date.toISOString()}
                        onClick={() => handleDayClick(date)}
                        className={cn(
                          "h-28 p-2 rounded-lg cursor-pointer transition-all border",
                          isToday(date) 
                            ? "bg-cyan-500/10 border-cyan-500/50" 
                            : "bg-gray-800/30 border-transparent hover:border-gray-700",
                          hasItems && "ring-1 ring-cyan-500/20"
                        )}
                      >
                        <div className={cn(
                          "text-sm font-medium mb-1",
                          isToday(date) ? "text-cyan-400" : "text-gray-400"
                        )}>
                          {date.getDate()}
                        </div>
                        <div className="space-y-1 overflow-hidden">
                          {dayItems.slice(0, 3).map(item => (
                            <div
                              key={item.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleItemClick(item);
                              }}
                              className={cn(
                                "text-xs px-1.5 py-0.5 rounded truncate text-white",
                                item.color
                              )}
                            >
                              {item.time && <span className="opacity-75 mr-1">{item.time}</span>}
                              {item.title}
                            </div>
                          ))}
                          {dayItems.length > 3 && (
                            <div className="text-xs text-gray-500 pl-1">
                              +{dayItems.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Items */}
        <Card className="bg-gray-900/50 border-gray-800/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" />
              Upcoming This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getCalendarItems
                .filter(item => {
                  const today = new Date();
                  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                  return item.date >= today && item.date <= nextWeek;
                })
                .sort((a, b) => a.date.getTime() - b.date.getTime())
                .slice(0, 5)
                .map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                  >
                    <div className={cn("w-2 h-10 rounded-full", item.color)} />
                    <div className="flex-1">
                      <p className="text-white font-medium">{item.title}</p>
                      <p className="text-sm text-gray-400">
                        {item.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        {item.time && ` • ${item.time}`}
                      </p>
                    </div>
                    <Badge variant="outline" className={cn(
                      "capitalize",
                      item.type === 'task' ? "text-orange-400 border-orange-400/30" :
                      item.type === 'milestone' ? "text-purple-400 border-purple-400/30" :
                      item.type === 'contact' ? "text-pink-400 border-pink-400/30" :
                      item.type === 'note' ? "text-amber-400 border-amber-400/30" :
                      item.type === 'funding' ? "text-emerald-400 border-emerald-400/30" :
                      "text-blue-400 border-blue-400/30"
                    )}>
                      {item.type === 'contact' ? 'follow-up' : item.type}
                    </Badge>
                  </div>
                ))}
              {getCalendarItems.filter(item => {
                const today = new Date();
                const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                return item.date >= today && item.date <= nextWeek;
              }).length === 0 && (
                <p className="text-gray-500 text-center py-4">No upcoming items this week</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Items Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">
              {selectedDate ? (
                <span className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-cyan-400" />
                  {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              ) : selectedItem?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedDate && (
            <div className="space-y-3">
              {getItemsForDay(selectedDate).map(item => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg"
                >
                  <div className={cn("w-2 h-full min-h-[40px] rounded-full", item.color)} />
                  <div className="flex-1">
                    <p className="text-white font-medium">{item.title}</p>
                    {item.subtitle && (
                      <p className="text-xs text-gray-500">{item.subtitle}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className={cn(
                        "text-xs capitalize",
                        item.type === 'task' ? "text-orange-400 border-orange-400/30" :
                        item.type === 'milestone' ? "text-purple-400 border-purple-400/30" :
                        item.type === 'contact' ? "text-pink-400 border-pink-400/30" :
                        item.type === 'note' ? "text-amber-400 border-amber-400/30" :
                        item.type === 'funding' ? "text-emerald-400 border-emerald-400/30" :
                        "text-blue-400 border-blue-400/30"
                      )}>
                        {item.type === 'contact' ? 'follow-up' : item.type}
                      </Badge>
                      {item.time && (
                        <span className="text-xs text-gray-500">{item.time}</span>
                      )}
                      {item.priority && (
                        <Badge variant="outline" className={cn(
                          "text-xs capitalize",
                          item.priority === 'critical' ? "text-red-400" :
                          item.priority === 'high' ? "text-orange-400" :
                          "text-gray-400"
                        )}>
                          {item.priority}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {item.type === 'event' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteEvent((item.original as CalendarEvent).id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              ))}
              <Button
                onClick={() => {
                  setDialogOpen(false);
                  setNewEventForm(prev => ({
                    ...prev,
                    date: selectedDate.toISOString().split('T')[0]
                  }));
                  setEventDialogOpen(true);
                }}
                className="w-full bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Event on This Day
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Event Dialog */}
      <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              Create Event
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Add a call, meeting, or reminder to your calendar
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Event Type</Label>
              <Select 
                value={newEventForm.event_type} 
                onValueChange={(v) => setNewEventForm(prev => ({ ...prev, event_type: v }))}
              >
                <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {eventTypes.map(type => (
                    <SelectItem key={type.value} value={type.value} className="text-white hover:bg-gray-700">
                      <span className="flex items-center gap-2">
                        <type.icon className="w-4 h-4" />
                        {type.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Title *</Label>
              <Input
                value={newEventForm.title}
                onChange={(e) => setNewEventForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Call with investor"
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Date *</Label>
              <Input
                type="date"
                value={newEventForm.date}
                onChange={(e) => setNewEventForm(prev => ({ ...prev, date: e.target.value }))}
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="all-day"
                checked={newEventForm.is_all_day}
                onChange={(e) => setNewEventForm(prev => ({ ...prev, is_all_day: e.target.checked }))}
                className="rounded border-gray-700 bg-gray-800"
              />
              <Label htmlFor="all-day" className="text-gray-300">All day event</Label>
            </div>

            {!newEventForm.is_all_day && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Start Time</Label>
                  <Input
                    type="time"
                    value={newEventForm.start_time}
                    onChange={(e) => setNewEventForm(prev => ({ ...prev, start_time: e.target.value }))}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">End Time</Label>
                  <Input
                    type="time"
                    value={newEventForm.end_time}
                    onChange={(e) => setNewEventForm(prev => ({ ...prev, end_time: e.target.value }))}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-gray-300">Location / Link</Label>
              <Input
                value={newEventForm.location}
                onChange={(e) => setNewEventForm(prev => ({ ...prev, location: e.target.value }))}
                placeholder="e.g., Zoom link or address"
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Description</Label>
              <Textarea
                value={newEventForm.description}
                onChange={(e) => setNewEventForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Notes about this event..."
                rows={2}
                className="bg-gray-800/50 border-gray-700 text-white"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setEventDialogOpen(false)} className="text-gray-400">
              Cancel
            </Button>
            <Button onClick={createEvent} className="bg-cyan-500 hover:bg-cyan-600">
              Create Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </InternalLayout>
  );
};

export default InternalCalendar;


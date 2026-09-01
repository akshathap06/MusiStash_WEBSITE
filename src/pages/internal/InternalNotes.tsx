/**
 * MusiStash Internal Notes
 * Track open items, action items, and decisions
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, InternalNote } from '@/services/internalPortalService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  StickyNote, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2,
  Lightbulb,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const categories = ['general', 'action_item', 'decision', 'idea', 'meeting_notes'];
const priorities = ['high', 'medium', 'low'];
const statuses = ['open', 'in_progress', 'completed', 'archived'];

const InternalNotes = () => {
  const { employee, isAuthenticated, isLoading: authLoading } = useInternalAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<InternalNote | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general',
    priority: 'medium',
    status: 'open',
    due_date: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await internalPortalService.getNotes();
      setNotes(data);
    } catch (error) {
      console.error('Error loading notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (note?: InternalNote) => {
    if (note) {
      setEditingNote(note);
      setFormData({
        title: note.title,
        content: note.content || '',
        category: note.category || 'general',
        priority: note.priority,
        status: note.status,
        due_date: note.due_date || ''
      });
    } else {
      setEditingNote(null);
      setFormData({
        title: '',
        content: '',
        category: 'general',
        priority: 'medium',
        status: 'open',
        due_date: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const noteData = {
      title: formData.title,
      content: formData.content || undefined,
      category: formData.category,
      priority: formData.priority as InternalNote['priority'],
      status: formData.status as InternalNote['status'],
      due_date: formData.due_date || undefined,
      created_by: employee?.id
    };

    try {
      if (editingNote) {
        const success = await internalPortalService.updateNote(editingNote.id, noteData);
        if (success) {
          toast.success('Note updated');
          loadNotes();
        }
      } else {
        const newNote = await internalPortalService.createNote(noteData);
        if (newNote) {
          toast.success('Note created');
          loadNotes();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save note');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
      const success = await internalPortalService.deleteNote(id);
      if (success) {
        toast.success('Note deleted');
        loadNotes();
      }
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const handleStatusChange = async (note: InternalNote, newStatus: string) => {
    try {
      const success = await internalPortalService.updateNote(note.id, { status: newStatus as InternalNote['status'] });
      if (success) {
        toast.success('Status updated');
        loadNotes();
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
      case 'open': return 'bg-blue-500/20 text-blue-400';
      case 'in_progress': return 'bg-cyan-500/20 text-cyan-400';
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'archived': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'action_item': return AlertCircle;
      case 'decision': return CheckCircle2;
      case 'idea': return Lightbulb;
      case 'meeting_notes': return MessageSquare;
      default: return StickyNote;
    }
  };

  const filteredNotes = notes.filter(note => {
    if (filter === 'all') return true;
    if (filter === 'active') return note.status === 'open' || note.status === 'in_progress';
    if (filter === 'action_item') return note.category === 'action_item';
    if (filter === 'completed') return note.status === 'completed';
    return true;
  });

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
              <StickyNote className="w-8 h-8 text-yellow-400" />
              Notes & Open Items
            </h1>
            <p className="text-gray-400 mt-1">
              Track action items, decisions, and ideas
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Note
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingNote ? 'Edit Note' : 'Create Note'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingNote ? 'Update note details' : 'Add a new note or action item'}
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
                  <Label className="text-gray-300">Content</Label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={4}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Category</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat} className="text-white hover:bg-gray-700 capitalize">{cat.replace('_', ' ')}</SelectItem>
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
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-cyan-500 hover:bg-cyan-600">
                    {editingNote ? 'Save Changes' : 'Create Note'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter */}
        <Tabs value={filter} onValueChange={setFilter} className="w-full">
          <TabsList className="bg-gray-800/50 border border-gray-700/50">
            <TabsTrigger value="all" className="data-[state=active]:bg-cyan-500">All</TabsTrigger>
            <TabsTrigger value="active" className="data-[state=active]:bg-cyan-500">Active</TabsTrigger>
            <TabsTrigger value="action_item" className="data-[state=active]:bg-cyan-500">Action Items</TabsTrigger>
            <TabsTrigger value="completed" className="data-[state=active]:bg-cyan-500">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Notes Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : filteredNotes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredNotes.map(note => {
              const CategoryIcon = getCategoryIcon(note.category || 'general');
              return (
                <Card key={note.id} className={cn(
                  "bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group",
                  note.status === 'completed' && 'opacity-60'
                )}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          note.category === 'action_item' ? 'bg-red-500/20' :
                          note.category === 'idea' ? 'bg-yellow-500/20' :
                          'bg-cyan-500/20'
                        )}>
                          <CategoryIcon className={cn(
                            "w-5 h-5",
                            note.category === 'action_item' ? 'text-red-400' :
                            note.category === 'idea' ? 'text-yellow-400' :
                            'text-cyan-400'
                          )} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className={cn(
                            "font-semibold truncate",
                            note.status === 'completed' ? 'text-gray-500 line-through' : 'text-white'
                          )}>
                            {note.title}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(note)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(note.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    
                    {note.content && (
                      <p className="text-sm text-gray-400 mb-3 line-clamp-3">{note.content}</p>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge variant="outline" className={getPriorityColor(note.priority)}>
                        {note.priority}
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(note.status)}>
                        {note.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    {note.status !== 'completed' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleStatusChange(note, 'completed')}
                        className="w-full h-8 text-xs bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Mark Complete
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <StickyNote className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No notes found</h3>
            <p className="text-gray-500 mt-1">Add your first note to get started</p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalNotes;









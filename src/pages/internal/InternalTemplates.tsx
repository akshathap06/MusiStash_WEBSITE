/**
 * MusiStash Internal Message Templates
 * Store and use outreach templates
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InternalLayout from '@/components/internal/InternalLayout';
import { useInternalAuth } from '@/hooks/useInternalAuth';
import { internalPortalService, MessageTemplate } from '@/services/internalPortalService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  MessageSquare, 
  Plus, 
  Edit2, 
  Trash2, 
  Copy,
  Mail,
  Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const templateTypes = ['outreach', 'followup', 'intro', 'thank_you'];

const InternalTemplates = () => {
  const { employee, isAuthenticated, isLoading: authLoading } = useInternalAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    template_type: 'outreach',
    subject: '',
    body: ''
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/internal/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await internalPortalService.getMessageTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (template?: MessageTemplate) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        name: template.name,
        template_type: template.template_type,
        subject: template.subject || '',
        body: template.body
      });
    } else {
      setEditingTemplate(null);
      setFormData({
        name: '',
        template_type: 'outreach',
        subject: '',
        body: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const templateData = {
      name: formData.name,
      template_type: formData.template_type as MessageTemplate['template_type'],
      subject: formData.subject || undefined,
      body: formData.body,
      is_active: true,
      created_by: employee?.id
    };

    try {
      if (editingTemplate) {
        const success = await internalPortalService.updateMessageTemplate(editingTemplate.id, templateData);
        if (success) {
          toast.success('Template updated');
          loadTemplates();
        }
      } else {
        const newTemplate = await internalPortalService.createMessageTemplate(templateData);
        if (newTemplate) {
          toast.success('Template created');
          loadTemplates();
        }
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save template');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    
    try {
      const success = await internalPortalService.deleteMessageTemplate(id);
      if (success) {
        toast.success('Template deleted');
        loadTemplates();
      }
    } catch (error) {
      toast.error('Failed to delete template');
    }
  };

  const handleCopy = (template: MessageTemplate) => {
    const text = template.subject 
      ? `Subject: ${template.subject}\n\n${template.body}`
      : template.body;
    navigator.clipboard.writeText(text);
    toast.success('Template copied to clipboard');
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'outreach': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'followup': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'intro': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'thank_you': return 'bg-pink-500/20 text-pink-400 border-pink-500/30';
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
              <MessageSquare className="w-8 h-8 text-pink-400" />
              Message Templates
            </h1>
            <p className="text-gray-400 mt-1">
              Outreach and follow-up templates for easy reuse
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => handleOpenDialog()}
                className="bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Template
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-800 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingTemplate ? 'Edit Template' : 'Create Template'}
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  {editingTemplate ? 'Update template details' : 'Create a new message template'}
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
                    <Label className="text-gray-300">Type</Label>
                    <Select value={formData.template_type} onValueChange={(v) => setFormData({ ...formData, template_type: v })}>
                      <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {templateTypes.map(type => (
                          <SelectItem key={type} value={type} className="text-white hover:bg-gray-700 capitalize">{type.replace('_', ' ')}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Subject Line</Label>
                  <Input
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Email subject..."
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Message Body *</Label>
                  <Textarea
                    value={formData.body}
                    onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                    rows={8}
                    placeholder="Use {{name}}, {{company}} for variables..."
                    required
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                  <p className="text-xs text-gray-500">Use {"{{name}}"}, {"{{company}}"} for personalization</p>
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="text-gray-400">
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-cyan-500 hover:bg-cyan-600">
                    {editingTemplate ? 'Save Changes' : 'Create Template'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Templates Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : templates.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {templates.map(template => (
              <Card key={template.id} className="bg-gray-900/50 border-gray-800/50 hover:border-gray-700/50 transition-all group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-pink-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{template.name}</h3>
                        <Badge variant="outline" className={cn("mt-1", getTypeColor(template.template_type))}>
                          {template.template_type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleCopy(template)} className="h-7 w-7 p-0 text-gray-400 hover:text-cyan-400">
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(template)} className="h-7 w-7 p-0 text-gray-400 hover:text-white">
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(template.id)} className="h-7 w-7 p-0 text-gray-400 hover:text-red-400">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  
                  {template.subject && (
                    <div className="mb-3 p-2 rounded bg-gray-800/50 border border-gray-700/50">
                      <p className="text-xs text-gray-500 mb-1">Subject:</p>
                      <p className="text-sm text-gray-300">{template.subject}</p>
                    </div>
                  )}
                  
                  <div className="p-3 rounded bg-gray-800/30 border border-gray-700/30">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap line-clamp-4">{template.body}</p>
                  </div>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleCopy(template)}
                    className="w-full mt-4 h-8 text-xs bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    Copy to Clipboard
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-400">No templates yet</h3>
            <p className="text-gray-500 mt-1">Create your first message template</p>
          </div>
        )}
      </div>
    </InternalLayout>
  );
};

export default InternalTemplates;









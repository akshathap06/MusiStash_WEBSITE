/**
 * MusiStash Internal Portal Service
 * Completely separate authentication from main app
 */

import { supabase } from '@/lib/supabase';

// Types for internal portal
export interface InternalEmployee {
  id: string;
  email: string;
  name: string;
  role: 'ceo' | 'admin' | 'manager' | 'employee';
  department?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
  last_login_at?: string;
}

export interface TeamMember {
  id: string;
  employee_id?: string;
  name: string;
  email?: string;
  role: string;
  department?: string;
  responsibilities?: string[];
  linkedin_url?: string;
  status: 'active' | 'pending' | 'needed' | 'inactive';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface InternalTask {
  id: string;
  title: string;
  description?: string;
  category?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'cancelled';
  assigned_to?: string;
  assigned_to_name?: string;
  assigned_to_ids?: string[];  // Array for group tasks
  assigned_to_names_list?: string[];  // Array of names for group tasks
  due_date?: string;
  start_date?: string;
  completed_at?: string;
  tags?: string[];
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface InternalMilestone {
  id: string;
  title: string;
  description?: string;
  milestone_type: 'deadline' | 'phase' | 'launch' | 'review';
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'upcoming' | 'in_progress' | 'completed' | 'missed';
  start_date?: string;
  end_date?: string;
  completed_at?: string;
  related_tasks?: string[];
  notes?: string;
  assigned_to?: string[];  // Array of team member IDs
  assigned_to_names?: string[];  // Array of team member names
  created_at: string;
  updated_at: string;
}

export interface InternalContact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  title?: string;
  contact_type: 'advisor' | 'investor' | 'partner' | 'lead' | 'other';
  linkedin_url?: string;
  website_url?: string;
  status: 'new' | 'contacted' | 'in_conversation' | 'committed' | 'passed';
  priority: 'high' | 'medium' | 'low';
  notes?: string;
  last_contacted_at?: string;
  next_followup_date?: string;
  tags?: string[];
  // Enrichment fields
  bio?: string;
  job_role?: string;
  expertise?: string[];
  achievements?: string[];
  why_important?: string;
  how_can_help?: string;
  mutual_connections?: string;
  last_enriched_at?: string;
  enrichment_source?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface FundingTarget {
  id: string;
  name: string;
  organization_type?: string;
  category?: string;
  website_url?: string;
  contact_person?: string;
  contact_email?: string;
  status: 'identified' | 'researching' | 'applied' | 'in_review' | 'accepted' | 'rejected';
  application_deadline?: string;
  funding_range?: string;
  priority: 'high' | 'medium' | 'low';
  notes?: string;
  requirements?: string[];
  created_at: string;
  updated_at: string;
}

export interface ReferenceCompany {
  id: string;
  name: string;
  description?: string;
  website_url?: string;
  category?: string;
  why_relevant?: string;
  key_learnings?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface InternalNote {
  id: string;
  title: string;
  content?: string;
  category?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'in_progress' | 'completed' | 'archived';
  assigned_to?: string;
  due_date?: string;
  tags?: string[];
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  template_type: 'outreach' | 'followup' | 'intro' | 'thank_you';
  subject?: string;
  body: string;
  variables?: string[];
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// Simple hash function for password comparison (not for production - use bcrypt in backend)
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
};

// UUID validation helper
const isValidUUID = (str: string | undefined | null): boolean => {
  if (!str || typeof str !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

// Internal Portal Service
export const internalPortalService = {
  // =====================================================
  // AUTHENTICATION
  // =====================================================
  
  async login(email: string, password: string): Promise<InternalEmployee | null> {
    try {
      const { data, error } = await supabase
        .from('internal_employees')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        console.error('Login error:', error);
        return null;
      }

      // Check password (simple comparison for demo - in production use bcrypt)
      if (data.password_hash !== password && data.password_hash !== simpleHash(password)) {
        console.error('Invalid password');
        return null;
      }

      // Update last login
      await supabase
        .from('internal_employees')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', data.id);

      // Log activity
      await this.logActivity(data.id, 'logged_in', 'employee', data.id, 'User logged in');

      return data as InternalEmployee;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  },

  // Check if employee exists and needs password setup
  // Also checks team_members table and auto-creates employee account if found there
  async checkEmployeeStatus(email: string): Promise<{ exists: boolean; needsPasswordSetup: boolean; name?: string }> {
    try {
      // First check internal_employees table
      const { data: employeeData, error: employeeError } = await supabase
        .from('internal_employees')
        .select('id, name, password_hash, is_active')
        .eq('email', email.toLowerCase())
        .single();

      if (employeeData && !employeeError) {
        if (!employeeData.is_active) {
          return { exists: false, needsPasswordSetup: false };
        }

        // If password_hash is null, empty, or a placeholder like 'pending'
        const needsSetup = !employeeData.password_hash || employeeData.password_hash === '' || employeeData.password_hash === 'pending';
        
        return { 
          exists: true, 
          needsPasswordSetup: needsSetup,
          name: employeeData.name
        };
      }

      // Not in employees table - check team_members table
      const { data: teamMemberData, error: teamError } = await supabase
        .from('internal_team_members')
        .select('id, name, email, role, department, status')
        .eq('email', email.toLowerCase())
        .single();

      if (teamMemberData && !teamError && teamMemberData.status === 'active') {
        // Found in team members! Auto-create an employee account
        const { data: newEmployee, error: createError } = await supabase
          .from('internal_employees')
          .insert({
            email: email.toLowerCase(),
            password_hash: 'pending', // They'll set their password
            name: teamMemberData.name,
            role: 'employee', // Default role for team members
            department: teamMemberData.department,
            is_active: true
          })
          .select()
          .single();

        if (newEmployee && !createError) {
          // Link the team member to the employee account
          await supabase
            .from('internal_team_members')
            .update({ employee_id: newEmployee.id })
            .eq('id', teamMemberData.id);

          return {
            exists: true,
            needsPasswordSetup: true,
            name: teamMemberData.name
          };
        }
      }

      return { exists: false, needsPasswordSetup: false };
    } catch (error) {
      console.error('Check employee status error:', error);
      return { exists: false, needsPasswordSetup: false };
    }
  },

  // Set password for new employee
  async setPassword(email: string, newPassword: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_employees')
        .update({ 
          password_hash: newPassword,  // In production, hash with bcrypt
          updated_at: new Date().toISOString()
        })
        .eq('email', email.toLowerCase());

      if (error) {
        console.error('Set password error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Set password error:', error);
      return false;
    }
  },

  async createEmployee(
    creatorId: string,
    email: string,
    password: string,
    name: string,
    role: 'admin' | 'manager' | 'employee',
    department?: string
  ): Promise<InternalEmployee | null> {
    try {
      const { data, error } = await supabase
        .from('internal_employees')
        .insert({
          email: email.toLowerCase(),
          password_hash: password, // In production, hash with bcrypt
          name,
          role,
          department,
          created_by: creatorId
        })
        .select()
        .single();

      if (error) {
        console.error('Create employee error:', error);
        return null;
      }

      await this.logActivity(creatorId, 'created', 'employee', data.id, `Created employee: ${name}`);
      return data as InternalEmployee;
    } catch (error) {
      console.error('Create employee error:', error);
      return null;
    }
  },

  async getEmployees(): Promise<InternalEmployee[]> {
    try {
      const { data, error } = await supabase
        .from('internal_employees')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as InternalEmployee[];
    } catch (error) {
      console.error('Get employees error:', error);
      return [];
    }
  },

  async updateEmployee(id: string, updates: Partial<InternalEmployee>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_employees')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update employee error:', error);
      return false;
    }
  },

  async deleteEmployee(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_employees')
        .update({ is_active: false })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete employee error:', error);
      return false;
    }
  },

  // =====================================================
  // TEAM MEMBERS
  // =====================================================
  
  async getTeamMembers(): Promise<TeamMember[]> {
    try {
      const { data, error } = await supabase
        .from('internal_team_members')
        .select('*')
        .order('department', { ascending: true });

      if (error) throw error;
      return (data || []) as TeamMember[];
    } catch (error) {
      console.error('Get team members error:', error);
      return [];
    }
  },

  async createTeamMember(member: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>): Promise<TeamMember | null> {
    try {
      const { data, error } = await supabase
        .from('internal_team_members')
        .insert(member)
        .select()
        .single();

      if (error) throw error;
      return data as TeamMember;
    } catch (error) {
      console.error('Create team member error:', error);
      return null;
    }
  },

  async updateTeamMember(id: string, updates: Partial<TeamMember>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_team_members')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update team member error:', error);
      return false;
    }
  },

  async deleteTeamMember(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_team_members')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete team member error:', error);
      return false;
    }
  },

  // =====================================================
  // TASKS
  // =====================================================
  
  async getTasks(): Promise<InternalTask[]> {
    try {
      const { data, error } = await supabase
        .from('internal_tasks')
        .select('*')
        .order('priority', { ascending: true })
        .order('due_date', { ascending: true });

      if (error) throw error;
      return (data || []) as InternalTask[];
    } catch (error) {
      console.error('Get tasks error:', error);
      return [];
    }
  },

  async createTask(task: Omit<InternalTask, 'id' | 'created_at' | 'updated_at'>): Promise<InternalTask | null> {
    try {
      // Sanitize task data - remove undefined values and ensure proper types
      const sanitizedTask: Record<string, any> = {
        title: task.title,
        priority: task.priority || 'medium',
        status: task.status || 'pending',
      };
      
      // Only add optional fields if they have values
      if (task.description) sanitizedTask.description = task.description;
      if (task.category) sanitizedTask.category = task.category;
      if (task.notes) sanitizedTask.notes = task.notes;
      if (task.due_date) sanitizedTask.due_date = task.due_date;
      if (task.start_date) sanitizedTask.start_date = task.start_date;
      if (task.assigned_to_name) sanitizedTask.assigned_to_name = task.assigned_to_name;
      if (task.tags && task.tags.length > 0) sanitizedTask.tags = task.tags;
      
      // Handle UUID fields carefully - only include if valid UUID format
      if (isValidUUID(task.assigned_to)) {
        sanitizedTask.assigned_to = task.assigned_to;
      }
      
      // Only include created_by if it's a valid UUID
      if (isValidUUID(task.created_by)) {
        sanitizedTask.created_by = task.created_by;
      }

      console.log('Creating task with sanitized data:', JSON.stringify(sanitizedTask, null, 2));

      // First attempt: try with array columns (if they exist in schema)
      let taskToInsert = { ...sanitizedTask };
      
      // Add array fields if they have values (will try first, fallback if columns don't exist)
      if (task.assigned_to_names_list && task.assigned_to_names_list.length > 0) {
        taskToInsert.assigned_to_names_list = task.assigned_to_names_list;
      }
      if (task.assigned_to_ids && Array.isArray(task.assigned_to_ids) && task.assigned_to_ids.length > 0) {
        const validIds = task.assigned_to_ids.filter(id => isValidUUID(id));
        if (validIds.length > 0) {
          taskToInsert.assigned_to_ids = validIds;
        }
      }

      let { data, error } = await supabase
        .from('internal_tasks')
        .insert(taskToInsert)
        .select()
        .single();

      // If error is about missing columns, retry without the array fields
      if (error && error.code === 'PGRST204' && error.message?.includes('assigned_to_ids')) {
        console.log('Array columns not found in schema, retrying without them...');
        
        // Retry without the array columns
        const { data: retryData, error: retryError } = await supabase
          .from('internal_tasks')
          .insert(sanitizedTask)
          .select()
          .single();

        if (retryError) {
          console.error('Supabase insert error (retry):', retryError.message, retryError.details, retryError.hint, retryError.code);
          throw retryError;
        }
        return retryData as InternalTask;
      }

      if (error) {
        console.error('Supabase insert error:', error.message, error.details, error.hint, error.code);
        throw error;
      }
      return data as InternalTask;
    } catch (error: any) {
      console.error('Create task error:', error?.message || error);
      return null;
    }
  },

  async updateTask(id: string, updates: Partial<InternalTask>): Promise<boolean> {
    try {
      // Sanitize update data - ensure UUID fields are valid
      const updateData: Record<string, any> = {
        updated_at: new Date().toISOString()
      };

      // Copy over non-UUID fields
      if (updates.title !== undefined) updateData.title = updates.title;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.category !== undefined) updateData.category = updates.category;
      if (updates.priority !== undefined) updateData.priority = updates.priority;
      if (updates.status !== undefined) updateData.status = updates.status;
      if (updates.due_date !== undefined) updateData.due_date = updates.due_date;
      if (updates.start_date !== undefined) updateData.start_date = updates.start_date;
      if (updates.notes !== undefined) updateData.notes = updates.notes;
      if (updates.tags !== undefined) updateData.tags = updates.tags;
      if (updates.assigned_to_name !== undefined) updateData.assigned_to_name = updates.assigned_to_name;

      // Validate UUID fields
      if (updates.assigned_to !== undefined) {
        updateData.assigned_to = isValidUUID(updates.assigned_to) ? updates.assigned_to : null;
      }
      if (updates.created_by !== undefined) {
        updateData.created_by = isValidUUID(updates.created_by) ? updates.created_by : null;
      }

      if (updates.status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      // Try update with array fields first
      let fullUpdateData = { ...updateData };
      if (updates.assigned_to_names_list !== undefined) {
        fullUpdateData.assigned_to_names_list = updates.assigned_to_names_list;
      }
      if (updates.assigned_to_ids !== undefined) {
        if (Array.isArray(updates.assigned_to_ids) && updates.assigned_to_ids.length > 0) {
          const validIds = updates.assigned_to_ids.filter(id => isValidUUID(id));
          fullUpdateData.assigned_to_ids = validIds.length > 0 ? validIds : null;
        } else {
          fullUpdateData.assigned_to_ids = null;
        }
      }

      let { error } = await supabase
        .from('internal_tasks')
        .update(fullUpdateData)
        .eq('id', id);

      // If error is about missing columns, retry without the array fields
      if (error && error.code === 'PGRST204' && error.message?.includes('assigned_to_ids')) {
        console.log('Array columns not found in schema, retrying update without them...');
        
        const { error: retryError } = await supabase
          .from('internal_tasks')
          .update(updateData)
          .eq('id', id);

        if (retryError) {
          console.error('Update task error (retry):', retryError.message, retryError.details, retryError.hint);
        }
        return !retryError;
      }

      if (error) {
        console.error('Update task error:', error.message, error.details, error.hint);
      }

      return !error;
    } catch (error: any) {
      console.error('Update task error:', error?.message || error);
      return false;
    }
  },

  async deleteTask(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_tasks')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete task error:', error);
      return false;
    }
  },

  // =====================================================
  // MILESTONES
  // =====================================================
  
  async getMilestones(): Promise<InternalMilestone[]> {
    try {
      const { data, error } = await supabase
        .from('internal_milestones')
        .select('*')
        .order('end_date', { ascending: true });

      if (error) throw error;
      return (data || []) as InternalMilestone[];
    } catch (error) {
      console.error('Get milestones error:', error);
      return [];
    }
  },

  async createMilestone(milestone: Omit<InternalMilestone, 'id' | 'created_at' | 'updated_at'>): Promise<InternalMilestone | null> {
    try {
      const { data, error } = await supabase
        .from('internal_milestones')
        .insert(milestone)
        .select()
        .single();

      if (error) throw error;
      return data as InternalMilestone;
    } catch (error) {
      console.error('Create milestone error:', error);
      return null;
    }
  },

  async updateMilestone(id: string, updates: Partial<InternalMilestone>): Promise<boolean> {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString()
      };

      if (updates.status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('internal_milestones')
        .update(updateData)
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update milestone error:', error);
      return false;
    }
  },

  async deleteMilestone(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_milestones')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete milestone error:', error);
      return false;
    }
  },

  // =====================================================
  // CONTACTS
  // =====================================================
  
  async getContacts(): Promise<InternalContact[]> {
    try {
      const { data, error } = await supabase
        .from('internal_contacts')
        .select('*')
        .order('priority', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as InternalContact[];
    } catch (error) {
      console.error('Get contacts error:', error);
      return [];
    }
  },

  async createContact(contact: Omit<InternalContact, 'id' | 'created_at' | 'updated_at'>): Promise<InternalContact | null> {
    try {
      const { data, error } = await supabase
        .from('internal_contacts')
        .insert(contact)
        .select()
        .single();

      if (error) throw error;
      return data as InternalContact;
    } catch (error) {
      console.error('Create contact error:', error);
      return null;
    }
  },

  async updateContact(id: string, updates: Partial<InternalContact>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_contacts')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update contact error:', error);
      return false;
    }
  },

  async deleteContact(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_contacts')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete contact error:', error);
      return false;
    }
  },

  async enrichContactWithAI(contact: InternalContact): Promise<Partial<InternalContact> | null> {
    try {
      // Call our backend API that uses Gemini
      const response = await fetch('http://localhost:8000/api/internal/enrich-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contact.name,
          linkedin_url: contact.linkedin_url,
          company: contact.company,
          title: contact.title
        })
      });

      if (!response.ok) throw new Error('Enrichment failed');
      
      const enrichmentData = await response.json();
      
      // Update the contact with enrichment data
      const updates: Partial<InternalContact> = {
        bio: enrichmentData.bio,
        job_role: enrichmentData.current_role,
        expertise: enrichmentData.expertise,
        achievements: enrichmentData.achievements,
        why_important: enrichmentData.why_important,
        how_can_help: enrichmentData.how_can_help,
        last_enriched_at: new Date().toISOString(),
        enrichment_source: 'gemini_ai'
      };

      await this.updateContact(contact.id, updates);
      return updates;
    } catch (error) {
      console.error('Enrich contact error:', error);
      return null;
    }
  },

  // =====================================================
  // FUNDING TARGETS
  // =====================================================
  
  async getFundingTargets(): Promise<FundingTarget[]> {
    try {
      const { data, error } = await supabase
        .from('internal_funding_targets')
        .select('*')
        .order('priority', { ascending: true })
        .order('category', { ascending: true });

      if (error) throw error;
      return (data || []) as FundingTarget[];
    } catch (error) {
      console.error('Get funding targets error:', error);
      return [];
    }
  },

  async createFundingTarget(target: Omit<FundingTarget, 'id' | 'created_at' | 'updated_at'>): Promise<FundingTarget | null> {
    try {
      const { data, error } = await supabase
        .from('internal_funding_targets')
        .insert(target)
        .select()
        .single();

      if (error) throw error;
      return data as FundingTarget;
    } catch (error) {
      console.error('Create funding target error:', error);
      return null;
    }
  },

  async updateFundingTarget(id: string, updates: Partial<FundingTarget>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_funding_targets')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update funding target error:', error);
      return false;
    }
  },

  async deleteFundingTarget(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_funding_targets')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete funding target error:', error);
      return false;
    }
  },

  // =====================================================
  // REFERENCE COMPANIES
  // =====================================================
  
  async getReferenceCompanies(): Promise<ReferenceCompany[]> {
    try {
      const { data, error } = await supabase
        .from('internal_reference_companies')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      return (data || []) as ReferenceCompany[];
    } catch (error) {
      console.error('Get reference companies error:', error);
      return [];
    }
  },

  async createReferenceCompany(company: Omit<ReferenceCompany, 'id' | 'created_at' | 'updated_at'>): Promise<ReferenceCompany | null> {
    try {
      const { data, error } = await supabase
        .from('internal_reference_companies')
        .insert(company)
        .select()
        .single();

      if (error) throw error;
      return data as ReferenceCompany;
    } catch (error) {
      console.error('Create reference company error:', error);
      return null;
    }
  },

  async updateReferenceCompany(id: string, updates: Partial<ReferenceCompany>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_reference_companies')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update reference company error:', error);
      return false;
    }
  },

  async deleteReferenceCompany(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_reference_companies')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete reference company error:', error);
      return false;
    }
  },

  // =====================================================
  // NOTES
  // =====================================================
  
  async getNotes(): Promise<InternalNote[]> {
    try {
      const { data, error } = await supabase
        .from('internal_notes')
        .select('*')
        .order('priority', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as InternalNote[];
    } catch (error) {
      console.error('Get notes error:', error);
      return [];
    }
  },

  async createNote(note: Omit<InternalNote, 'id' | 'created_at' | 'updated_at'>): Promise<InternalNote | null> {
    try {
      const { data, error } = await supabase
        .from('internal_notes')
        .insert(note)
        .select()
        .single();

      if (error) throw error;
      return data as InternalNote;
    } catch (error) {
      console.error('Create note error:', error);
      return null;
    }
  },

  async updateNote(id: string, updates: Partial<InternalNote>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_notes')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update note error:', error);
      return false;
    }
  },

  async deleteNote(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_notes')
        .delete()
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete note error:', error);
      return false;
    }
  },

  // =====================================================
  // MESSAGE TEMPLATES
  // =====================================================
  
  async getMessageTemplates(): Promise<MessageTemplate[]> {
    try {
      const { data, error } = await supabase
        .from('internal_message_templates')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) throw error;
      return (data || []) as MessageTemplate[];
    } catch (error) {
      console.error('Get message templates error:', error);
      return [];
    }
  },

  async createMessageTemplate(template: Omit<MessageTemplate, 'id' | 'created_at' | 'updated_at'>): Promise<MessageTemplate | null> {
    try {
      const { data, error } = await supabase
        .from('internal_message_templates')
        .insert(template)
        .select()
        .single();

      if (error) throw error;
      return data as MessageTemplate;
    } catch (error) {
      console.error('Create message template error:', error);
      return null;
    }
  },

  async updateMessageTemplate(id: string, updates: Partial<MessageTemplate>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_message_templates')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Update message template error:', error);
      return false;
    }
  },

  async deleteMessageTemplate(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('internal_message_templates')
        .update({ is_active: false })
        .eq('id', id);

      return !error;
    } catch (error) {
      console.error('Delete message template error:', error);
      return false;
    }
  },

  // =====================================================
  // ACTIVITY LOG
  // =====================================================
  
  async logActivity(
    employeeId: string,
    actionType: string,
    entityType?: string,
    entityId?: string,
    description?: string,
    metadata?: any
  ): Promise<void> {
    try {
      await supabase
        .from('internal_activity_log')
        .insert({
          employee_id: employeeId,
          action_type: actionType,
          entity_type: entityType,
          entity_id: entityId,
          description,
          metadata
        });
    } catch (error) {
      console.error('Log activity error:', error);
    }
  },

  async getActivityLog(limit: number = 50): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('internal_activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get activity log error:', error);
      return [];
    }
  },

  // =====================================================
  // DASHBOARD STATS
  // =====================================================
  
  async getDashboardStats(): Promise<{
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
  }> {
    try {
      const [tasks, contacts, milestones, team, funding, notes] = await Promise.all([
        this.getTasks(),
        this.getContacts(),
        this.getMilestones(),
        this.getTeamMembers(),
        this.getFundingTargets(),
        this.getNotes()
      ]);

      return {
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        pendingTasks: tasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length,
        criticalTasks: tasks.filter(t => t.priority === 'critical' && t.status !== 'completed').length,
        totalContacts: contacts.length,
        activeContacts: contacts.filter(c => c.status !== 'passed').length,
        upcomingMilestones: milestones.filter(m => m.status === 'upcoming' || m.status === 'in_progress').length,
        teamSize: team.filter(t => t.status === 'active').length,
        fundingTargets: funding.length,
        openNotes: notes.filter(n => n.status === 'open' || n.status === 'in_progress').length
      };
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      return {
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        criticalTasks: 0,
        totalContacts: 0,
        activeContacts: 0,
        upcomingMilestones: 0,
        teamSize: 0,
        fundingTargets: 0,
        openNotes: 0
      };
    }
  }
};


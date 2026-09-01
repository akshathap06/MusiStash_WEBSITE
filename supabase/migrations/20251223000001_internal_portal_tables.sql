-- Migration: Internal Portal Tables
-- Creates all tables required for the MusiStash Internal Portal

-- =====================================================
-- 1. Internal Employees (Authentication & Users)
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('ceo', 'admin', 'manager', 'employee')),
    department TEXT,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by UUID,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_employees_email ON internal_employees(email);
CREATE INDEX IF NOT EXISTS idx_internal_employees_is_active ON internal_employees(is_active);

-- =====================================================
-- 2. Internal Team Members
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES internal_employees(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL,
    department TEXT,
    responsibilities TEXT[],
    linkedin_url TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'needed', 'inactive')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_team_members_status ON internal_team_members(status);
CREATE INDEX IF NOT EXISTS idx_internal_team_members_department ON internal_team_members(department);

-- =====================================================
-- 3. Internal Tasks
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked', 'cancelled')),
    assigned_to UUID,
    assigned_to_name TEXT,
    assigned_to_ids UUID[],
    assigned_to_names_list TEXT[],
    due_date DATE,
    start_date DATE,
    completed_at TIMESTAMP WITH TIME ZONE,
    tags TEXT[],
    notes TEXT,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_tasks_status ON internal_tasks(status);
CREATE INDEX IF NOT EXISTS idx_internal_tasks_priority ON internal_tasks(priority);
CREATE INDEX IF NOT EXISTS idx_internal_tasks_due_date ON internal_tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_internal_tasks_assigned_to ON internal_tasks(assigned_to);

-- =====================================================
-- 4. Internal Milestones
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    milestone_type TEXT NOT NULL DEFAULT 'deadline' CHECK (milestone_type IN ('deadline', 'phase', 'launch', 'review')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'in_progress', 'completed', 'missed')),
    start_date DATE,
    end_date DATE,
    completed_at TIMESTAMP WITH TIME ZONE,
    related_tasks UUID[],
    notes TEXT,
    assigned_to UUID[],
    assigned_to_names TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_milestones_status ON internal_milestones(status);
CREATE INDEX IF NOT EXISTS idx_internal_milestones_end_date ON internal_milestones(end_date);

-- =====================================================
-- 5. Internal Contacts
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    company TEXT,
    title TEXT,
    contact_type TEXT NOT NULL DEFAULT 'other' CHECK (contact_type IN ('advisor', 'investor', 'partner', 'lead', 'other')),
    linkedin_url TEXT,
    website_url TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_conversation', 'committed', 'passed')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    notes TEXT,
    last_contacted_at TIMESTAMP WITH TIME ZONE,
    next_followup_date DATE,
    tags TEXT[],
    -- AI Enrichment fields
    bio TEXT,
    job_role TEXT,
    expertise TEXT[],
    achievements TEXT[],
    why_important TEXT,
    how_can_help TEXT,
    mutual_connections TEXT,
    last_enriched_at TIMESTAMP WITH TIME ZONE,
    enrichment_source TEXT,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_contacts_contact_type ON internal_contacts(contact_type);
CREATE INDEX IF NOT EXISTS idx_internal_contacts_status ON internal_contacts(status);
CREATE INDEX IF NOT EXISTS idx_internal_contacts_priority ON internal_contacts(priority);

-- =====================================================
-- 6. Internal Funding Targets
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_funding_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    organization_type TEXT,
    category TEXT,
    website_url TEXT,
    contact_person TEXT,
    contact_email TEXT,
    status TEXT NOT NULL DEFAULT 'identified' CHECK (status IN ('identified', 'researching', 'applied', 'in_review', 'accepted', 'rejected')),
    application_deadline DATE,
    funding_range TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    notes TEXT,
    requirements TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_funding_targets_status ON internal_funding_targets(status);
CREATE INDEX IF NOT EXISTS idx_internal_funding_targets_priority ON internal_funding_targets(priority);

-- =====================================================
-- 7. Internal Reference Companies
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_reference_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    website_url TEXT,
    category TEXT,
    why_relevant TEXT,
    key_learnings TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_reference_companies_category ON internal_reference_companies(category);

-- =====================================================
-- 8. Internal Notes
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT,
    category TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'archived')),
    assigned_to UUID,
    due_date DATE,
    tags TEXT[],
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_notes_status ON internal_notes(status);
CREATE INDEX IF NOT EXISTS idx_internal_notes_priority ON internal_notes(priority);

-- =====================================================
-- 9. Internal Message Templates
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_message_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    template_type TEXT NOT NULL DEFAULT 'outreach' CHECK (template_type IN ('outreach', 'followup', 'intro', 'thank_you')),
    subject TEXT,
    body TEXT NOT NULL,
    variables TEXT[],
    is_active BOOLEAN DEFAULT true,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_message_templates_type ON internal_message_templates(template_type);
CREATE INDEX IF NOT EXISTS idx_internal_message_templates_is_active ON internal_message_templates(is_active);

-- =====================================================
-- 10. Internal Activity Log
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID,
    action_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internal_activity_log_employee ON internal_activity_log(employee_id);
CREATE INDEX IF NOT EXISTS idx_internal_activity_log_action ON internal_activity_log(action_type);
CREATE INDEX IF NOT EXISTS idx_internal_activity_log_created ON internal_activity_log(created_at DESC);

-- =====================================================
-- 11. Enable Row Level Security on all tables
-- =====================================================
ALTER TABLE internal_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_funding_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_reference_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_activity_log ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 12. Create RLS Policies (Allow all access for internal portal)
-- =====================================================

-- Internal Employees Policies
CREATE POLICY "Allow public access to internal_employees" ON internal_employees FOR ALL USING (true) WITH CHECK (true);

-- Internal Team Members Policies
CREATE POLICY "Allow public access to internal_team_members" ON internal_team_members FOR ALL USING (true) WITH CHECK (true);

-- Internal Tasks Policies
CREATE POLICY "Allow public access to internal_tasks" ON internal_tasks FOR ALL USING (true) WITH CHECK (true);

-- Internal Milestones Policies
CREATE POLICY "Allow public access to internal_milestones" ON internal_milestones FOR ALL USING (true) WITH CHECK (true);

-- Internal Contacts Policies
CREATE POLICY "Allow public access to internal_contacts" ON internal_contacts FOR ALL USING (true) WITH CHECK (true);

-- Internal Funding Targets Policies
CREATE POLICY "Allow public access to internal_funding_targets" ON internal_funding_targets FOR ALL USING (true) WITH CHECK (true);

-- Internal Reference Companies Policies
CREATE POLICY "Allow public access to internal_reference_companies" ON internal_reference_companies FOR ALL USING (true) WITH CHECK (true);

-- Internal Notes Policies
CREATE POLICY "Allow public access to internal_notes" ON internal_notes FOR ALL USING (true) WITH CHECK (true);

-- Internal Message Templates Policies
CREATE POLICY "Allow public access to internal_message_templates" ON internal_message_templates FOR ALL USING (true) WITH CHECK (true);

-- Internal Activity Log Policies
CREATE POLICY "Allow public access to internal_activity_log" ON internal_activity_log FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- 13. Create updated_at triggers for all tables
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOR tbl IN 
        SELECT unnest(ARRAY[
            'internal_employees',
            'internal_team_members',
            'internal_tasks',
            'internal_milestones',
            'internal_contacts',
            'internal_funding_targets',
            'internal_reference_companies',
            'internal_notes',
            'internal_message_templates'
        ])
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trigger_update_%s_updated_at ON %s', tbl, tbl);
        EXECUTE format('CREATE TRIGGER trigger_update_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', tbl, tbl);
    END LOOP;
END $$;

-- =====================================================
-- 14. Insert default CEO user (for initial setup)
-- =====================================================
INSERT INTO internal_employees (email, password_hash, name, role, is_active)
VALUES ('akshat@musistash.com', 'admin123', 'Akshat', 'ceo', true)
ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- 15. Add comments for documentation
-- =====================================================
COMMENT ON TABLE internal_employees IS 'Internal portal user accounts and authentication';
COMMENT ON TABLE internal_team_members IS 'Team member profiles for task assignments';
COMMENT ON TABLE internal_tasks IS 'Task management for internal operations';
COMMENT ON TABLE internal_milestones IS 'Project milestones and deadlines';
COMMENT ON TABLE internal_contacts IS 'CRM for advisors, investors, and partners';
COMMENT ON TABLE internal_funding_targets IS 'Grant and funding opportunity tracking';
COMMENT ON TABLE internal_reference_companies IS 'Competitor and reference company research';
COMMENT ON TABLE internal_notes IS 'Internal notes and documentation';
COMMENT ON TABLE internal_message_templates IS 'Email and message templates for outreach';
COMMENT ON TABLE internal_activity_log IS 'Audit log of all internal portal activities';


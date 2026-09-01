-- Migration: Internal Documents Storage Setup
-- Creates the internal_documents table and internal-documents storage bucket
-- for storing company documents in the internal portal

-- =====================================================
-- 1. Create internal_documents table
-- =====================================================
CREATE TABLE IF NOT EXISTS internal_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'general',
    file_url TEXT,
    file_name TEXT,
    file_type TEXT,
    file_size BIGINT,
    external_link TEXT,
    uploaded_by UUID,
    uploaded_by_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint only if internal_employees table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'internal_employees') THEN
        ALTER TABLE internal_documents 
        ADD CONSTRAINT fk_internal_documents_uploaded_by 
        FOREIGN KEY (uploaded_by) REFERENCES internal_employees(id) ON DELETE SET NULL;
    END IF;
EXCEPTION WHEN duplicate_object THEN
    NULL; -- Constraint already exists
END $$;

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_internal_documents_category ON internal_documents(category);
CREATE INDEX IF NOT EXISTS idx_internal_documents_created_at ON internal_documents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_internal_documents_uploaded_by ON internal_documents(uploaded_by);

-- =====================================================
-- 2. Enable Row Level Security
-- =====================================================
ALTER TABLE internal_documents ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - Allow all authenticated access for internal employees
CREATE POLICY "Allow public read access to internal documents" 
ON internal_documents FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert access to internal documents" 
ON internal_documents FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to internal documents" 
ON internal_documents FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to internal documents" 
ON internal_documents FOR DELETE 
USING (true);

-- =====================================================
-- 3. Create updated_at trigger
-- =====================================================
CREATE OR REPLACE FUNCTION update_internal_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_internal_documents_updated_at ON internal_documents;
CREATE TRIGGER trigger_update_internal_documents_updated_at
    BEFORE UPDATE ON internal_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_internal_documents_updated_at();

-- =====================================================
-- 4. Create storage bucket for internal documents
-- =====================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'internal-documents',
    'internal-documents',
    true,
    52428800, -- 50MB limit
    ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'text/plain',
        'text/csv',
        'application/zip'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- =====================================================
-- 5. Create storage policies for internal-documents bucket
-- =====================================================
-- Allow public read access to files
DROP POLICY IF EXISTS "Public read access for internal-documents" ON storage.objects;
CREATE POLICY "Public read access for internal-documents"
ON storage.objects FOR SELECT
USING (bucket_id = 'internal-documents');

-- Allow public upload access
DROP POLICY IF EXISTS "Public upload access for internal-documents" ON storage.objects;
CREATE POLICY "Public upload access for internal-documents"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'internal-documents');

-- Allow public update access
DROP POLICY IF EXISTS "Public update access for internal-documents" ON storage.objects;
CREATE POLICY "Public update access for internal-documents"
ON storage.objects FOR UPDATE
USING (bucket_id = 'internal-documents');

-- Allow public delete access
DROP POLICY IF EXISTS "Public delete access for internal-documents" ON storage.objects;
CREATE POLICY "Public delete access for internal-documents"
ON storage.objects FOR DELETE
USING (bucket_id = 'internal-documents');

-- =====================================================
-- 6. Add comment for documentation
-- =====================================================
COMMENT ON TABLE internal_documents IS 'Stores metadata for internal company documents uploaded to the internal portal';


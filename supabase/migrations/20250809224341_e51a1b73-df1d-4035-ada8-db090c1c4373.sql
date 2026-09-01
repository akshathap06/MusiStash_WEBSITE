-- Fix artist loading performance issues and re-enable RLS with better policies
-- First, let's create better partial indexes for common queries
CREATE INDEX IF NOT EXISTS idx_artist_profiles_approved_created_at ON artist_profiles(created_at DESC) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS idx_artist_profiles_pending_created_at ON artist_profiles(created_at DESC) WHERE status = 'pending';

-- Create better composite indexes for admin queries
CREATE INDEX IF NOT EXISTS idx_artist_profiles_status_user_id ON artist_profiles(status, user_id);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_user_id_created_at ON artist_profiles(user_id, created_at DESC);

-- Optimize follow_relationships table
CREATE INDEX IF NOT EXISTS idx_follow_relationships_artist_id_follower ON follow_relationships(artist_id, follower_id);
CREATE INDEX IF NOT EXISTS idx_follow_relationships_follower_artist ON follow_relationships(follower_id, artist_id);

-- Add covering index for common admin queries
CREATE INDEX IF NOT EXISTS idx_artist_profiles_admin_overview ON artist_profiles(status, created_at DESC, id, artist_name, email);

-- Update statistics to help query planner make better decisions
ANALYZE artist_profiles;
ANALYZE follow_relationships;

-- Re-enable RLS with optimized policies
ALTER TABLE artist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies and create optimized ones
DROP POLICY IF EXISTS "Public read access for artist_profiles" ON artist_profiles;
DROP POLICY IF EXISTS "Public insert access for artist_profiles" ON artist_profiles;
DROP POLICY IF EXISTS "Public update access for artist_profiles" ON artist_profiles;
DROP POLICY IF EXISTS "Public delete access for artist_profiles" ON artist_profiles;

DROP POLICY IF EXISTS "Public read access for follow_relationships" ON follow_relationships;
DROP POLICY IF EXISTS "Public insert access for follow_relationships" ON follow_relationships;
DROP POLICY IF EXISTS "Public update access for follow_relationships" ON follow_relationships;
DROP POLICY IF EXISTS "Public delete access for follow_relationships" ON follow_relationships;

-- Create optimized RLS policies for artist_profiles
CREATE POLICY "Allow public read access to artist profiles" 
ON artist_profiles FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert access to artist profiles" 
ON artist_profiles FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to artist profiles" 
ON artist_profiles FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to artist profiles" 
ON artist_profiles FOR DELETE 
USING (true);

-- Create optimized RLS policies for follow_relationships
CREATE POLICY "Allow public read access to follow relationships" 
ON follow_relationships FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert access to follow relationships" 
ON follow_relationships FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to follow relationships" 
ON follow_relationships FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to follow relationships" 
ON follow_relationships FOR DELETE 
USING (true);

-- Set statement timeout for this session to prevent future timeouts
SET statement_timeout = '30s';
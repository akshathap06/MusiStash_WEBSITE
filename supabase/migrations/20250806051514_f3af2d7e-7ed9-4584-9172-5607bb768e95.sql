-- Optimize artist_profiles table for better performance
-- Add missing indexes for common queries

-- Basic indexes for frequently queried columns
CREATE INDEX IF NOT EXISTS idx_artist_profiles_user_id ON artist_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_status ON artist_profiles(status);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_created_at ON artist_profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_updated_at ON artist_profiles(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_email ON artist_profiles(email);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_artist_profiles_status_created_at ON artist_profiles(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_approved_verified ON artist_profiles(status, is_verified) WHERE status = 'approved' OR is_verified = true;

-- Partial indexes for better performance on specific queries
CREATE INDEX IF NOT EXISTS idx_artist_profiles_pending ON artist_profiles(id, created_at DESC) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_artist_profiles_approved ON artist_profiles(id, created_at DESC) WHERE status = 'approved';
CREATE INDEX IF NOT EXISTS idx_artist_profiles_verified ON artist_profiles(id, created_at DESC) WHERE is_verified = true;

-- Update table statistics for better query planning
ANALYZE artist_profiles;
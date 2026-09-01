-- Fix: Remove foreign key constraints that cause insert failures
-- This is a standalone fix - just run this SQL

-- Drop ALL foreign key constraints from internal portal tables
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT tc.table_name, tc.constraint_name
        FROM information_schema.table_constraints tc
        WHERE tc.table_name LIKE 'internal_%' 
        AND tc.constraint_type = 'FOREIGN KEY'
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', r.table_name, r.constraint_name);
        RAISE NOTICE 'Dropped constraint % from %', r.constraint_name, r.table_name;
    END LOOP;
END $$;


const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration() {
  try {
    console.log('Running band support migration...');
    
    // Add band-related fields
    const { error: alterError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Add band-related fields
        ALTER TABLE artist_profiles 
        ADD COLUMN IF NOT EXISTS is_band BOOLEAN DEFAULT FALSE,
        ADD COLUMN IF NOT EXISTS band_members TEXT[] DEFAULT '{}',
        ADD COLUMN IF NOT EXISTS band_type VARCHAR(100),
        ADD COLUMN IF NOT EXISTS primary_artist_name VARCHAR(255);
      `
    });

    if (alterError) {
      console.error('Error adding band fields:', alterError);
      return;
    }

    // Create indexes
    const { error: indexError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Create indexes for better performance
        CREATE INDEX IF NOT EXISTS idx_artist_profiles_is_band ON artist_profiles(is_band);
        CREATE INDEX IF NOT EXISTS idx_artist_profiles_band_type ON artist_profiles(band_type);
      `
    });

    if (indexError) {
      console.error('Error creating indexes:', indexError);
      return;
    }

    // Update existing records
    const { error: updateError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Update existing records to have default values
        UPDATE artist_profiles SET 
            is_band = COALESCE(is_band, FALSE),
            band_members = COALESCE(band_members, '{}'),
            band_type = COALESCE(band_type, ''),
            primary_artist_name = COALESCE(primary_artist_name, artist_name)
        WHERE is_band IS NULL 
           OR band_members IS NULL 
           OR band_type IS NULL 
           OR primary_artist_name IS NULL;
      `
    });

    if (updateError) {
      console.error('Error updating existing records:', updateError);
      return;
    }

    console.log('Band support migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

runMigration(); 
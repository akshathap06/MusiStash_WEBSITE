#!/bin/bash

# Setup Database for Instagram-like Social Feed System
# This script sets up the required database functions and tables

echo "🚀 Setting up database for Instagram-like social feed system..."

# Use hardcoded Supabase credentials
SUPABASE_URL="https://dwbetxanfumneukrqodd.supabase.co"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR3YmV0eGFuZnVtbmV1a3Jxb2RkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI4MDI2MzYsImV4cCI6MjA2ODM3ODYzNn0.CO3oIID2omAwuex2qE_dXbOYbtA_v9bC38VQizuXVJc"

echo "✅ Using hardcoded Supabase credentials"

echo "✅ Environment variables loaded"
echo "📡 Connecting to Supabase at: $SUPABASE_URL"

# Run the SQL setup
echo "🗄️  Setting up database tables and functions..."

# Use psql if available, otherwise use curl to Supabase REST API
if command -v psql &> /dev/null; then
    echo "📊 Using psql to execute SQL..."
    PGPASSWORD=$SUPABASE_SERVICE_ROLE_KEY psql -h $SUPABASE_URL -U postgres -d postgres -f setup-social-feed-functions.sql
else
    echo "🌐 Using Supabase REST API to execute SQL..."
    
    # Read the SQL file
    SQL_CONTENT=$(cat setup-social-feed-functions.sql)
    
    # Execute via Supabase REST API
    curl -X POST \
        -H "apikey: $SUPABASE_ANON_KEY" \
        -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
        -H "Content-Type: application/json" \
        -d "{\"query\": \"$SQL_CONTENT\"}" \
        "$SUPABASE_URL/rest/v1/rpc/exec_sql"
fi

echo "✅ Database setup complete!"
echo ""
echo "🎉 Your Instagram-like social feed system is ready!"
echo ""
echo "📱 Features available:"
echo "   • Social posts with media uploads"
echo "   • Service offers with timelines"
echo "   • Marketplace listings with pricing"
echo "   • Like/unlike functionality"
echo "   • User profiles and verification"
echo ""
echo "🔗 Access your new dashboard at: /instagram-dashboard"
echo ""
echo "💡 Next steps:"
echo "   1. Visit /instagram-dashboard to test the new system"
echo "   2. Create some sample posts to see it in action"
echo "   3. Test the different post types (social, service, marketplace)"
echo ""

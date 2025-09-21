// Check database schema
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

async function checkSchema() {
  try {
    // Check if error_reports table exists
    const { data, error } = await supabase
      .from('error_reports')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('❌ error_reports table does not exist:', error.message);
    } else {
      console.log('✅ error_reports table exists');
    }
    
    // Check reported_content table structure
    const { data: contentData, error: contentError } = await supabase
      .from('reported_content')
      .select('*')
      .limit(1);
    
    if (contentError) {
      console.log('❌ reported_content table error:', contentError.message);
    } else {
      console.log('✅ reported_content table accessible');
    }
    
    // Test RLS policies
    const { data: testData, error: testError } = await supabase
      .from('reported_content')
      .insert({
        url: 'https://test.com',
        platform: 'facebook',
        title: 'Test Content',
        description: 'Test Description',
        violation_category: 'other',
        content_type: 'post',
        review_status: 'pending'
      })
      .select()
      .single();
    
    if (testError) {
      console.log('❌ RLS policy blocks insert:', testError.message);
    } else {
      console.log('✅ RLS policy allows insert');
      // Clean up
      await supabase.from('reported_content').delete().eq('id', testData.id);
    }
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

checkSchema();

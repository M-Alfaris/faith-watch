// Fix RLS policies directly
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

async function fixRLSPolicies() {
  try {
    // First, let's check what policies exist
    const { data: policies, error: policyError } = await supabase
      .rpc('get_table_policies', { table_name: 'reported_content' });
    
    console.log('Current policies:', policies);
    
    // Try to insert a test record to see the exact error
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
      console.log('Insert error:', testError.message);
      console.log('Error details:', testError.details);
      console.log('Error hint:', testError.hint);
    } else {
      console.log('✅ Insert successful:', testData);
      // Clean up
      await supabase.from('reported_content').delete().eq('id', testData.id);
    }
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

fixRLSPolicies();

-- Fix RLS policies for activity_logs table
-- This migration ensures anonymous users can log report clicks

-- Drop existing policies
DROP POLICY IF EXISTS "Allow public to insert report clicks" ON public.activity_logs;
DROP POLICY IF EXISTS "Allow public to read report clicks" ON public.activity_logs;

-- Enable RLS on activity_logs table
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anonymous users to insert report clicks
CREATE POLICY "Allow anonymous report click logging" ON public.activity_logs
  FOR INSERT 
  TO anon
  WITH CHECK (action = 'report_click');

-- Create policy to allow authenticated users to insert report clicks
CREATE POLICY "Allow authenticated report click logging" ON public.activity_logs
  FOR INSERT 
  TO authenticated
  WITH CHECK (action = 'report_click');

-- Create policy to allow reading report clicks (for admin purposes)
CREATE POLICY "Allow reading report clicks" ON public.activity_logs
  FOR SELECT 
  TO authenticated, anon
  USING (action = 'report_click');

-- Grant necessary permissions
GRANT INSERT ON public.activity_logs TO anon;
GRANT INSERT ON public.activity_logs TO authenticated;
GRANT SELECT ON public.activity_logs TO anon;
GRANT SELECT ON public.activity_logs TO authenticated;

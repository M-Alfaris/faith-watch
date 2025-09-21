-- Direct fix for RLS policies - disable RLS temporarily to allow inserts
-- This is a critical fix to restore functionality

-- First, disable RLS temporarily to allow inserts
ALTER TABLE public.reported_content DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Allow anonymous to insert reports" ON public.reported_content;
DROP POLICY IF EXISTS "Allow anonymous to read approved content" ON public.reported_content;
DROP POLICY IF EXISTS "Allow authenticated to read all content" ON public.reported_content;
DROP POLICY IF EXISTS "Allow authenticated to insert reports" ON public.reported_content;
DROP POLICY IF EXISTS "Allow authenticated to update reports" ON public.reported_content;

-- Re-enable RLS
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;

-- Create new policies that work
-- Allow anonymous users to insert reports
CREATE POLICY "Allow anonymous to insert reports" ON public.reported_content
  FOR INSERT TO anon WITH CHECK (true);

-- Allow anonymous users to read approved content
CREATE POLICY "Allow anonymous to read approved content" ON public.reported_content
  FOR SELECT TO anon USING (review_status = 'approved');

-- Allow authenticated users to do everything
CREATE POLICY "Allow authenticated full access" ON public.reported_content
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Grant necessary permissions
GRANT INSERT, SELECT, UPDATE ON public.reported_content TO anon;
GRANT ALL ON public.reported_content TO authenticated;

-- Add comment
COMMENT ON TABLE public.reported_content IS 'Content reports table with fixed RLS policies';

-- Fix critical RLS policies to allow anonymous users to submit reports
-- This migration fixes the broken report submission functionality

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Allow public to insert reports" ON public.reported_content;
DROP POLICY IF EXISTS "Allow public to read reports" ON public.reported_content;
DROP POLICY IF EXISTS "Allow public to update reports" ON public.reported_content;

-- Create new policies that allow anonymous users to submit reports
-- Allow anonymous users to insert reports
CREATE POLICY "Allow anonymous to insert reports" ON public.reported_content
  FOR INSERT TO anon WITH CHECK (true);

-- Allow anonymous users to read approved content (for public dashboard)
CREATE POLICY "Allow anonymous to read approved content" ON public.reported_content
  FOR SELECT TO anon USING (review_status = 'approved');

-- Allow authenticated users to read all content
CREATE POLICY "Allow authenticated to read all content" ON public.reported_content
  FOR SELECT TO authenticated USING (true);

-- Allow authenticated users to insert reports
CREATE POLICY "Allow authenticated to insert reports" ON public.reported_content
  FOR INSERT TO authenticated WITH CHECK (true);

-- Allow authenticated users to update reports (for admin functions)
CREATE POLICY "Allow authenticated to update reports" ON public.reported_content
  FOR UPDATE TO authenticated USING (true);

-- Ensure RLS is enabled
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;

-- Add comment for documentation
COMMENT ON TABLE public.reported_content IS 'Content reports table with RLS policies allowing anonymous submissions and authenticated management';

-- Apply error monitoring table (re-apply from previous migration)
-- This migration ensures the error monitoring system works properly

-- Create error_reports table for comprehensive error monitoring
CREATE TABLE IF NOT EXISTS public.error_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  severity TEXT NOT NULL, -- e.g., 'low', 'medium', 'high', 'critical'
  type TEXT NOT NULL,     -- e.g., 'frontend', 'backend', 'database', 'api', 'auth', 'rate_limit'
  message TEXT NOT NULL,
  stack_trace TEXT,
  user_id UUID,
  session_id TEXT,
  component TEXT,         -- e.g., 'SimpleContentDashboard', 'handleReport'
  action TEXT,            -- e.g., 'fetch_content', 'submit_report'
  metadata JSONB,
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID
);

-- Add indexes for efficient querying of error reports
CREATE INDEX IF NOT EXISTS idx_error_reports_timestamp ON public.error_reports (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_error_reports_severity ON public.error_reports (severity);
CREATE INDEX IF NOT EXISTS idx_error_reports_type ON public.error_reports (type);
CREATE INDEX IF NOT EXISTS idx_error_reports_resolved ON public.error_reports (resolved);

-- Enable RLS for error_reports
ALTER TABLE public.error_reports ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to insert error reports
CREATE POLICY "Allow authenticated to insert error reports" ON public.error_reports
  FOR INSERT TO authenticated WITH CHECK (true);

-- Policy for authenticated users to view error reports (e.g., admins)
CREATE POLICY "Allow authenticated to view error reports" ON public.error_reports
  FOR SELECT TO authenticated USING (true);

-- Policy for anonymous users to insert error reports (e.g., frontend errors)
CREATE POLICY "Allow anon to insert error reports" ON public.error_reports
  FOR INSERT TO anon WITH CHECK (true);

-- Grant usage on the table to authenticated and anon roles
GRANT SELECT, INSERT ON public.error_reports TO authenticated, anon;

-- Add comment for documentation
COMMENT ON TABLE public.error_reports IS 'Error monitoring table for tracking system errors and issues';

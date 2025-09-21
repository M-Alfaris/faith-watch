-- Add performance indexes for Faith Watch application
-- This migration adds indexes to improve query performance for high-volume submissions

-- Index on reported_content table for common queries
CREATE INDEX IF NOT EXISTS idx_reported_content_created_at 
ON public.reported_content (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reported_content_platform 
ON public.reported_content (platform);

CREATE INDEX IF NOT EXISTS idx_reported_content_review_status 
ON public.reported_content (review_status);

CREATE INDEX IF NOT EXISTS idx_reported_content_content_status 
ON public.reported_content (content_status);

CREATE INDEX IF NOT EXISTS idx_reported_content_violation_category 
ON public.reported_content (violation_category);

-- Composite index for dashboard filtering
CREATE INDEX IF NOT EXISTS idx_reported_content_platform_status 
ON public.reported_content (platform, review_status);

-- Index for user_reports table
CREATE INDEX IF NOT EXISTS idx_user_reports_content_id 
ON public.user_reports (content_id);

CREATE INDEX IF NOT EXISTS idx_user_reports_created_at 
ON public.user_reports (created_at DESC);

-- Index for activity_logs table
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp 
ON public.activity_logs (timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id 
ON public.activity_logs (user_id);

-- Index for reports table
CREATE INDEX IF NOT EXISTS idx_reports_status 
ON public.reports (status);

CREATE INDEX IF NOT EXISTS idx_reports_created_at 
ON public.reports (created_at DESC);

-- Index for employees table
CREATE INDEX IF NOT EXISTS idx_employees_status 
ON public.employees (status);

CREATE INDEX IF NOT EXISTS idx_employees_department 
ON public.employees (department);

-- Index for donations table
CREATE INDEX IF NOT EXISTS idx_donations_status 
ON public.donations (status);

CREATE INDEX IF NOT EXISTS idx_donations_created_at 
ON public.donations (created_at DESC);

-- Index for profiles table
CREATE INDEX IF NOT EXISTS idx_profiles_role 
ON public.profiles (role);

-- Index for insights table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_insights_type_period 
-- ON public.insights (type, period);

-- CREATE INDEX IF NOT EXISTS idx_insights_created_at 
-- ON public.insights (created_at DESC);

-- Index for summaries table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_summaries_status 
-- ON public.summaries (status);

-- CREATE INDEX IF NOT EXISTS idx_summaries_created_at 
-- ON public.summaries (created_at DESC);

-- Index for schedule table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_schedule_active 
-- ON public.schedule (active);

-- CREATE INDEX IF NOT EXISTS idx_schedule_user_id 
-- ON public.schedule (user_id);

-- Index for agents table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_agents_user_id 
-- ON public.agents (user_id);

-- CREATE INDEX IF NOT EXISTS idx_agents_status 
-- ON public.agents (status);

-- Index for events table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_events_user_id_timestamp 
-- ON public.events (user_id, timestamp DESC);

-- CREATE INDEX IF NOT EXISTS idx_events_level 
-- ON public.events (level);

-- Index for llm_calls table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_llm_calls_user_id 
-- ON public.llm_calls (user_id);

-- CREATE INDEX IF NOT EXISTS idx_llm_calls_created_at 
-- ON public.llm_calls (created_at DESC);

-- Index for metrics table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_metrics_user_id_timestamp 
-- ON public.metrics (user_id, timestamp DESC);

-- CREATE INDEX IF NOT EXISTS idx_metrics_metric_name 
-- ON public.metrics (metric_name);

-- Index for spans table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_spans_trace_id 
-- ON public.spans (trace_id);

-- CREATE INDEX IF NOT EXISTS idx_spans_user_id_start_time 
-- ON public.spans (user_id, start_time DESC);

-- Index for traces table (commented out - table doesn't exist yet)
-- CREATE INDEX IF NOT EXISTS idx_traces_user_id_start_time 
-- ON public.traces (user_id, start_time DESC);

-- CREATE INDEX IF NOT EXISTS idx_traces_agent_id 
-- ON public.traces (agent_id);

-- Add comments for documentation
COMMENT ON INDEX idx_reported_content_created_at IS 'Index for ordering reports by creation date';
COMMENT ON INDEX idx_reported_content_platform IS 'Index for filtering by platform';
COMMENT ON INDEX idx_reported_content_review_status IS 'Index for filtering by review status';
COMMENT ON INDEX idx_reported_content_platform_status IS 'Composite index for dashboard filtering';
COMMENT ON INDEX idx_user_reports_content_id IS 'Index for joining user reports with content';
COMMENT ON INDEX idx_activity_logs_timestamp IS 'Index for activity log queries by time';

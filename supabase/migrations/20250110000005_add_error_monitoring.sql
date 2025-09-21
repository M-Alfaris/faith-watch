-- Add error monitoring and rate limiting tables
-- This migration creates tables for comprehensive error tracking and monitoring

-- Create error_reports table
CREATE TABLE public.error_reports (
  id TEXT PRIMARY KEY,
  message TEXT NOT NULL,
  stack TEXT,
  context JSONB NOT NULL DEFAULT '{}',
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create rate_limit_violations table
CREATE TABLE public.rate_limit_violations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier TEXT NOT NULL,
  limit_type TEXT NOT NULL,
  endpoint TEXT,
  user_agent TEXT,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

-- Create performance_metrics table
CREATE TABLE public.performance_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  unit TEXT,
  component TEXT,
  endpoint TEXT,
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX idx_error_reports_created_at ON public.error_reports (created_at DESC);
CREATE INDEX idx_error_reports_resolved ON public.error_reports (resolved);
CREATE INDEX idx_error_reports_context_category ON public.error_reports USING GIN ((context->>'category'));
CREATE INDEX idx_error_reports_context_severity ON public.error_reports USING GIN ((context->>'severity'));

CREATE INDEX idx_rate_limit_violations_created_at ON public.rate_limit_violations (created_at DESC);
CREATE INDEX idx_rate_limit_violations_identifier ON public.rate_limit_violations (identifier);
CREATE INDEX idx_rate_limit_violations_limit_type ON public.rate_limit_violations (limit_type);

CREATE INDEX idx_performance_metrics_created_at ON public.performance_metrics (created_at DESC);
CREATE INDEX idx_performance_metrics_metric_name ON public.performance_metrics (metric_name);
CREATE INDEX idx_performance_metrics_component ON public.performance_metrics (component);

-- Enable Row Level Security
ALTER TABLE public.error_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_violations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for error_reports
CREATE POLICY "Allow authenticated users to read error reports" ON public.error_reports
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Allow system to insert error reports" ON public.error_reports
  FOR INSERT TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update error reports" ON public.error_reports
  FOR UPDATE TO authenticated
  USING (true);

-- Create RLS policies for rate_limit_violations
CREATE POLICY "Allow authenticated users to read rate limit violations" ON public.rate_limit_violations
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Allow system to insert rate limit violations" ON public.rate_limit_violations
  FOR INSERT TO authenticated, anon
  WITH CHECK (true);

-- Create RLS policies for performance_metrics
CREATE POLICY "Allow authenticated users to read performance metrics" ON public.performance_metrics
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Allow system to insert performance metrics" ON public.performance_metrics
  FOR INSERT TO authenticated, anon
  WITH CHECK (true);

-- Create function to get error statistics
CREATE OR REPLACE FUNCTION get_error_stats(
  timeframe TEXT DEFAULT 'day'
)
RETURNS TABLE (
  total_errors BIGINT,
  errors_by_category JSONB,
  errors_by_severity JSONB,
  recent_errors JSONB
) AS $$
DECLARE
  time_interval INTERVAL;
BEGIN
  -- Determine time interval
  CASE timeframe
    WHEN 'hour' THEN time_interval := INTERVAL '1 hour';
    WHEN 'day' THEN time_interval := INTERVAL '1 day';
    WHEN 'week' THEN time_interval := INTERVAL '1 week';
    WHEN 'month' THEN time_interval := INTERVAL '1 month';
    ELSE time_interval := INTERVAL '1 day';
  END CASE;

  RETURN QUERY
  WITH error_data AS (
    SELECT 
      er.*,
      er.context->>'category' as category,
      er.context->>'severity' as severity
    FROM public.error_reports er
    WHERE er.created_at >= NOW() - time_interval
  ),
  category_stats AS (
    SELECT 
      category,
      COUNT(*) as count
    FROM error_data
    GROUP BY category
  ),
  severity_stats AS (
    SELECT 
      severity,
      COUNT(*) as count
    FROM error_data
    GROUP BY severity
  ),
  recent_errors AS (
    SELECT 
      id,
      message,
      context,
      created_at
    FROM error_data
    ORDER BY created_at DESC
    LIMIT 10
  )
  SELECT 
    (SELECT COUNT(*) FROM error_data) as total_errors,
    (SELECT jsonb_object_agg(category, count) FROM category_stats) as errors_by_category,
    (SELECT jsonb_object_agg(severity, count) FROM severity_stats) as errors_by_severity,
    (SELECT jsonb_agg(row_to_json(recent_errors)) FROM recent_errors) as recent_errors;
END;
$$ LANGUAGE plpgsql;

-- Create function to get rate limit statistics
CREATE OR REPLACE FUNCTION get_rate_limit_stats(
  timeframe TEXT DEFAULT 'day'
)
RETURNS TABLE (
  total_violations BIGINT,
  violations_by_type JSONB,
  top_offenders JSONB
) AS $$
DECLARE
  time_interval INTERVAL;
BEGIN
  -- Determine time interval
  CASE timeframe
    WHEN 'hour' THEN time_interval := INTERVAL '1 hour';
    WHEN 'day' THEN time_interval := INTERVAL '1 day';
    WHEN 'week' THEN time_interval := INTERVAL '1 week';
    WHEN 'month' THEN time_interval := INTERVAL '1 month';
    ELSE time_interval := INTERVAL '1 day';
  END CASE;

  RETURN QUERY
  WITH violation_data AS (
    SELECT *
    FROM public.rate_limit_violations
    WHERE created_at >= NOW() - time_interval
  ),
  type_stats AS (
    SELECT 
      limit_type,
      COUNT(*) as count
    FROM violation_data
    GROUP BY limit_type
  ),
  offender_stats AS (
    SELECT 
      identifier,
      COUNT(*) as count
    FROM violation_data
    GROUP BY identifier
    ORDER BY count DESC
    LIMIT 10
  )
  SELECT 
    (SELECT COUNT(*) FROM violation_data) as total_violations,
    (SELECT jsonb_object_agg(limit_type, count) FROM type_stats) as violations_by_type,
    (SELECT jsonb_object_agg(identifier, count) FROM offender_stats) as top_offenders;
END;
$$ LANGUAGE plpgsql;

-- Create function to get performance metrics
CREATE OR REPLACE FUNCTION get_performance_metrics(
  metric_name TEXT DEFAULT NULL,
  timeframe TEXT DEFAULT 'day'
)
RETURNS TABLE (
  metric_name TEXT,
  avg_value NUMERIC,
  min_value NUMERIC,
  max_value NUMERIC,
  count BIGINT,
  latest_value NUMERIC
) AS $$
DECLARE
  time_interval INTERVAL;
BEGIN
  -- Determine time interval
  CASE timeframe
    WHEN 'hour' THEN time_interval := INTERVAL '1 hour';
    WHEN 'day' THEN time_interval := INTERVAL '1 day';
    WHEN 'week' THEN time_interval := INTERVAL '1 week';
    WHEN 'month' THEN time_interval := INTERVAL '1 month';
    ELSE time_interval := INTERVAL '1 day';
  END CASE;

  RETURN QUERY
  SELECT 
    pm.metric_name,
    AVG(pm.metric_value) as avg_value,
    MIN(pm.metric_value) as min_value,
    MAX(pm.metric_value) as max_value,
    COUNT(*) as count,
    (SELECT metric_value FROM public.performance_metrics pm2 
     WHERE pm2.metric_name = pm.metric_name 
     ORDER BY created_at DESC LIMIT 1) as latest_value
  FROM public.performance_metrics pm
  WHERE pm.created_at >= NOW() - time_interval
    AND (metric_name IS NULL OR pm.metric_name = get_performance_metrics.metric_name)
  GROUP BY pm.metric_name
  ORDER BY pm.metric_name;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION get_error_stats(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_rate_limit_stats(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_performance_metrics(TEXT, TEXT) TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.error_reports IS 'Stores application errors and exceptions for monitoring';
COMMENT ON TABLE public.rate_limit_violations IS 'Tracks rate limit violations for abuse prevention';
COMMENT ON TABLE public.performance_metrics IS 'Stores performance metrics and monitoring data';

COMMENT ON FUNCTION get_error_stats(TEXT) IS 'Returns error statistics for the specified timeframe';
COMMENT ON FUNCTION get_rate_limit_stats(TEXT) IS 'Returns rate limit violation statistics';
COMMENT ON FUNCTION get_performance_metrics(TEXT, TEXT) IS 'Returns performance metrics for monitoring';

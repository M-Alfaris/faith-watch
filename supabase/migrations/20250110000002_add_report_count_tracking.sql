-- Add report count tracking functionality
-- This migration adds functions to track when users click "Report on Platform"

-- Create function to increment report count
CREATE OR REPLACE FUNCTION increment_report_count(content_id UUID)
RETURNS INTEGER AS $$
DECLARE
  new_count INTEGER;
BEGIN
  -- Atomically increment the report count
  UPDATE public.reported_content 
  SET report_count = report_count + 1,
      updated_at = NOW()
  WHERE id = content_id
  RETURNING report_count INTO new_count;
  
  -- Return the new count (0 if content not found)
  RETURN COALESCE(new_count, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to log report clicks
CREATE OR REPLACE FUNCTION log_report_click(
  content_id UUID,
  user_ip INET DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- Log the report click activity
  INSERT INTO public.activity_logs (action, details, timestamp)
  VALUES (
    'report_click',
    jsonb_build_object(
      'content_id', content_id,
      'user_ip', user_ip,
      'timestamp', NOW()
    ),
    NOW()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get report statistics
CREATE OR REPLACE FUNCTION get_report_stats()
RETURNS TABLE (
  total_reports INTEGER,
  total_clicks INTEGER,
  most_reported_content_id UUID,
  most_reported_count INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    SUM(rc.report_count)::INTEGER as total_reports,
    COUNT(al.id)::INTEGER as total_clicks,
    rc.id as most_reported_content_id,
    rc.report_count as most_reported_count
  FROM public.reported_content rc
  LEFT JOIN public.activity_logs al ON al.details->>'content_id' = rc.id::text 
    AND al.action = 'report_click'
  GROUP BY rc.id, rc.report_count
  ORDER BY rc.report_count DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION increment_report_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_report_count(UUID) TO anon;
GRANT EXECUTE ON FUNCTION log_report_click(UUID, INET) TO authenticated;
GRANT EXECUTE ON FUNCTION log_report_click(UUID, INET) TO anon;
GRANT EXECUTE ON FUNCTION get_report_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION get_report_stats() TO anon;

-- Create RLS policies for activity_logs
CREATE POLICY "Allow public to insert report clicks" ON public.activity_logs
  FOR INSERT WITH CHECK (action = 'report_click');

-- Allow public access to read activity logs for report clicks
CREATE POLICY "Allow public to read report clicks" ON public.activity_logs
  FOR SELECT USING (action = 'report_click');

-- Add comments for documentation
COMMENT ON FUNCTION increment_report_count(UUID) IS 'Safely increments the report count for a content item';
COMMENT ON FUNCTION log_report_click(UUID, INET) IS 'Logs when a user clicks the report button';
COMMENT ON FUNCTION get_report_stats() IS 'Returns statistics about report counts and clicks';

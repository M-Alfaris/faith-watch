-- Cron jobs for automated content scanning
-- This file contains SQL commands to set up automated hourly content scanning

-- Enable the pg_cron extension (if not already enabled)
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Create a function to call the scheduled scanner
CREATE OR REPLACE FUNCTION trigger_scheduled_content_scan()
RETURNS void AS $$
DECLARE
  response text;
BEGIN
  -- Call the scheduled scanner edge function
  -- Note: This is a simplified approach. In production, you'd use a proper HTTP client
  -- or set up a webhook/cron service like GitHub Actions, Vercel Cron, or similar
  
  -- Log that the scheduled scan was triggered
  INSERT INTO activity_logs (action, details, timestamp)
  VALUES (
    'scheduled_scan_triggered',
    jsonb_build_object(
      'timestamp', NOW(),
      'source', 'cron_job'
    ),
    NOW()
  );
  
  -- In a real implementation, you would make an HTTP request to your edge function
  -- For now, we'll just log the trigger
  RAISE NOTICE 'Scheduled content scan triggered at %', NOW();
END;
$$ LANGUAGE plpgsql;

-- Schedule the content scan to run every hour
-- Note: pg_cron requires superuser privileges and may not be available in all Supabase plans
-- Alternative: Use external cron services like GitHub Actions, Vercel Cron, or similar

-- Uncomment the following line if pg_cron is available:
-- SELECT cron.schedule('content-scan-hourly', '0 * * * *', 'SELECT trigger_scheduled_content_scan();');

-- Create a function to get scanning schedule information
CREATE OR REPLACE FUNCTION get_scanning_schedule_info()
RETURNS TABLE (
  job_name TEXT,
  schedule TEXT,
  command TEXT,
  active BOOLEAN,
  last_run TIMESTAMPTZ,
  next_run TIMESTAMPTZ
) AS $$
BEGIN
  -- This would return cron job information if pg_cron is available
  -- For now, return placeholder data
  RETURN QUERY
  SELECT 
    'content-scan-hourly'::TEXT as job_name,
    '0 * * * *'::TEXT as schedule,
    'SELECT trigger_scheduled_content_scan();'::TEXT as command,
    true::BOOLEAN as active,
    NOW() - INTERVAL '1 hour' as last_run,
    NOW() + INTERVAL '1 hour' as next_run;
END;
$$ LANGUAGE plpgsql;

-- Create a view for monitoring scanning activity
CREATE OR REPLACE VIEW scanning_monitoring AS
SELECT 
  al.timestamp,
  al.action,
  al.details,
  CASE 
    WHEN al.action = 'content_scan' THEN 'Automated Scan'
    WHEN al.action = 'content_removed' THEN 'Content Removed'
    WHEN al.action = 'scheduled_scan_triggered' THEN 'Scheduled Trigger'
    ELSE al.action
  END as display_action,
  CASE 
    WHEN al.action = 'content_scan' THEN 'blue'
    WHEN al.action = 'content_removed' THEN 'red'
    WHEN al.action = 'scheduled_scan_triggered' THEN 'green'
    ELSE 'gray'
  END as color
FROM activity_logs al
WHERE al.action IN ('content_scan', 'content_removed', 'scheduled_scan_triggered')
ORDER BY al.timestamp DESC;

-- Grant permissions
GRANT EXECUTE ON FUNCTION trigger_scheduled_content_scan() TO authenticated;
GRANT EXECUTE ON FUNCTION get_scanning_schedule_info() TO authenticated;
GRANT SELECT ON scanning_monitoring TO authenticated;

-- Add comments for documentation
COMMENT ON FUNCTION trigger_scheduled_content_scan() IS 'Triggers a scheduled content scan (placeholder for external cron integration)';
COMMENT ON FUNCTION get_scanning_schedule_info() IS 'Returns information about scanning schedule';
COMMENT ON VIEW scanning_monitoring IS 'Monitoring view for scanning activities';

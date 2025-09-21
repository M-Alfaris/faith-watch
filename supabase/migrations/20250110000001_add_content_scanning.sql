-- Add content scanning functionality to FaithWatch
-- This migration adds fields and functions for automated content status checking

-- Add scanning-related columns to reported_content table
ALTER TABLE public.reported_content 
ADD COLUMN IF NOT EXISTS last_scanned_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS scan_error TEXT,
ADD COLUMN IF NOT EXISTS scan_count INTEGER DEFAULT 0;

-- Create index for efficient scanning queries
CREATE INDEX IF NOT EXISTS idx_reported_content_scanning 
ON public.reported_content (content_status, last_scanned_at) 
WHERE content_status = 'active';

-- Create function to update content status after scanning
CREATE OR REPLACE FUNCTION update_content_status_after_scan()
RETURNS TRIGGER AS $$
BEGIN
  -- Increment scan count
  NEW.scan_count = COALESCE(OLD.scan_count, 0) + 1;
  
  -- Update last scanned timestamp
  NEW.last_scanned_at = NOW();
  
  -- Log status change if content was removed
  IF OLD.content_status = 'active' AND NEW.content_status = 'deleted' THEN
    INSERT INTO activity_logs (action, details, timestamp)
    VALUES (
      'content_removed',
      jsonb_build_object(
        'content_id', NEW.id,
        'url', NEW.url,
        'platform', NEW.platform,
        'previous_status', OLD.content_status,
        'new_status', NEW.content_status,
        'scan_count', NEW.scan_count
      ),
      NOW()
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update content status
DROP TRIGGER IF EXISTS trigger_update_content_status_after_scan ON public.reported_content;
CREATE TRIGGER trigger_update_content_status_after_scan
  BEFORE UPDATE ON public.reported_content
  FOR EACH ROW
  WHEN (OLD.content_status IS DISTINCT FROM NEW.content_status OR OLD.last_scanned_at IS DISTINCT FROM NEW.last_scanned_at)
  EXECUTE FUNCTION update_content_status_after_scan();

-- Create function to get content ready for scanning
CREATE OR REPLACE FUNCTION get_content_for_scanning(limit_count INTEGER DEFAULT 50)
RETURNS TABLE (
  id UUID,
  url TEXT,
  platform TEXT,
  content_status TEXT,
  last_scanned_at TIMESTAMPTZ,
  scan_count INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    rc.id,
    rc.url,
    rc.platform,
    rc.content_status,
    rc.last_scanned_at,
    rc.scan_count
  FROM public.reported_content rc
  WHERE rc.content_status = 'active'
  ORDER BY 
    rc.last_scanned_at ASC NULLS FIRST,
    rc.created_at ASC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Create function to get scanning statistics
CREATE OR REPLACE FUNCTION get_scanning_stats()
RETURNS TABLE (
  total_content INTEGER,
  active_content INTEGER,
  deleted_content INTEGER,
  unknown_content INTEGER,
  last_scan_time TIMESTAMPTZ,
  total_scans INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::INTEGER as total_content,
    COUNT(*) FILTER (WHERE content_status = 'active')::INTEGER as active_content,
    COUNT(*) FILTER (WHERE content_status = 'deleted')::INTEGER as deleted_content,
    COUNT(*) FILTER (WHERE content_status = 'unknown')::INTEGER as unknown_content,
    MAX(last_scanned_at) as last_scan_time,
    SUM(scan_count)::INTEGER as total_scans
  FROM public.reported_content;
END;
$$ LANGUAGE plpgsql;

-- Create function to log scanning activity
CREATE OR REPLACE FUNCTION log_scanning_activity(
  p_action TEXT,
  p_details JSONB DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO activity_logs (action, details, timestamp)
  VALUES (p_action, p_details, NOW());
END;
$$ LANGUAGE plpgsql;

-- Create view for content scanning dashboard
CREATE OR REPLACE VIEW content_scanning_summary AS
SELECT 
  platform,
  content_status,
  COUNT(*) as count,
  AVG(scan_count) as avg_scans,
  MAX(last_scanned_at) as last_scan,
  COUNT(*) FILTER (WHERE last_scanned_at IS NULL) as never_scanned
FROM public.reported_content
GROUP BY platform, content_status
ORDER BY platform, content_status;

-- Create view for recent scanning activity
CREATE OR REPLACE VIEW recent_scanning_activity AS
SELECT 
  al.timestamp,
  al.action,
  al.details,
  CASE 
    WHEN al.action = 'content_scan' THEN 'Scheduled Scan'
    WHEN al.action = 'content_removed' THEN 'Content Removed'
    ELSE al.action
  END as display_action
FROM activity_logs al
WHERE al.action IN ('content_scan', 'content_removed')
ORDER BY al.timestamp DESC
LIMIT 100;

-- Add comments for documentation
COMMENT ON FUNCTION get_content_for_scanning(INTEGER) IS 'Returns content items that need to be scanned, ordered by priority';
COMMENT ON FUNCTION get_scanning_stats() IS 'Returns comprehensive scanning statistics';
COMMENT ON FUNCTION log_scanning_activity(TEXT, JSONB) IS 'Logs scanning-related activities';
COMMENT ON VIEW content_scanning_summary IS 'Summary view of content scanning status by platform';
COMMENT ON VIEW recent_scanning_activity IS 'Recent scanning activity for monitoring';

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION get_content_for_scanning(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_scanning_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION log_scanning_activity(TEXT, JSONB) TO authenticated;
GRANT SELECT ON content_scanning_summary TO authenticated;
GRANT SELECT ON recent_scanning_activity TO authenticated;

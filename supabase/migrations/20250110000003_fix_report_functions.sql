-- Fix report count tracking functions
-- This migration fixes the report count increment and logging functions

-- Fix the increment function with SECURITY DEFINER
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

-- Fix the log function with SECURITY DEFINER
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

-- Grant permissions to anonymous users
GRANT EXECUTE ON FUNCTION increment_report_count(UUID) TO anon;
GRANT EXECUTE ON FUNCTION log_report_click(UUID, INET) TO anon;

-- Create RLS policies for activity_logs
DROP POLICY IF EXISTS "Allow public to insert report clicks" ON public.activity_logs;
CREATE POLICY "Allow public to insert report clicks" ON public.activity_logs
  FOR INSERT WITH CHECK (action = 'report_click');

DROP POLICY IF EXISTS "Allow public to read report clicks" ON public.activity_logs;
CREATE POLICY "Allow public to read report clicks" ON public.activity_logs
  FOR SELECT USING (action = 'report_click');

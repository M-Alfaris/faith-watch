-- Create base tables for Faith Watch application
-- This migration creates the core tables that other migrations depend on

-- Create enums first
CREATE TYPE content_platform AS ENUM (
  'facebook',
  'instagram', 
  'linkedin',
  'tiktok',
  'x',
  'other'
);

CREATE TYPE content_status AS ENUM (
  'active',
  'deleted', 
  'unknown'
);

CREATE TYPE review_status AS ENUM (
  'pending',
  'approved',
  'rejected'
);

-- Create reported_content table
CREATE TABLE public.reported_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  platform content_platform NOT NULL,
  title TEXT,
  description TEXT,
  violation_category TEXT,
  content_type TEXT,
  language TEXT DEFAULT 'English',
  country TEXT,
  additional_context TEXT,
  review_status review_status DEFAULT 'pending',
  content_status content_status DEFAULT 'active',
  report_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  screenshot_url TEXT,
  human_review_notes TEXT,
  is_islamophobic BOOLEAN,
  llm_analysis JSONB,
  llm_confidence NUMERIC,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID,
  submitter_ip INET
);

-- Create user_reports table
CREATE TABLE public.user_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content_id UUID REFERENCES public.reported_content(id) ON DELETE CASCADE,
  user_id UUID,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create activity_logs table
CREATE TABLE public.activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  action TEXT NOT NULL,
  details JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create reports table
CREATE TABLE public.reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create employees table
CREATE TABLE public.employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  department TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create donations table
CREATE TABLE public.donations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  amount NUMERIC NOT NULL,
  donor_name TEXT,
  donor_email TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_reported_content_created_at ON public.reported_content (created_at DESC);
CREATE INDEX idx_reported_content_platform ON public.reported_content (platform);
CREATE INDEX idx_reported_content_review_status ON public.reported_content (review_status);
CREATE INDEX idx_reported_content_content_status ON public.reported_content (content_status);
CREATE INDEX idx_reported_content_violation_category ON public.reported_content (violation_category);
CREATE INDEX idx_reported_content_platform_status ON public.reported_content (platform, review_status);

CREATE INDEX idx_user_reports_content_id ON public.user_reports (content_id);
CREATE INDEX idx_user_reports_created_at ON public.user_reports (created_at DESC);

CREATE INDEX idx_activity_logs_timestamp ON public.activity_logs (timestamp DESC);
CREATE INDEX idx_activity_logs_user_id ON public.activity_logs (user_id);

CREATE INDEX idx_reports_status ON public.reports (status);
CREATE INDEX idx_reports_created_at ON public.reports (created_at DESC);

CREATE INDEX idx_employees_status ON public.employees (status);
CREATE INDEX idx_employees_department ON public.employees (department);

CREATE INDEX idx_donations_status ON public.donations (status);
CREATE INDEX idx_donations_created_at ON public.donations (created_at DESC);

CREATE INDEX idx_profiles_role ON public.profiles (role);

-- Enable Row Level Security
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access to approved content
CREATE POLICY "Public can view approved content" ON public.reported_content
  FOR SELECT USING (review_status = 'approved');

-- Create policies for authenticated users
CREATE POLICY "Users can insert content" ON public.reported_content
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own reports" ON public.user_reports
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reports" ON public.user_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_reported_content_updated_at
  BEFORE UPDATE ON public.reported_content
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

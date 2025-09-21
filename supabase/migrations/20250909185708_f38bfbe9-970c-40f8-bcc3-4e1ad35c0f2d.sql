-- Add missing columns to reported_content table for the anti-islamophobia platform
ALTER TABLE public.reported_content 
ADD COLUMN IF NOT EXISTS violation_category TEXT,
ADD COLUMN IF NOT EXISTS content_type TEXT,
ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'English',
ADD COLUMN IF NOT EXISTS country TEXT,
ADD COLUMN IF NOT EXISTS additional_context TEXT;

-- Update platform enum to include all social media platforms
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'platform_type_extended') THEN
    CREATE TYPE platform_type_extended AS ENUM (
      'facebook',
      'twitter',
      'instagram', 
      'tiktok',
      'youtube',
      'linkedin',
      'reddit',
      'other'
    );
  END IF;
END $$;

-- Add violation categories enum
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'violation_category_type') THEN
    CREATE TYPE violation_category_type AS ENUM (
      'religious_hate_speech',
      'islamophobic_stereotypes', 
      'anti_muslim_discrimination',
      'violent_threats',
      'misinformation_about_islam',
      'cultural_appropriation_mockery',
      'other'
    );
  END IF;
END $$;

-- Add content type enum
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'content_type_enum') THEN
    CREATE TYPE content_type_enum AS ENUM (
      'post',
      'comment',
      'video', 
      'image',
      'story',
      'reel',
      'tweet',
      'other'
    );
  END IF;
END $$;
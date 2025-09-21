-- Add profile content type to the content_type_enum
-- This migration adds 'profile' as a content type option

-- First, create a new enum with the additional value
CREATE TYPE content_type_enum_new AS ENUM (
  'profile',
  'post',
  'comment',
  'video',
  'image',
  'story',
  'reel',
  'tweet',
  'other'
);

-- Update the reported_content table to use the new enum
ALTER TABLE public.reported_content 
ALTER COLUMN content_type TYPE content_type_enum_new 
USING content_type::text::content_type_enum_new;

-- Drop the old enum
DROP TYPE content_type_enum;

-- Rename the new enum to the original name
ALTER TYPE content_type_enum_new RENAME TO content_type_enum;

-- Add comment for documentation
COMMENT ON TYPE content_type_enum IS 'Types of content that can be reported: profile/page, post, comment, video, image, story, reel, tweet, or other';

-- Update the types.ts file will need to be regenerated to include the new enum value

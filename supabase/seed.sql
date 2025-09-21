-- Seed data for Faith Watch application
-- This script adds sample data to test the public dashboard

-- Insert some test content with different review statuses
INSERT INTO public.reported_content (
  id,
  url,
  platform,
  title,
  description,
  violation_category,
  content_type,
  language,
  country,
  review_status,
  content_status,
  report_count,
  created_at
) VALUES 
-- Approved content (should show on public dashboard)
(
  gen_random_uuid(),
  'https://facebook.com/post1',
  'facebook',
  'Sample Islamophobic Post - Approved',
  'This post contains hate speech targeting Muslims and has been approved for public viewing. The content includes discriminatory language and harmful stereotypes that perpetuate negative attitudes towards the Muslim community.',
  'religious_hate_speech',
  'post',
  'English',
  'US',
  'approved',
  'active',
  15,
  NOW() - INTERVAL '2 days'
),
(
  gen_random_uuid(),
  'https://twitter.com/post2',
  'x',
  'Stereotypical Content - Approved',
  'Content perpetuating harmful stereotypes about Islamic practices and Muslim communities. This type of content spreads misinformation and creates division in society.',
  'islamophobic_stereotypes',
  'tweet',
  'English',
  'UK',
  'approved',
  'deleted',
  23,
  NOW() - INTERVAL '1 day'
),
(
  gen_random_uuid(),
  'https://instagram.com/post3',
  'instagram',
  'Discriminatory Meme - Approved',
  'Meme spreading negative stereotypes about Muslim women and their religious practices. This content objectifies and demeans Muslim women based on their faith.',
  'discriminatory_imagery',
  'image',
  'English',
  'Canada',
  'approved',
  'active',
  8,
  NOW() - INTERVAL '3 hours'
),
-- Pending content (should NOT show on public dashboard)
(
  gen_random_uuid(),
  'https://tiktok.com/post4',
  'tiktok',
  'Harassment Video - Pending',
  'Video targeting individuals for their Islamic faith - pending review by moderators',
  'targeted_harassment',
  'video',
  'English',
  'Australia',
  'pending',
  'active',
  31,
  NOW() - INTERVAL '1 hour'
),
-- Rejected content (should NOT show on public dashboard)
(
  gen_random_uuid(),
  'https://youtube.com/post5',
  'other',
  'Misleading Claims - Rejected',
  'Video spreading false information about Islamic practices - rejected by moderators',
  'misinformation',
  'video',
  'English',
  'Germany',
  'rejected',
  'active',
  12,
  NOW() - INTERVAL '6 hours'
),
-- More approved content
(
  gen_random_uuid(),
  'https://reddit.com/post6',
  'other',
  'Hate Speech Comment Thread - Approved',
  'Comment thread filled with anti-Muslim rhetoric and discriminatory language. This content has been verified and approved for public viewing to raise awareness about online hate speech.',
  'religious_hate_speech',
  'comment',
  'English',
  'France',
  'approved',
  'deleted',
  19,
  NOW() - INTERVAL '4 hours'
),
(
  gen_random_uuid(),
  'https://linkedin.com/post7',
  'linkedin',
  'Professional Discrimination - Approved',
  'Workplace discrimination against Muslim employees and job applicants. This content highlights systemic bias in professional environments.',
  'anti_muslim_discrimination',
  'post',
  'English',
  'US',
  'approved',
  'active',
  7,
  NOW() - INTERVAL '30 minutes'
),
(
  gen_random_uuid(),
  'https://facebook.com/post8',
  'facebook',
  'Violent Threats - Approved',
  'Post containing violent threats and incitement against Muslim communities. This content has been verified and approved for documentation purposes.',
  'violent_threats',
  'post',
  'English',
  'UK',
  'approved',
  'active',
  12,
  NOW() - INTERVAL '2 hours'
);

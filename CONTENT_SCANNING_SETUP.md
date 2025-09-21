# Content Scanning System Setup Guide

This guide explains how to set up the automated content scanning system for FaithWatch.

## 🎯 Overview

The content scanning system automatically checks if reported posts are still active on social media platforms every hour. It updates the database with the current status and reflects changes in the user interface.

## 🏗️ Architecture

### Components

1. **Content Scanner Service** (`src/lib/contentScanner.ts`)
   - Client-side service for manual scanning
   - Platform-specific URL validation
   - HTTP request handling with proper headers

2. **Supabase Edge Functions**
   - `content-scanner`: Manual content scanning
   - `scheduled-scanner`: Automated hourly scanning

3. **Database Functions & Triggers**
   - Automatic status updates
   - Activity logging
   - Statistics tracking

4. **UI Updates**
   - Dashboard shows content status
   - Admin panel for monitoring
   - Real-time status updates

## 🚀 Setup Instructions

### 1. Database Setup

Run the database migrations:

```bash
# Run the content scanning migration
supabase db push

# Or manually execute:
# supabase/migrations/20250110000001_add_content_scanning.sql
```

This adds:
- `last_scanned_at` column
- `scan_error` column  
- `scan_count` column
- Database functions for scanning
- Triggers for automatic updates
- Views for monitoring

### 2. Deploy Edge Functions

Deploy the Supabase Edge Functions:

```bash
# Deploy content scanner function
supabase functions deploy content-scanner

# Deploy scheduled scanner function  
supabase functions deploy scheduled-scanner
```

### 3. Set Up Automated Scanning

#### Option A: GitHub Actions (Recommended)

Create `.github/workflows/content-scan.yml`:

```yaml
name: Content Scanner
on:
  schedule:
    - cron: '0 * * * *'  # Every hour
  workflow_dispatch:  # Manual trigger

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Content Scan
        run: |
          curl -X POST \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_ANON_KEY }}" \
            -H "Content-Type: application/json" \
            -d '{"action": "scan_all"}' \
            https://your-project.supabase.co/functions/v1/scheduled-scanner
        env:
          SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
```

#### Option B: Vercel Cron Jobs

Create `api/cron/content-scan.ts`:

```typescript
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const response = await fetch('https://your-project.supabase.co/functions/v1/scheduled-scanner', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action: 'scan_all' })
    });

    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Scan failed' });
  }
}
```

#### Option C: External Cron Service

Use services like:
- **Cron-job.org**: Free cron service
- **EasyCron**: Reliable cron hosting
- **SetCronJob**: Simple cron management

### 4. Environment Variables

Add to your environment:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# For GitHub Actions
SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📊 Monitoring & Management

### Admin Dashboard

Access the content scanner admin panel:

```typescript
// Add to your admin routes
import { ContentScannerAdmin } from '@/components/admin/ContentScannerAdmin';

// In your admin page
<ContentScannerAdmin />
```

### Database Monitoring

Check scanning statistics:

```sql
-- Get scanning statistics
SELECT * FROM get_scanning_stats();

-- View recent scanning activity
SELECT * FROM recent_scanning_activity;

-- Monitor content status
SELECT * FROM content_scanning_summary;
```

### Activity Logs

Monitor scanning activity:

```sql
-- Recent scanning activity
SELECT * FROM activity_logs 
WHERE action IN ('content_scan', 'content_removed')
ORDER BY timestamp DESC
LIMIT 10;
```

## 🔧 Configuration

### Scanning Parameters

Adjust scanning behavior in the Edge Functions:

```typescript
// In supabase/functions/content-scanner/index.ts
const SCAN_BATCH_SIZE = 10;        // Items per batch
const REQUEST_TIMEOUT = 10000;     // 10 seconds timeout
const DELAY_BETWEEN_REQUESTS = 2000; // 2 seconds delay
```

### Platform Support

The system supports these platforms:
- Facebook
- Twitter/X
- Instagram
- TikTok
- YouTube
- LinkedIn
- Reddit

### Status Determination

Content is considered **active** if:
- HTTP status code is 200 (OK)
- HTTP status code is 301/302 (redirects)
- Platform-specific validation passes

Content is considered **removed** if:
- HTTP status code is 404 (Not Found)
- HTTP status code is 403 (Forbidden)
- Request times out or fails

## 🚨 Troubleshooting

### Common Issues

1. **Scanning Not Working**
   - Check Supabase Edge Function logs
   - Verify environment variables
   - Ensure database migrations are applied

2. **High Error Rates**
   - Check network connectivity
   - Verify URL formats
   - Review platform-specific validation

3. **Performance Issues**
   - Reduce batch size
   - Increase delays between requests
   - Limit concurrent scans

### Debugging

Enable detailed logging:

```typescript
// In Edge Functions
console.log('Scanning content:', content.url);
console.log('Response status:', response.status);
console.log('Content active:', isActive);
```

### Manual Testing

Test individual content:

```typescript
// In browser console
import { contentScanner } from '@/lib/contentScanner';

const result = await contentScanner.checkContentStatus(
  'https://example.com/post',
  'facebook'
);
console.log(result);
```

## 📈 Performance Considerations

### Rate Limiting

- Respects platform rate limits
- Implements delays between requests
- Uses appropriate User-Agent headers

### Scalability

- Processes content in batches
- Limits concurrent requests
- Implements timeout handling

### Monitoring

- Tracks scanning statistics
- Logs all scanning activity
- Provides admin dashboard

## 🔒 Security

### Request Headers

Uses appropriate headers:
- User-Agent: Identifies as FaithWatch bot
- Accept: Standard web browser headers
- Connection: Keep-alive for efficiency

### Error Handling

- Graceful failure handling
- Detailed error logging
- Fallback to unknown status

## 📝 Maintenance

### Regular Tasks

1. **Monitor Error Rates**
   - Check scanning statistics weekly
   - Review failed scans
   - Update platform validation rules

2. **Update Platform Support**
   - Add new social media platforms
   - Update URL validation patterns
   - Test with new platform formats

3. **Performance Optimization**
   - Adjust batch sizes based on load
   - Optimize database queries
   - Monitor scanning frequency

### Backup & Recovery

- Database backups include scanning data
- Activity logs provide audit trail
- Manual re-scan capability for failed items

## 🎉 Success Metrics

Track these metrics to ensure the system is working:

- **Scan Success Rate**: >95% successful scans
- **Error Rate**: <5% scanning errors
- **Response Time**: <10 seconds per scan
- **Coverage**: 100% of active content scanned daily

The content scanning system provides automated monitoring of reported content, ensuring users always see the most current status of Islamophobic posts across social media platforms.

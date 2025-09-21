# FaithWatch Production Setup Guide

This guide will help you set up FaithWatch for production deployment with security and performance improvements.

## 🚀 Quick Start

### 1. Environment Configuration

Copy the environment template and configure your variables:

```bash
cp env.example .env.local
```

Edit `.env.local` with your actual values:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Security Configuration
VITE_RECAPTCHA_SITE_KEY=your_recaptcha_site_key_here
VITE_RATE_LIMIT_WINDOW_MS=900000
VITE_RATE_LIMIT_MAX_REQUESTS=10

# Application Configuration
VITE_APP_NAME=FaithWatch
VITE_APP_VERSION=1.0.0
```

### 2. Database Setup

Run the database migrations to add performance indexes:

```bash
# If using Supabase CLI
supabase db push

# Or manually run the migration file:
# supabase/migrations/20250110000000_add_performance_indexes.sql
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Development Server

```bash
npm run dev
```

### 5. Production Build

```bash
npm run build
```

## 🔒 Security Features Implemented

### Rate Limiting
- Client-side rate limiting (10 requests per 15 minutes)
- IP-based tracking (simplified for development)
- Visual feedback for users when rate limited

### reCAPTCHA Integration
- Google reCAPTCHA v3 integration
- Invisible verification on form submission
- Graceful fallback if reCAPTCHA fails

### Environment Variables
- All sensitive data moved to environment variables
- API keys no longer hardcoded in source
- Proper validation of required environment variables

## 📊 Performance Improvements

### Database Indexes
- Added indexes on frequently queried columns
- Composite indexes for dashboard filtering
- Optimized query performance for high-volume data

### Query Optimization
- Limited dashboard queries to 1000 records
- Efficient pagination implementation
- Reduced memory usage

## 📋 Legal Compliance

### Privacy Policy
- GDPR-compliant privacy policy
- Clear data collection and usage policies
- User rights and data retention information

### Terms of Service
- Comprehensive terms of service
- User responsibilities and prohibited activities
- Legal disclaimers and liability limitations

## 🛠️ Production Deployment

### Environment Variables for Production

Set these environment variables in your production environment:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_RECAPTCHA_SITE_KEY=your_production_recaptcha_key
VITE_RATE_LIMIT_WINDOW_MS=900000
VITE_RATE_LIMIT_MAX_REQUESTS=10
```

### Security Headers (Recommended)

Add these security headers to your web server:

```nginx
# Nginx example
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co;" always;
```

### CDN Configuration

For better performance, configure a CDN:

1. **Cloudflare** (Recommended)
   - Enable caching for static assets
   - Configure security rules
   - Enable DDoS protection

2. **AWS CloudFront**
   - Set up distribution for static files
   - Configure caching policies
   - Enable HTTPS

## 📈 Monitoring & Analytics

### Recommended Tools

1. **Error Tracking**: Sentry
2. **Analytics**: Google Analytics or Plausible
3. **Performance**: Web Vitals monitoring
4. **Uptime**: UptimeRobot or Pingdom

### Database Monitoring

Monitor these metrics in Supabase:
- Connection count
- Query performance
- Storage usage
- API request count

## 🔧 Configuration Options

### Rate Limiting
Adjust rate limiting in `.env.local`:

```env
VITE_RATE_LIMIT_WINDOW_MS=900000  # 15 minutes in milliseconds
VITE_RATE_LIMIT_MAX_REQUESTS=10   # Max requests per window
```

### reCAPTCHA
Configure reCAPTCHA settings:
- Site key: Get from Google reCAPTCHA admin
- Domain: Add your production domain
- Score threshold: Adjust based on your needs

## 🚨 Security Considerations

### Before Going Live

1. **Test Rate Limiting**: Verify it works correctly
2. **Test reCAPTCHA**: Ensure it's properly configured
3. **Environment Variables**: Double-check all secrets are secure
4. **Database Security**: Review Supabase security settings
5. **HTTPS**: Ensure SSL/TLS is properly configured

### Ongoing Security

1. **Regular Updates**: Keep dependencies updated
2. **Monitor Logs**: Watch for suspicious activity
3. **Backup Data**: Regular database backups
4. **Security Audits**: Periodic security reviews

## 📞 Support

For questions or issues:
- Email: support@faithwatch.org
- Documentation: [Link to docs]
- Issues: [GitHub issues link]

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

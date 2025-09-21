# FaithWatch Configuration System

This document describes the comprehensive configuration system implemented for FaithWatch, which allows centralized management of all site-wide settings, metadata, and configuration options.

## Overview

The configuration system uses a YAML-based approach with TypeScript type safety, providing:

- **Centralized Configuration**: All settings in one place
- **Type Safety**: Full TypeScript support with IntelliSense
- **Environment Overrides**: Environment variables can override config values
- **Runtime Access**: Configuration accessible throughout the application
- **Admin Management**: Web interface for configuration management

## File Structure

```
config/
├── site.yaml                 # Main configuration file
src/
├── config/
│   └── siteConfig.ts         # Configuration loader and types
├── hooks/
│   └── useSiteConfig.ts      # React hooks for config access
├── components/
│   ├── SEOHead.tsx           # SEO meta tag management
│   └── MaintenanceMode.tsx   # Maintenance mode component
└── utils/
    ├── configUtils.ts        # Utility functions
    ├── robotsTxtGenerator.ts # Robots.txt generation
    └── sitemapGenerator.ts   # Sitemap generation
```

## Configuration Sections

### 1. Site Information (`site`)
Basic site metadata including name, title, description, and URLs.

```yaml
site:
  name: "FaithWatch"
  title: "FaithWatch - Fighting Islamophobia Together"
  description: "Community-driven platform fighting Islamophobia online"
  url: "https://faithwatch.org"
  version: "1.0.0"
```

### 2. SEO Configuration (`seo`)
Complete SEO setup including meta tags, Open Graph, Twitter Cards, and structured data.

```yaml
seo:
  meta_title: "FaithWatch - Report Islamophobic Content"
  meta_description: "Report and combat Islamophobic content across social media"
  og_title: "FaithWatch - Fighting Islamophobia Together"
  twitter_card: "summary_large_image"
  structured_data:
    organization:
      name: "FaithWatch"
      url: "https://faithwatch.org"
```

### 3. Search Engine Indexing (`indexing`)
Controls which pages are indexed by search engines.

```yaml
indexing:
  allow_indexing:
    - "/"
    - "/about"
    - "/standards"
  disallow_indexing:
    - "/admin"
    - "/dashboard"
    - "/api"
  sitemap:
    enabled: true
    url: "https://faithwatch.org/sitemap.xml"
```

### 4. Content Configuration (`content`)
Defines supported platforms, content types, and violation categories.

```yaml
content:
  supported_platforms:
    - "Facebook"
    - "Instagram"
    - "X (Twitter)"
  content_types:
    - "Profile/Page"
    - "Post"
    - "Comment"
  violation_categories:
    - "Religious Hate Speech"
    - "Islamophobic Stereotypes"
```

### 5. Security Settings (`security`)
Rate limiting, content scanning, and data retention policies.

```yaml
security:
  rate_limiting:
    enabled: true
    max_requests_per_minute: 10
  content_scanning:
    enabled: true
    scan_interval_hours: 24
  data_retention:
    reports_retention_days: 365
```

### 6. Analytics Configuration (`analytics`)
Google Analytics, error monitoring, and performance tracking.

```yaml
analytics:
  google_analytics:
    enabled: false
    tracking_id: ""
  error_monitoring:
    enabled: true
    log_level: "error"
```

### 7. Payment Settings (`payments`)
Stripe integration and donation configuration.

```yaml
payments:
  stripe:
    enabled: true
    public_key: "pk_test_..."
  donation_amounts: [5, 10, 25, 50, 100]
  currency: "USD"
```

### 8. Database Configuration (`database`)
Supabase connection settings and limits.

```yaml
database:
  supabase:
    url: "https://cbbbkbapvfpdlbnmiwue.supabase.co"
    anon_key: ""
  connection:
    max_connections: 20
```

### 9. Email Configuration (`email`)
SMTP settings and email templates.

```yaml
email:
  smtp:
    host: "smtp.gmail.com"
    port: 587
  templates:
    welcome: "welcome.html"
```

### 10. Social Media Integration (`social_media`)
Platform-specific API configurations.

```yaml
social_media:
  platforms:
    facebook:
      enabled: true
      app_id: ""
    twitter:
      enabled: true
      api_key: ""
```

### 11. Legal and Compliance (`legal`)
Terms of service, privacy policy, and compliance settings.

```yaml
legal:
  terms_of_service:
    version: "1.0"
    url: "https://faithwatch.org/terms"
  compliance:
    gdpr: true
    ccpa: true
```

### 12. Development Settings (`development`)
Environment, debug, and feature flags.

```yaml
development:
  environment: "development"
  debug:
    enabled: true
    log_level: "debug"
  features:
    content_scanning: true
    real_time_notifications: true
```

### 13. Maintenance Mode (`maintenance`)
Controls site maintenance and downtime.

```yaml
maintenance:
  enabled: false
  message: "We're currently performing scheduled maintenance"
  allowed_ips:
    - "127.0.0.1"
```

## Usage

### React Hooks

```typescript
import { useSiteConfig, useSEOConfig, useSecurityConfig } from '@/hooks/useSiteConfig';

function MyComponent() {
  const { config, loading, error } = useSiteConfig();
  const { seoConfig } = useSEOConfig();
  const { securityConfig } = useSecurityConfig();
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return <div>{config.site.name}</div>;
}
```

### Utility Functions

```typescript
import { 
  getSiteConfig, 
  isFeatureEnabled, 
  getRateLimitConfig 
} from '@/utils/configUtils';

// Get full configuration
const config = getSiteConfig();

// Check if feature is enabled
const isEnabled = isFeatureEnabled('content_scanning');

// Get specific configuration
const rateLimit = getRateLimitConfig();
```

### SEO Component

```typescript
import { SEOHead, HomePageSEO, AboutPageSEO } from '@/components/SEOHead';

// Custom SEO
<SEOHead 
  title="Custom Page Title"
  description="Custom description"
  keywords="custom, keywords"
/>

// Pre-configured SEO
<HomePageSEO />
<AboutPageSEO />
```

## Environment Variables

The configuration system supports environment variable overrides:

```bash
# Database
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Payments
VITE_STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# Analytics
VITE_GA_TRACKING_ID=G-XXXXXXXXXX
VITE_GOOGLE_SITE_VERIFICATION=your-verification-code

# Environment
NODE_ENV=production
```

## Admin Interface

Admins can manage configuration through the web interface at `/config`:

- **General Settings**: Site name, description, contact info
- **SEO Configuration**: Meta tags, Open Graph, Twitter Cards
- **Security Settings**: Rate limiting, content scanning
- **Payment Settings**: Stripe configuration, donation amounts
- **Analytics Settings**: Google Analytics, error monitoring
- **Maintenance Mode**: Enable/disable maintenance page

## Generated Files

The system automatically generates:

- **`robots.txt`**: Search engine crawling rules
- **`sitemap.xml`**: Site structure for search engines
- **Meta tags**: Dynamic SEO meta tags for each page

## Best Practices

1. **Use Type Safety**: Always use the provided TypeScript types
2. **Environment Variables**: Store sensitive data in environment variables
3. **Validation**: Validate configuration values before use
4. **Caching**: Configuration is cached for performance
5. **Reloading**: Use `reloadConfig()` to refresh configuration
6. **Testing**: Test configuration changes in development first

## Troubleshooting

### Configuration Not Loading
- Check if `config/site.yaml` exists
- Verify YAML syntax is correct
- Check console for error messages

### Environment Variables Not Working
- Ensure variables start with `VITE_` for client-side access
- Check `.env` file is in project root
- Restart development server after changes

### Type Errors
- Run `npm run build` to check for TypeScript errors
- Update types in `src/config/siteConfig.ts` if needed
- Ensure all required fields are present in YAML

## Future Enhancements

- **Configuration Validation**: Schema validation for YAML files
- **Hot Reloading**: Live configuration updates without restart
- **Configuration History**: Track and revert configuration changes
- **Import/Export**: Backup and restore configuration
- **Multi-Environment**: Separate configs for dev/staging/prod
- **Configuration API**: REST API for configuration management

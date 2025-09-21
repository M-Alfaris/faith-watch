// Utility functions for working with site configuration
import { getSiteConfig } from '@/config/siteConfig';

// Get current environment
export const getEnvironment = (): string => {
  return getSiteConfig().development.environment;
};

// Check if feature is enabled
export const isFeatureEnabled = (feature: keyof typeof getSiteConfig().development.features): boolean => {
  return getSiteConfig().development.features[feature];
};

// Check if maintenance mode is enabled
export const isMaintenanceMode = (): boolean => {
  return getSiteConfig().maintenance.enabled;
};

// Get maintenance message
export const getMaintenanceMessage = (): string => {
  return getSiteConfig().maintenance.message;
};

// Check if user IP is allowed during maintenance
export const isAllowedDuringMaintenance = (userIP: string): boolean => {
  const allowedIPs = getSiteConfig().maintenance.allowed_ips;
  return allowedIPs.includes(userIP) || allowedIPs.includes('*');
};

// Get rate limiting configuration
export const getRateLimitConfig = () => {
  return getSiteConfig().security.rate_limiting;
};

// Get content scanning configuration
export const getContentScanningConfig = () => {
  return getSiteConfig().security.content_scanning;
};

// Get supported platforms
export const getSupportedPlatforms = (): string[] => {
  return getSiteConfig().content.supported_platforms;
};

// Get content types
export const getContentTypes = (): string[] => {
  return getSiteConfig().content.content_types;
};

// Get violation categories
export const getViolationCategories = (): string[] => {
  return getSiteConfig().content.violation_categories;
};

// Get supported languages
export const getSupportedLanguages = (): string[] => {
  return getSiteConfig().content.supported_languages;
};

// Get donation amounts
export const getDonationAmounts = (): number[] => {
  return getSiteConfig().payments.donation_amounts;
};

// Get currency information
export const getCurrencyInfo = () => {
  const config = getSiteConfig().payments;
  return {
    currency: config.currency,
    symbol: config.currency_symbol,
    amounts: config.donation_amounts
  };
};

// Check if analytics is enabled
export const isAnalyticsEnabled = (): boolean => {
  return getSiteConfig().analytics.google_analytics.enabled;
};

// Get Google Analytics tracking ID
export const getGoogleAnalyticsId = (): string => {
  return getSiteConfig().analytics.google_analytics.tracking_id;
};

// Check if error monitoring is enabled
export const isErrorMonitoringEnabled = (): boolean => {
  return getSiteConfig().analytics.error_monitoring.enabled;
};

// Get error monitoring configuration
export const getErrorMonitoringConfig = () => {
  return getSiteConfig().analytics.error_monitoring;
};

// Check if performance monitoring is enabled
export const isPerformanceMonitoringEnabled = (): boolean => {
  return getSiteConfig().analytics.performance_monitoring.enabled;
};

// Get database configuration
export const getDatabaseConfig = () => {
  return getSiteConfig().database;
};

// Get email configuration
export const getEmailConfig = () => {
  return getSiteConfig().email;
};

// Get social media configuration
export const getSocialMediaConfig = () => {
  return getSiteConfig().social_media;
};

// Check if platform is enabled
export const isPlatformEnabled = (platform: keyof typeof getSiteConfig().social_media.platforms): boolean => {
  return getSiteConfig().social_media.platforms[platform].enabled;
};

// Get legal URLs
export const getLegalUrls = () => {
  const legal = getSiteConfig().legal;
  return {
    termsOfService: legal.terms_of_service.url,
    privacyPolicy: legal.privacy_policy.url,
    cookiePolicy: legal.cookie_policy.url
  };
};

// Check compliance status
export const getComplianceStatus = () => {
  return getSiteConfig().legal.compliance;
};

// Get site information
export const getSiteInfo = () => {
  return getSiteConfig().site;
};

// Get contact information
export const getContactInfo = () => {
  return getSiteConfig().contact;
};

// Get SEO configuration
export const getSEOConfig = () => {
  return getSiteConfig().seo;
};

// Check if page should be indexed
export const shouldIndexPage = (pathname: string): boolean => {
  const config = getSiteConfig().indexing;
  const disallowedPaths = config.disallow_indexing;
  
  // Check if path is in disallowed list
  for (const disallowedPath of disallowedPaths) {
    if (pathname.startsWith(disallowedPath)) {
      return false;
    }
  }
  
  return true;
};

// Get robots.txt content
export const getRobotsTxtContent = (): string => {
  const config = getSiteConfig().indexing.robots_txt;
  return config.user_agents.join('\n');
};

// Get sitemap URL
export const getSitemapUrl = (): string => {
  return getSiteConfig().indexing.sitemap.url;
};

// Check if sitemap is enabled
export const isSitemapEnabled = (): boolean => {
  return getSiteConfig().indexing.sitemap.enabled;
};

// Get data retention configuration
export const getDataRetentionConfig = () => {
  return getSiteConfig().security.data_retention;
};

// Check if GDPR is enabled
export const isGDPREnabled = (): boolean => {
  return getSiteConfig().legal.compliance.gdpr;
};

// Check if CCPA is enabled
export const isCCPAEnabled = (): boolean => {
  return getSiteConfig().legal.compliance.ccpa;
};

// Check if COPPA is enabled
export const isCOPPAEnabled = (): boolean => {
  return getSiteConfig().legal.compliance.coppa;
};

// Get debug configuration
export const getDebugConfig = () => {
  return getSiteConfig().development.debug;
};

// Check if debug mode is enabled
export const isDebugMode = (): boolean => {
  return getSiteConfig().development.debug.enabled;
};

// Get log level
export const getLogLevel = (): string => {
  return getSiteConfig().development.debug.log_level;
};

// Check if errors should be shown
export const shouldShowErrors = (): boolean => {
  return getSiteConfig().development.debug.show_errors;
};

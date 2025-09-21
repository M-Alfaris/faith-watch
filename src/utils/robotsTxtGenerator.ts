// Robots.txt generator utility
import { getSiteConfig } from '@/config/siteConfig';

export function generateRobotsTxt(): string {
  const config = getSiteConfig();
  const { robots_txt, sitemap } = config.indexing;
  
  if (!robots_txt.enabled) {
    return '';
  }
  
  let robotsContent = '';
  
  // Add user agent rules
  robotsContent += robots_txt.user_agents.join('\n') + '\n';
  
  // Add sitemap if enabled
  if (sitemap.enabled) {
    robotsContent += `\nSitemap: ${sitemap.url}\n`;
  }
  
  return robotsContent.trim();
}

// Generate robots.txt for specific environment
export function generateRobotsTxtForEnvironment(environment: string): string {
  const config = getSiteConfig();
  
  // In development, disallow all crawling
  if (environment === 'development') {
    return `User-agent: *
Disallow: /

# Development environment - no crawling allowed`;
  }
  
  // In staging, allow limited crawling
  if (environment === 'staging') {
    return `User-agent: *
Disallow: /admin
Disallow: /dashboard
Disallow: /api
Disallow: /submit
Disallow: /login
Disallow: /signup
Disallow: /forgot-password
Disallow: /reset-password
Disallow: /profile
Disallow: /settings

# Staging environment - limited crawling allowed`;
  }
  
  // In production, use full configuration
  return generateRobotsTxt();
}

// Check if a specific path should be disallowed
export function isPathDisallowed(path: string): boolean {
  const config = getSiteConfig();
  const disallowedPaths = config.indexing.disallow_indexing;
  
  return disallowedPaths.some(disallowedPath => {
    // Exact match
    if (path === disallowedPath) {
      return true;
    }
    
    // Prefix match for directory paths
    if (disallowedPath.endsWith('/') && path.startsWith(disallowedPath)) {
      return true;
    }
    
    // Wildcard match (if supported)
    if (disallowedPath.includes('*')) {
      const regex = new RegExp(disallowedPath.replace(/\*/g, '.*'));
      return regex.test(path);
    }
    
    return false;
  });
}

// Get allowed paths for robots.txt
export function getAllowedPaths(): string[] {
  const config = getSiteConfig();
  return config.indexing.allow_indexing;
}

// Get disallowed paths for robots.txt
export function getDisallowedPaths(): string[] {
  const config = getSiteConfig();
  return config.indexing.disallow_indexing;
}

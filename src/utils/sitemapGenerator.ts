// Sitemap generator utility
import { getSiteConfig } from '@/config/siteConfig';

export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

export function generateSitemapXml(urls: SitemapUrl[]): string {
  const config = getSiteConfig();
  const { sitemap } = config.indexing;
  
  if (!sitemap.enabled) {
    return '';
  }
  
  const baseUrl = config.site.url;
  const currentDate = new Date().toISOString().split('T')[0];
  
  let sitemapContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
  sitemapContent += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  urls.forEach(url => {
    sitemapContent += '  <url>\n';
    sitemapContent += `    <loc>${baseUrl}${url.loc}</loc>\n`;
    sitemapContent += `    <lastmod>${url.lastmod || currentDate}</lastmod>\n`;
    sitemapContent += `    <changefreq>${url.changefreq || sitemap.changefreq}</changefreq>\n`;
    sitemapContent += `    <priority>${url.priority || sitemap.priority}</priority>\n`;
    sitemapContent += '  </url>\n';
  });
  
  sitemapContent += '</urlset>';
  
  return sitemapContent;
}

// Generate default sitemap with common pages
export function generateDefaultSitemap(): string {
  const config = getSiteConfig();
  const baseUrl = config.site.url;
  const currentDate = new Date().toISOString().split('T')[0];
  
  const defaultUrls: SitemapUrl[] = [
    {
      loc: '/',
      lastmod: currentDate,
      changefreq: 'daily',
      priority: 1.0
    },
    {
      loc: '/about',
      lastmod: currentDate,
      changefreq: 'monthly',
      priority: 0.8
    },
    {
      loc: '/standards',
      lastmod: currentDate,
      changefreq: 'monthly',
      priority: 0.8
    },
    {
      loc: '/donate',
      lastmod: currentDate,
      changefreq: 'weekly',
      priority: 0.7
    },
    {
      loc: '/privacy',
      lastmod: currentDate,
      changefreq: 'yearly',
      priority: 0.3
    },
    {
      loc: '/terms',
      lastmod: currentDate,
      changefreq: 'yearly',
      priority: 0.3
    }
  ];
  
  return generateSitemapXml(defaultUrls);
}

// Generate sitemap for specific content types
export function generateContentSitemap(contentItems: Array<{
  id: string;
  url: string;
  updated_at: string;
  priority?: number;
}>): string {
  const config = getSiteConfig();
  const baseUrl = config.site.url;
  
  const urls: SitemapUrl[] = contentItems.map(item => ({
    loc: `/content/${item.id}`,
    lastmod: new Date(item.updated_at).toISOString().split('T')[0],
    changefreq: 'weekly',
    priority: item.priority || 0.6
  }));
  
  return generateSitemapXml(urls);
}

// Generate sitemap index (for multiple sitemaps)
export function generateSitemapIndex(sitemaps: Array<{
  loc: string;
  lastmod: string;
}>): string {
  const config = getSiteConfig();
  const baseUrl = config.site.url;
  
  let sitemapIndexContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
  sitemapIndexContent += '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  sitemaps.forEach(sitemap => {
    sitemapIndexContent += '  <sitemap>\n';
    sitemapIndexContent += `    <loc>${baseUrl}${sitemap.loc}</loc>\n`;
    sitemapIndexContent += `    <lastmod>${sitemap.lastmod}</lastmod>\n`;
    sitemapIndexContent += '  </sitemap>\n';
  });
  
  sitemapIndexContent += '</sitemapindex>';
  
  return sitemapIndexContent;
}

// Get sitemap configuration
export function getSitemapConfig() {
  return getSiteConfig().indexing.sitemap;
}

// Check if sitemap should be generated
export function shouldGenerateSitemap(): boolean {
  return getSiteConfig().indexing.sitemap.enabled;
}

// Get sitemap URL
export function getSitemapUrl(): string {
  return getSiteConfig().indexing.sitemap.url;
}

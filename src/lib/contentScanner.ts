// Content scanning service for checking if reported posts are still active
import { supabase } from '@/integrations/supabase/client';

export interface ContentScanResult {
  id: string;
  url: string;
  platform: string;
  isActive: boolean;
  statusCode?: number;
  error?: string;
  scannedAt: string;
}

export interface ScanStats {
  totalScanned: number;
  activeCount: number;
  removedCount: number;
  errorCount: number;
  lastScanTime: string;
}

class ContentScanner {
  private readonly SCAN_BATCH_SIZE = 10; // Process in batches to avoid overwhelming servers
  private readonly REQUEST_TIMEOUT = 10000; // 10 seconds timeout
  private readonly USER_AGENT = 'Mozilla/5.0 (compatible; FaithWatchBot/1.0; +https://faithwatch.org/bot)';

  // Platform-specific URL patterns and validation
  private readonly PLATFORM_PATTERNS = {
    facebook: {
      domains: ['facebook.com', 'fb.com', 'm.facebook.com'],
      validateUrl: (url: string) => this.isValidFacebookUrl(url)
    },
    twitter: {
      domains: ['twitter.com', 'x.com', 't.co'],
      validateUrl: (url: string) => this.isValidTwitterUrl(url)
    },
    instagram: {
      domains: ['instagram.com', 'instagr.am'],
      validateUrl: (url: string) => this.isValidInstagramUrl(url)
    },
    tiktok: {
      domains: ['tiktok.com', 'vm.tiktok.com'],
      validateUrl: (url: string) => this.isValidTikTokUrl(url)
    },
    youtube: {
      domains: ['youtube.com', 'youtu.be', 'm.youtube.com'],
      validateUrl: (url: string) => this.isValidYouTubeUrl(url)
    },
    linkedin: {
      domains: ['linkedin.com'],
      validateUrl: (url: string) => this.isValidLinkedInUrl(url)
    },
    reddit: {
      domains: ['reddit.com', 'redd.it'],
      validateUrl: (url: string) => this.isValidRedditUrl(url)
    }
  };

  // Check if a single URL is still active
  async checkContentStatus(url: string, platform: string): Promise<ContentScanResult> {
    const startTime = Date.now();
    
    try {
      // Validate URL format
      if (!this.isValidUrl(url)) {
        return {
          id: '',
          url,
          platform,
          isActive: false,
          error: 'Invalid URL format',
          scannedAt: new Date().toISOString()
        };
      }

      // Check platform-specific validation
      const platformConfig = this.PLATFORM_PATTERNS[platform as keyof typeof this.PLATFORM_PATTERNS];
      if (platformConfig && !platformConfig.validateUrl(url)) {
        return {
          id: '',
          url,
          platform,
          isActive: false,
          error: 'Invalid platform URL format',
          scannedAt: new Date().toISOString()
        };
      }

      // Perform HTTP request to check content status
      const response = await this.makeHttpRequest(url);
      
      const isActive = await this.determineContentStatus(response, platform, url);
      
      return {
        id: '',
        url,
        platform,
        isActive,
        statusCode: response.status,
        scannedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error(`Error scanning content: ${url}`, error);
      return {
        id: '',
        url,
        platform,
        isActive: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        scannedAt: new Date().toISOString()
      };
    }
  }

  // Scan all active content in batches
  async scanAllActiveContent(): Promise<ScanStats> {
    console.log('Starting content scan...');
    
    try {
      // Get all active content that needs scanning
      const { data: activeContent, error } = await supabase
        .from('reported_content')
        .select('id, url, platform, content_status, last_scanned_at')
        .eq('content_status', 'active')
        .order('last_scanned_at', { ascending: true, nullsFirst: true })
        .limit(100); // Limit to prevent overwhelming the system

      if (error) {
        throw new Error(`Failed to fetch active content: ${error.message}`);
      }

      if (!activeContent || activeContent.length === 0) {
        console.log('No active content to scan');
        return {
          totalScanned: 0,
          activeCount: 0,
          removedCount: 0,
          errorCount: 0,
          lastScanTime: new Date().toISOString()
        };
      }

      console.log(`Scanning ${activeContent.length} active content items...`);

      const results: ContentScanResult[] = [];
      const updatePromises: Promise<any>[] = [];

      // Process in batches
      for (let i = 0; i < activeContent.length; i += this.SCAN_BATCH_SIZE) {
        const batch = activeContent.slice(i, i + this.SCAN_BATCH_SIZE);
        
        const batchPromises = batch.map(async (content) => {
          const result = await this.checkContentStatus(content.url, content.platform);
          result.id = content.id;
          return result;
        });

        const batchResults = await Promise.allSettled(batchPromises);
        
        batchResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            results.push(result.value);
          } else {
            console.error(`Failed to scan content ${batch[index].id}:`, result.reason);
            results.push({
              id: batch[index].id,
              url: batch[index].url,
              platform: batch[index].platform,
              isActive: false,
              error: result.reason?.message || 'Scan failed',
              scannedAt: new Date().toISOString()
            });
          }
        });

        // Add delay between batches to be respectful to external servers
        if (i + this.SCAN_BATCH_SIZE < activeContent.length) {
          await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
        }
      }

      // Update database with scan results
      const stats = await this.updateContentStatus(results);

      console.log('Content scan completed:', stats);
      return stats;

    } catch (error) {
      console.error('Error during content scan:', error);
      throw error;
    }
  }

  // Update content status in database based on scan results
  private async updateContentStatus(results: ContentScanResult[]): Promise<ScanStats> {
    const stats: ScanStats = {
      totalScanned: results.length,
      activeCount: 0,
      removedCount: 0,
      errorCount: 0,
      lastScanTime: new Date().toISOString()
    };

    const updatePromises = results.map(async (result) => {
      try {
        let newStatus = result.isActive ? 'active' : 'deleted';
        if (result.error) {
          stats.errorCount++;
          newStatus = 'unknown'; // Keep as unknown if there was an error
        } else if (result.isActive) {
          stats.activeCount++;
        } else {
          stats.removedCount++;
        }

        const { error } = await supabase
          .from('reported_content')
          .update({
            content_status: newStatus,
            last_scanned_at: result.scannedAt,
            scan_error: result.error || null
          })
          .eq('id', result.id);

        if (error) {
          console.error(`Failed to update content ${result.id}:`, error);
        }
      } catch (error) {
        console.error(`Error updating content ${result.id}:`, error);
      }
    });

    await Promise.allSettled(updatePromises);

    // Log scan activity
    await this.logScanActivity(stats);

    return stats;
  }

  // Log scan activity for monitoring
  private async logScanActivity(stats: ScanStats): Promise<void> {
    try {
      await supabase
        .from('activity_logs')
        .insert({
          action: 'content_scan',
          details: {
            stats,
            timestamp: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        });
    } catch (error) {
      console.error('Failed to log scan activity:', error);
    }
  }

  // Make HTTP request with proper headers and timeout
  private async makeHttpRequest(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.REQUEST_TIMEOUT);

    try {
      const response = await fetch(url, {
        method: 'HEAD', // Use HEAD to avoid downloading content
        headers: {
          'User-Agent': this.USER_AGENT,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        signal: controller.signal,
        redirect: 'follow'
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // Determine if content is still active based on response
  private async determineContentStatus(response: Response, platform: string, url: string): Promise<boolean> {
    // Content is considered active if:
    // 1. Status code is 200 (OK) AND content analysis shows it's available
    // 2. Status code is 301/302 (redirects - content moved but still exists)
    // 3. Platform-specific status codes that indicate content exists
    
    const activeStatusCodes = [200, 301, 302];
    
    // If status code is not in active range, content is definitely unavailable
    if (!activeStatusCodes.includes(response.status)) {
      return false;
    }

    // For 200 status codes, we need to analyze the content for platform-specific patterns
    if (response.status === 200) {
      return await this.analyzeContentAvailability(response, platform, url);
    }

    // For redirects, consider active (content moved but exists)
    return true;
  }

  // Analyze content to determine if it's actually available
  private async analyzeContentAvailability(response: Response, platform: string, url: string): Promise<boolean> {
    try {
      // Get the content text for analysis
      const content = await response.text();
      
      // Platform-specific content analysis
      switch (platform) {
        case 'facebook':
          return this.analyzeFacebookContent(content, url);
        
        case 'twitter':
        case 'x':
          return this.analyzeTwitterContent(content, url);
        
        case 'instagram':
          return this.analyzeInstagramContent(content, url);
        
        case 'youtube':
          return this.analyzeYouTubeContent(content, url);
        
        case 'tiktok':
          return this.analyzeTikTokContent(content, url);
        
        case 'linkedin':
          return this.analyzeLinkedInContent(content, url);
        
        case 'reddit':
          return this.analyzeRedditContent(content, url);
        
        default:
          // Default: consider active if status is 200 and no obvious error patterns
          return this.analyzeGenericContent(content);
      }
    } catch (error) {
      console.error('Error analyzing content:', error);
      // If we can't analyze content, assume it's active (conservative approach)
      return true;
    }
  }

  // Facebook-specific content analysis
  private analyzeFacebookContent(content: string, url: string): boolean {
    // Check for Facebook-specific unavailable content patterns
    const unavailablePatterns = [
      /This content isn't available right now/i,
      /This content is no longer available/i,
      /Sorry, this page isn't available/i,
      /This page is no longer available/i,
      /This account has been suspended/i,
      /Account Suspended/i,
      /This account is no longer available/i,
      /This profile is private/i,
      /Private Account/i,
      /This content is private/i,
      /This content has been deleted/i,
      /Content Removed/i,
      /This page has been deleted/i,
      /Page Removed/i,
      /This account has been deleted/i,
      /Account Removed/i,
      /This profile has been deleted/i,
      /Profile Removed/i,
      /temporarily unavailable/i,
      /Temporarily Unavailable/i,
      /access restricted/i,
      /Access Restricted/i,
      /content blocked/i,
      /Content Blocked/i,
      /profile suspended/i,
      /Profile Suspended/i,
      /page suspended/i,
      /Page Suspended/i,
      /account restricted/i,
      /Account Restricted/i,
      /content removed/i,
      /Content Removed/i,
      /page removed/i,
      /Page Removed/i,
      /account removed/i,
      /Account Removed/i,
      /profile removed/i,
      /Profile Removed/i,
      /content deleted/i,
      /Content Deleted/i,
      /page deleted/i,
      /Page Deleted/i,
      /account deleted/i,
      /Account Deleted/i,
      /profile deleted/i,
      /Profile Deleted/i
    ];

    // Check for login required patterns (also indicates content might be unavailable)
    const loginRequiredPatterns = [
      /You must log in to continue/i,
      /Log Into Facebook/i,
      /Log in to Facebook/i
    ];

    // Check for specific error page indicators
    const errorPagePatterns = [
      /CometErrorRoot/i,
      /This content isn't available right now.*When this happens/i
    ];

    // If any unavailable pattern is found, content is not available
    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`Facebook content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    // Check for error page patterns (more specific than generic "Content Not Found")
    for (const pattern of errorPagePatterns) {
      if (pattern.test(content)) {
        console.log(`Facebook error page detected: ${pattern.source}`);
        return false;
      }
    }

    // If login is required, we can't determine availability, so assume it's available
    // (conservative approach - don't mark as deleted just because login is required)
    for (const pattern of loginRequiredPatterns) {
      if (pattern.test(content)) {
        console.log(`Facebook login required detected: ${pattern.source}`);
        return true; // Assume available but requires login
      }
    }

    // Check for positive indicators that content is available
    const availablePatterns = [
      /window\.__INITIAL_STATE__/i,
      /profile.*timeline/i,
      /posts.*timeline/i,
      /Facebook.*Welcome/i,
      /Sign up for Facebook/i
    ];

    // If we find positive indicators, content is likely available
    for (const pattern of availablePatterns) {
      if (pattern.test(content)) {
        console.log(`Facebook content available indicator: ${pattern.source}`);
        return true;
      }
    }

    // If no patterns found, assume content is available (conservative approach)
    return true;
  }

  // Twitter/X-specific content analysis
  private analyzeTwitterContent(content: string, url: string): boolean {
    const unavailablePatterns = [
      /This Tweet is unavailable/i,
      /Tweet unavailable/i,
      /This account has been suspended/i,
      /Account suspended/i,
      /This account no longer exists/i,
      /Account no longer exists/i,
      /This Tweet has been deleted/i,
      /Tweet deleted/i,
      /This Tweet is from a suspended account/i,
      /Tweet from suspended account/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`Twitter content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // Instagram-specific content analysis
  private analyzeInstagramContent(content: string, url: string): boolean {
    const unavailablePatterns = [
      /Sorry, this page isn't available/i,
      /Page not available/i,
      /This account is private/i,
      /Account is private/i,
      /This account has been suspended/i,
      /Account suspended/i,
      /This account no longer exists/i,
      /Account no longer exists/i,
      /This post has been deleted/i,
      /Post deleted/i,
      /This post is no longer available/i,
      /Post no longer available/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`Instagram content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // YouTube-specific content analysis
  private analyzeYouTubeContent(content: string, url: string): boolean {
    const unavailablePatterns = [
      /This video is unavailable/i,
      /Video unavailable/i,
      /This video has been removed/i,
      /Video removed/i,
      /This video is private/i,
      /Video is private/i,
      /This video is no longer available/i,
      /Video no longer available/i,
      /This channel has been terminated/i,
      /Channel terminated/i,
      /This channel has been suspended/i,
      /Channel suspended/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`YouTube content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // TikTok-specific content analysis
  private analyzeTikTokContent(content: string, url: string): boolean {
    const unavailablePatterns = [
      /This video is unavailable/i,
      /Video unavailable/i,
      /This video has been removed/i,
      /Video removed/i,
      /This video is private/i,
      /Video is private/i,
      /This video is no longer available/i,
      /Video no longer available/i,
      /This account has been suspended/i,
      /Account suspended/i,
      /This account no longer exists/i,
      /Account no longer exists/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`TikTok content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // LinkedIn-specific content analysis
  private analyzeLinkedInContent(content: string, url: string): boolean {
    const unavailablePatterns = [
      /This post is no longer available/i,
      /Post no longer available/i,
      /This post has been deleted/i,
      /Post deleted/i,
      /This post is private/i,
      /Post is private/i,
      /This account has been suspended/i,
      /Account suspended/i,
      /This account no longer exists/i,
      /Account no longer exists/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`LinkedIn content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // Reddit-specific content analysis
  private analyzeRedditContent(content: string, url: string): boolean {
    const unavailablePatterns = [
      /This post has been deleted/i,
      /Post deleted/i,
      /This post is no longer available/i,
      /Post no longer available/i,
      /This post has been removed/i,
      /Post removed/i,
      /This post is private/i,
      /Post is private/i,
      /This subreddit has been banned/i,
      /Subreddit banned/i,
      /This subreddit is private/i,
      /Subreddit is private/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`Reddit content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // Generic content analysis for unknown platforms
  private analyzeGenericContent(content: string): boolean {
    const unavailablePatterns = [
      /not found/i,
      /not available/i,
      /no longer available/i,
      /has been deleted/i,
      /has been removed/i,
      /is private/i,
      /has been suspended/i,
      /no longer exists/i,
      /temporarily unavailable/i,
      /access restricted/i,
      /content blocked/i
    ];

    for (const pattern of unavailablePatterns) {
      if (pattern.test(content)) {
        console.log(`Generic content unavailable detected: ${pattern.source}`);
        return false;
      }
    }

    return true;
  }

  // URL validation methods
  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private isValidFacebookUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.facebook.domains.some(domain => 
      url.includes(domain) && (url.includes('/posts/') || url.includes('/story.php'))
    );
  }

  private isValidTwitterUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.twitter.domains.some(domain => 
      url.includes(domain) && url.includes('/status/')
    );
  }

  private isValidInstagramUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.instagram.domains.some(domain => 
      url.includes(domain) && url.includes('/p/')
    );
  }

  private isValidTikTokUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.tiktok.domains.some(domain => 
      url.includes(domain) && url.includes('/video/')
    );
  }

  private isValidYouTubeUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.youtube.domains.some(domain => 
      url.includes(domain) && (url.includes('watch?v=') || url.includes('/shorts/'))
    );
  }

  private isValidLinkedInUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.linkedin.domains.some(domain => 
      url.includes(domain) && url.includes('/posts/')
    );
  }

  private isValidRedditUrl(url: string): boolean {
    return this.PLATFORM_PATTERNS.reddit.domains.some(domain => 
      url.includes(domain) && url.includes('/comments/')
    );
  }
}

// Export singleton instance
export const contentScanner = new ContentScanner();

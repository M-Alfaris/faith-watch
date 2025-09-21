// Security utilities for IP limiting and reCAPTCHA

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class SecurityManager {
  private rateLimitStore: Map<string, RateLimitEntry> = new Map();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor() {
    this.windowMs = parseInt(import.meta.env.VITE_RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
    this.maxRequests = parseInt(import.meta.env.VITE_RATE_LIMIT_MAX_REQUESTS || '10');
  }

  // Get client IP (simplified - in production, use proper IP detection)
  private getClientIP(): string {
    // This is a simplified approach. In production, you'd get the real IP
    // For now, we'll use a combination of user agent and timestamp as a proxy
    const userAgent = navigator.userAgent;
    const timestamp = Math.floor(Date.now() / (1000 * 60 * 60)); // Hour-based grouping
    return btoa(userAgent + timestamp).substring(0, 16);
  }

  // Check if IP is rate limited
  isRateLimited(): boolean {
    const ip = this.getClientIP();
    const now = Date.now();
    const entry = this.rateLimitStore.get(ip);

    if (!entry) {
      this.rateLimitStore.set(ip, { count: 1, resetTime: now + this.windowMs });
      return false;
    }

    if (now > entry.resetTime) {
      // Reset the counter
      this.rateLimitStore.set(ip, { count: 1, resetTime: now + this.windowMs });
      return false;
    }

    if (entry.count >= this.maxRequests) {
      return true;
    }

    entry.count++;
    return false;
  }

  // Get remaining requests for current IP
  getRemainingRequests(): number {
    const ip = this.getClientIP();
    const entry = this.rateLimitStore.get(ip);
    
    if (!entry) {
      return this.maxRequests;
    }

    const now = Date.now();
    if (now > entry.resetTime) {
      return this.maxRequests;
    }

    return Math.max(0, this.maxRequests - entry.count);
  }

  // Get time until rate limit resets
  getTimeUntilReset(): number {
    const ip = this.getClientIP();
    const entry = this.rateLimitStore.get(ip);
    
    if (!entry) {
      return 0;
    }

    const now = Date.now();
    return Math.max(0, entry.resetTime - now);
  }

  // Clean up expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [ip, entry] of this.rateLimitStore.entries()) {
      if (now > entry.resetTime) {
        this.rateLimitStore.delete(ip);
      }
    }
  }
}

// reCAPTCHA utilities
export class RecaptchaManager {
  private siteKey: string;

  constructor() {
    this.siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '';
  }

  // Load reCAPTCHA script
  async loadRecaptcha(): Promise<void> {
    if (typeof window === 'undefined' || !this.siteKey) return;

    return new Promise((resolve, reject) => {
      if (window.grecaptcha) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${this.siteKey}`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load reCAPTCHA'));
      
      document.head.appendChild(script);
    });
  }

  // Execute reCAPTCHA
  async executeRecaptcha(): Promise<string> {
    if (!this.siteKey || typeof window === 'undefined') {
      throw new Error('reCAPTCHA not configured');
    }

    await this.loadRecaptcha();

    return new Promise((resolve, reject) => {
      window.grecaptcha.ready(() => {
        window.grecaptcha.execute(this.siteKey, { action: 'submit_report' })
          .then((token: string) => resolve(token))
          .catch((error: any) => reject(error));
      });
    });
  }
}

// Global instances
export const securityManager = new SecurityManager();
export const recaptchaManager = new RecaptchaManager();

// Cleanup rate limit store every 5 minutes
setInterval(() => {
  securityManager.cleanup();
}, 5 * 60 * 1000);

// Type declarations for reCAPTCHA
declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

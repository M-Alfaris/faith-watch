// Rate Limiting Utility for Faith Watch
// Implements token bucket algorithm for API abuse prevention

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  blockDurationMs: number;
}

interface RateLimitEntry {
  tokens: number;
  lastRefill: number;
  blockedUntil?: number;
}

class RateLimiter {
  private buckets = new Map<string, RateLimitEntry>();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  // Check if request is allowed
  isAllowed(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const entry = this.buckets.get(identifier) || this.createNewEntry();
    
    // Check if currently blocked
    if (entry.blockedUntil && now < entry.blockedUntil) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: entry.blockedUntil
      };
    }

    // Refill tokens based on time passed
    this.refillTokens(entry, now);

    // Check if request is allowed
    if (entry.tokens >= 1) {
      entry.tokens -= 1;
      this.buckets.set(identifier, entry);
      
      return {
        allowed: true,
        remaining: entry.tokens,
        resetTime: now + this.config.windowMs
      };
    } else {
      // Block the identifier
      entry.blockedUntil = now + this.config.blockDurationMs;
      this.buckets.set(identifier, entry);
      
      return {
        allowed: false,
        remaining: 0,
        resetTime: entry.blockedUntil
      };
    }
  }

  private createNewEntry(): RateLimitEntry {
    return {
      tokens: this.config.maxRequests,
      lastRefill: Date.now()
    };
  }

  private refillTokens(entry: RateLimitEntry, now: number): void {
    const timePassed = now - entry.lastRefill;
    const tokensToAdd = Math.floor(timePassed / this.config.windowMs) * this.config.maxRequests;
    
    if (tokensToAdd > 0) {
      entry.tokens = Math.min(this.config.maxRequests, entry.tokens + tokensToAdd);
      entry.lastRefill = now;
    }
  }

  // Get current status for an identifier
  getStatus(identifier: string): { tokens: number; blocked: boolean; blockedUntil?: number } {
    const entry = this.buckets.get(identifier);
    if (!entry) {
      return { tokens: this.config.maxRequests, blocked: false };
    }

    const now = Date.now();
    this.refillTokens(entry, now);

    return {
      tokens: entry.tokens,
      blocked: !!(entry.blockedUntil && now < entry.blockedUntil),
      blockedUntil: entry.blockedUntil
    };
  }

  // Clean up old entries
  cleanup(): void {
    const now = Date.now();
    const maxAge = this.config.windowMs * 2; // Keep entries for 2 windows
    
    for (const [identifier, entry] of this.buckets.entries()) {
      if (now - entry.lastRefill > maxAge) {
        this.buckets.delete(identifier);
      }
    }
  }
}

// Predefined rate limit configurations
export const RATE_LIMITS = {
  // General API requests
  API: {
    maxRequests: 100,
    windowMs: 15 * 60 * 1000, // 15 minutes
    blockDurationMs: 5 * 60 * 1000 // 5 minutes
  },
  
  // Report submissions
  REPORTS: {
    maxRequests: 10,
    windowMs: 60 * 1000, // 1 minute
    blockDurationMs: 10 * 60 * 1000 // 10 minutes
  },
  
  // Content fetching
  CONTENT: {
    maxRequests: 50,
    windowMs: 60 * 1000, // 1 minute
    blockDurationMs: 2 * 60 * 1000 // 2 minutes
  },
  
  // Admin operations
  ADMIN: {
    maxRequests: 200,
    windowMs: 60 * 1000, // 1 minute
    blockDurationMs: 1 * 60 * 1000 // 1 minute
  }
} as const;

// Create rate limiter instances
export const apiRateLimiter = new RateLimiter(RATE_LIMITS.API);
export const reportRateLimiter = new RateLimiter(RATE_LIMITS.REPORTS);
export const contentRateLimiter = new RateLimiter(RATE_LIMITS.CONTENT);
export const adminRateLimiter = new RateLimiter(RATE_LIMITS.ADMIN);

// Cleanup old entries every 5 minutes
setInterval(() => {
  apiRateLimiter.cleanup();
  reportRateLimiter.cleanup();
  contentRateLimiter.cleanup();
  adminRateLimiter.cleanup();
}, 5 * 60 * 1000);

// Helper function to get client identifier
export function getClientIdentifier(request: Request): string {
  // Try to get IP from various headers
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  
  const ip = forwarded?.split(',')[0] || realIp || cfConnectingIp || 'unknown';
  
  // Add user agent for additional uniqueness
  const userAgent = request.headers.get('user-agent') || 'unknown';
  
  return `${ip}-${userAgent.slice(0, 50)}`;
}

// Rate limit middleware for API routes
export function withRateLimit(limiter: RateLimiter, identifier?: string) {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const clientId = identifier || getClientIdentifier(args[0] as Request);
      const result = limiter.isAllowed(clientId);
      
      if (!result.allowed) {
        throw new Error(`Rate limit exceeded. Try again in ${Math.ceil((result.resetTime - Date.now()) / 1000)} seconds.`);
      }
      
      return originalMethod.apply(this, args);
    };
    
    return descriptor;
  };
}

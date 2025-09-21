// Site configuration loader and type definitions
import yaml from 'js-yaml';

// Type definitions for site configuration
export interface SiteConfig {
  site: {
    name: string;
    title: string;
    tagline: string;
    description: string;
    url: string;
    logo: string;
    favicon: string;
    version: string;
  };
  contact: {
    email: string;
    support_email: string;
    admin_email: string;
    twitter: string;
    github: string;
  };
  seo: {
    meta_title: string;
    meta_description: string;
    meta_keywords: string;
    og_title: string;
    og_description: string;
    og_image: string;
    og_type: string;
    og_site_name: string;
    twitter_card: string;
    twitter_site: string;
    twitter_creator: string;
    twitter_title: string;
    twitter_description: string;
    twitter_image: string;
    canonical_url: string;
    robots: string;
    google_site_verification: string;
    bing_site_verification: string;
    structured_data: {
      organization: {
        name: string;
        url: string;
        logo: string;
        description: string;
        founding_date: string;
        contact_point: {
          contact_type: string;
          email: string;
        };
        same_as: string[];
      };
    };
  };
  indexing: {
    allow_indexing: string[];
    disallow_indexing: string[];
    sitemap: {
      enabled: boolean;
      url: string;
      changefreq: string;
      priority: number;
    };
    robots_txt: {
      enabled: boolean;
      user_agents: string[];
    };
  };
  content: {
    supported_platforms: string[];
    content_types: string[];
    violation_categories: string[];
    supported_languages: string[];
  };
  security: {
    rate_limiting: {
      enabled: boolean;
      max_requests_per_minute: number;
      max_requests_per_hour: number;
      max_requests_per_day: number;
    };
    content_scanning: {
      enabled: boolean;
      scan_interval_hours: number;
      batch_size: number;
      timeout_seconds: number;
    };
    data_retention: {
      reports_retention_days: number;
      logs_retention_days: number;
      error_reports_retention_days: number;
    };
    privacy: {
      collect_ip_addresses: boolean;
      anonymize_ip_addresses: boolean;
      cookie_consent_required: boolean;
      gdpr_compliant: boolean;
    };
  };
  analytics: {
    google_analytics: {
      enabled: boolean;
      tracking_id: string;
      gtag_id: string;
    };
    error_monitoring: {
      enabled: boolean;
      log_level: string;
      report_errors: boolean;
    };
    performance_monitoring: {
      enabled: boolean;
      track_page_views: boolean;
      track_user_interactions: boolean;
    };
  };
  payments: {
    stripe: {
      enabled: boolean;
      public_key: string;
      secret_key: string;
      webhook_secret: string;
    };
    donation_amounts: number[];
    currency: string;
    currency_symbol: string;
  };
  database: {
    supabase: {
      url: string;
      anon_key: string;
      service_role_key: string;
    };
    connection: {
      max_connections: number;
      connection_timeout: number;
      query_timeout: number;
    };
  };
  email: {
    smtp: {
      host: string;
      port: number;
      secure: boolean;
      auth: {
        user: string;
        pass: string;
      };
    };
    templates: {
      welcome: string;
      password_reset: string;
      report_confirmation: string;
      admin_notification: string;
    };
  };
  social_media: {
    platforms: {
      facebook: {
        enabled: boolean;
        app_id: string;
        app_secret: string;
      };
      twitter: {
        enabled: boolean;
        api_key: string;
        api_secret: string;
        bearer_token: string;
      };
      instagram: {
        enabled: boolean;
        app_id: string;
        app_secret: string;
      };
    };
  };
  legal: {
    terms_of_service: {
      version: string;
      last_updated: string;
      url: string;
    };
    privacy_policy: {
      version: string;
      last_updated: string;
      url: string;
    };
    cookie_policy: {
      version: string;
      last_updated: string;
      url: string;
    };
    compliance: {
      gdpr: boolean;
      ccpa: boolean;
      coppa: boolean;
    };
  };
  development: {
    environment: string;
    debug: {
      enabled: boolean;
      log_level: string;
      show_errors: boolean;
    };
    features: {
      content_scanning: boolean;
      real_time_notifications: boolean;
      advanced_analytics: boolean;
      beta_features: boolean;
    };
  };
  maintenance: {
    enabled: boolean;
    message: string;
    allowed_ips: string[];
  };
}

// Configuration loader class
class SiteConfigLoader {
  private static instance: SiteConfigLoader;
  private config: SiteConfig | null = null;

  private constructor() {}

  public static getInstance(): SiteConfigLoader {
    if (!SiteConfigLoader.instance) {
      SiteConfigLoader.instance = new SiteConfigLoader();
    }
    return SiteConfigLoader.instance;
  }

  public loadConfig(): SiteConfig {
    if (this.config) {
      return this.config;
    }

    try {
      // In browser environment, use default config and override with environment variables
      this.config = this.getDefaultConfig();
      this.overrideWithEnvVars();
      
      return this.config;
    } catch (error) {
      console.warn('Failed to load site config, using defaults:', error);
      this.config = this.getDefaultConfig();
      return this.config;
    }
  }

  private overrideWithEnvVars(): void {
    if (!this.config) return;

    // Override with environment variables
    this.config.database.supabase.url = process.env.VITE_SUPABASE_URL || this.config.database.supabase.url;
    this.config.database.supabase.anon_key = process.env.VITE_SUPABASE_ANON_KEY || this.config.database.supabase.anon_key;
    
    this.config.payments.stripe.public_key = process.env.VITE_STRIPE_PUBLIC_KEY || this.config.payments.stripe.public_key;
    this.config.payments.stripe.secret_key = process.env.STRIPE_SECRET_KEY || this.config.payments.stripe.secret_key;
    
    this.config.analytics.google_analytics.tracking_id = process.env.VITE_GA_TRACKING_ID || this.config.analytics.google_analytics.tracking_id;
    this.config.seo.google_site_verification = process.env.VITE_GOOGLE_SITE_VERIFICATION || this.config.seo.google_site_verification;
    
    this.config.development.environment = process.env.NODE_ENV || this.config.development.environment;
  }

  private getDefaultConfig(): SiteConfig {
    return {
      site: {
        name: "FaithWatch",
        title: "FaithWatch - Fighting Islamophobia Together",
        tagline: "Standing against anti-Muslim hate speech and discrimination",
        description: "FaithWatch is a community-driven platform dedicated to identifying, reporting, and combating Islamophobic content across social media platforms.",
        url: "https://faithwatch.org",
        logo: "/logo.svg",
        favicon: "/favicon.ico",
        version: "1.0.0"
      },
      contact: {
        email: "admin@faithwatch.org",
        support_email: "support@faithwatch.org",
        admin_email: "admin@faithwatch.org",
        twitter: "@FaithWatchOrg",
        github: "https://github.com/faithwatch/faithwatch"
      },
      seo: {
        meta_title: "FaithWatch - Report Islamophobic Content | Fight Anti-Muslim Hate",
        meta_description: "Report and combat Islamophobic content across social media. Join FaithWatch in creating a safer online environment for Muslims worldwide.",
        meta_keywords: "islamophobia, anti-muslim hate, social media reporting, hate speech, discrimination, muslim rights, online safety",
        og_title: "FaithWatch - Fighting Islamophobia Together",
        og_description: "Join our community in identifying and reporting Islamophobic content across social media platforms.",
        og_image: "/og-image.jpg",
        og_type: "website",
        og_site_name: "FaithWatch",
        twitter_card: "summary_large_image",
        twitter_site: "@FaithWatchOrg",
        twitter_creator: "@FaithWatchOrg",
        twitter_title: "FaithWatch - Fighting Islamophobia Together",
        twitter_description: "Report and combat Islamophobic content across social media platforms.",
        twitter_image: "/twitter-image.jpg",
        canonical_url: "https://faithwatch.org",
        robots: "index, follow",
        google_site_verification: "",
        bing_site_verification: "",
        structured_data: {
          organization: {
            name: "FaithWatch",
            url: "https://faithwatch.org",
            logo: "https://faithwatch.org/logo.svg",
            description: "Community-driven platform fighting Islamophobia online",
            founding_date: "2024",
            contact_point: {
              contact_type: "Customer Service",
              email: "support@faithwatch.org"
            },
            same_as: [
              "https://twitter.com/FaithWatchOrg",
              "https://github.com/faithwatch/faithwatch"
            ]
          }
        }
      },
      indexing: {
        allow_indexing: ["/", "/about", "/standards", "/donate", "/privacy", "/terms"],
        disallow_indexing: ["/admin", "/dashboard", "/login", "/signup", "/forgot-password", "/reset-password", "/profile", "/settings", "/api", "/submit"],
        sitemap: {
          enabled: true,
          url: "https://faithwatch.org/sitemap.xml",
          changefreq: "weekly",
          priority: 0.8
        },
        robots_txt: {
          enabled: true,
          user_agents: [
            "User-agent: *",
            "Allow: /",
            "Disallow: /admin",
            "Disallow: /dashboard",
            "Disallow: /api",
            "Disallow: /submit",
            "Sitemap: https://faithwatch.org/sitemap.xml"
          ]
        }
      },
      content: {
        supported_platforms: ["Facebook", "Instagram", "X (Twitter)", "TikTok", "LinkedIn", "YouTube", "Reddit", "Other"],
        content_types: ["Profile/Page", "Post", "Comment", "Video", "Image", "Story", "Reel", "Tweet", "Other"],
        violation_categories: ["Religious Hate Speech", "Islamophobic Stereotypes", "Anti-Muslim Discrimination", "Violent Threats", "Misinformation about Islam", "Cultural Appropriation/Mockery", "Other"],
        supported_languages: ["English", "Arabic", "Chinese (Mandarin)", "Spanish", "French", "German", "Malay", "Korean", "Japanese", "Hindi", "Urdu", "Turkish", "Indonesian", "Portuguese", "Russian", "Italian", "Dutch"]
      },
      security: {
        rate_limiting: {
          enabled: true,
          max_requests_per_minute: 10,
          max_requests_per_hour: 100,
          max_requests_per_day: 1000
        },
        content_scanning: {
          enabled: true,
          scan_interval_hours: 24,
          batch_size: 50,
          timeout_seconds: 10
        },
        data_retention: {
          reports_retention_days: 365,
          logs_retention_days: 90,
          error_reports_retention_days: 30
        },
        privacy: {
          collect_ip_addresses: true,
          anonymize_ip_addresses: true,
          cookie_consent_required: true,
          gdpr_compliant: true
        }
      },
      analytics: {
        google_analytics: {
          enabled: false,
          tracking_id: "",
          gtag_id: ""
        },
        error_monitoring: {
          enabled: true,
          log_level: "error",
          report_errors: true
        },
        performance_monitoring: {
          enabled: true,
          track_page_views: true,
          track_user_interactions: true
        }
      },
      payments: {
        stripe: {
          enabled: true,
          public_key: "",
          secret_key: "",
          webhook_secret: ""
        },
        donation_amounts: [5, 10, 25, 50, 100, 250, 500, 1000],
        currency: "USD",
        currency_symbol: "$"
      },
      database: {
        supabase: {
          url: "https://cbbbkbapvfpdlbnmiwue.supabase.co",
          anon_key: "",
          service_role_key: ""
        },
        connection: {
          max_connections: 20,
          connection_timeout: 30000,
          query_timeout: 10000
        }
      },
      email: {
        smtp: {
          host: "smtp.gmail.com",
          port: 587,
          secure: false,
          auth: {
            user: "",
            pass: ""
          }
        },
        templates: {
          welcome: "welcome.html",
          password_reset: "password-reset.html",
          report_confirmation: "report-confirmation.html",
          admin_notification: "admin-notification.html"
        }
      },
      social_media: {
        platforms: {
          facebook: {
            enabled: true,
            app_id: "",
            app_secret: ""
          },
          twitter: {
            enabled: true,
            api_key: "",
            api_secret: "",
            bearer_token: ""
          },
          instagram: {
            enabled: true,
            app_id: "",
            app_secret: ""
          }
        }
      },
      legal: {
        terms_of_service: {
          version: "1.0",
          last_updated: "2024-01-01",
          url: "https://faithwatch.org/terms"
        },
        privacy_policy: {
          version: "1.0",
          last_updated: "2024-01-01",
          url: "https://faithwatch.org/privacy"
        },
        cookie_policy: {
          version: "1.0",
          last_updated: "2024-01-01",
          url: "https://faithwatch.org/cookies"
        },
        compliance: {
          gdpr: true,
          ccpa: true,
          coppa: false
        }
      },
      development: {
        environment: "development",
        debug: {
          enabled: true,
          log_level: "debug",
          show_errors: true
        },
        features: {
          content_scanning: true,
          real_time_notifications: true,
          advanced_analytics: false,
          beta_features: false
        }
      },
      maintenance: {
        enabled: false,
        message: "We're currently performing scheduled maintenance. Please check back soon.",
        allowed_ips: ["127.0.0.1", "::1"]
      }
    };
  }

  public getConfig(): SiteConfig {
    if (!this.config) {
      return this.loadConfig();
    }
    return this.config;
  }

  public reloadConfig(): SiteConfig {
    this.config = null;
    return this.loadConfig();
  }
}

// Export singleton instance
export const siteConfig = SiteConfigLoader.getInstance();

// Export types and utilities
export type { SiteConfig };
export { SiteConfigLoader };

// Utility functions
export const getSiteConfig = (): SiteConfig => siteConfig.getConfig();
export const reloadSiteConfig = (): SiteConfig => siteConfig.reloadConfig();

// Helper functions for common config access
export const getSiteInfo = () => getSiteConfig().site;
export const getSEOConfig = () => getSiteConfig().seo;
export const getSecurityConfig = () => getSiteConfig().security;
export const getContentConfig = () => getSiteConfig().content;
export const getAnalyticsConfig = () => getSiteConfig().analytics;
export const getPaymentConfig = () => getSiteConfig().payments;
export const getDatabaseConfig = () => getSiteConfig().database;
export const getEmailConfig = () => getSiteConfig().email;
export const getSocialMediaConfig = () => getSiteConfig().social_media;
export const getLegalConfig = () => getSiteConfig().legal;
export const getDevelopmentConfig = () => getSiteConfig().development;
export const getMaintenanceConfig = () => getSiteConfig().maintenance;

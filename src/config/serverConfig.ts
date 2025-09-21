// Server-side configuration loader for Node.js environments
import { readFileSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { SiteConfig } from './siteConfig';

// Server-side configuration loader class
class ServerConfigLoader {
  private static instance: ServerConfigLoader;
  private config: SiteConfig | null = null;

  private constructor() {}

  public static getInstance(): ServerConfigLoader {
    if (!ServerConfigLoader.instance) {
      ServerConfigLoader.instance = new ServerConfigLoader();
    }
    return ServerConfigLoader.instance;
  }

  public loadConfig(): SiteConfig {
    if (this.config) {
      return this.config;
    }

    try {
      // Load from YAML file in server environment
      const configPath = join(process.cwd(), 'config', 'site.yaml');
      const configFile = readFileSync(configPath, 'utf8');
      this.config = yaml.load(configFile) as SiteConfig;
      
      // Override with environment variables where applicable
      this.overrideWithEnvVars();
      
      return this.config;
    } catch (error) {
      console.warn('Failed to load site config from file, using defaults:', error);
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
    // Same default config as in siteConfig.ts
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
export const serverConfig = ServerConfigLoader.getInstance();

// Export types and utilities
export type { SiteConfig };
export { ServerConfigLoader };

// Utility functions for common config access
export const getServerConfig = (): SiteConfig => serverConfig.getConfig();
export const reloadServerConfig = (): SiteConfig => serverConfig.reloadConfig();

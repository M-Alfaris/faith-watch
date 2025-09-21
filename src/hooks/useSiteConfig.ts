// React hook for accessing site configuration
import { useState, useEffect } from 'react';
import { getSiteConfig, type SiteConfig } from '@/config/siteConfig';

export function useSiteConfig() {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const siteConfig = getSiteConfig();
      setConfig(siteConfig);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load site configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    config,
    loading,
    error,
    reload: () => {
      setLoading(true);
      try {
        const siteConfig = getSiteConfig();
        setConfig(siteConfig);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to reload site configuration');
      } finally {
        setLoading(false);
      }
    }
  };
}

// Specific hooks for different config sections
export function useSiteInfo() {
  const { config, loading, error } = useSiteConfig();
  return {
    siteInfo: config?.site || null,
    loading,
    error
  };
}

export function useSEOConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    seoConfig: config?.seo || null,
    loading,
    error
  };
}

export function useSecurityConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    securityConfig: config?.security || null,
    loading,
    error
  };
}

export function useContentConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    contentConfig: config?.content || null,
    loading,
    error
  };
}

export function useAnalyticsConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    analyticsConfig: config?.analytics || null,
    loading,
    error
  };
}

export function usePaymentConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    paymentConfig: config?.payments || null,
    loading,
    error
  };
}

export function useDatabaseConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    databaseConfig: config?.database || null,
    loading,
    error
  };
}

export function useEmailConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    emailConfig: config?.email || null,
    loading,
    error
  };
}

export function useSocialMediaConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    socialMediaConfig: config?.social_media || null,
    loading,
    error
  };
}

export function useLegalConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    legalConfig: config?.legal || null,
    loading,
    error
  };
}

export function useDevelopmentConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    developmentConfig: config?.development || null,
    loading,
    error
  };
}

export function useMaintenanceConfig() {
  const { config, loading, error } = useSiteConfig();
  return {
    maintenanceConfig: config?.maintenance || null,
    loading,
    error
  };
}

export function useContactInfo() {
  const { config, loading, error } = useSiteConfig();
  return {
    contactInfo: config?.contact || null,
    loading,
    error
  };
}

export function useMaintenanceMode() {
  const { config, loading, error } = useSiteConfig();
  return {
    isMaintenanceMode: config?.maintenance?.enabled || false,
    maintenanceMessage: config?.maintenance?.message || '',
    allowedIPs: config?.maintenance?.allowed_ips || [],
    loading
  };
}

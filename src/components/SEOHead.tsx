// SEO Head component for managing meta tags
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useSEOConfig } from '@/hooks/useSiteConfig';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  noIndex?: boolean;
  canonicalUrl?: string;
  structuredData?: object;
}

export function SEOHead({
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  noIndex = false,
  canonicalUrl,
  structuredData
}: SEOHeadProps) {
  const { seoConfig, loading, error } = useSEOConfig();

  if (loading || error || !seoConfig) {
    return null;
  }

  // Use provided values or fall back to config defaults
  const metaTitle = title || seoConfig.meta_title;
  const metaDescription = description || seoConfig.meta_description;
  const metaKeywords = keywords || seoConfig.meta_keywords;
  const metaImage = image || seoConfig.og_image;
  const metaUrl = url || seoConfig.canonical_url;
  const canonical = canonicalUrl || seoConfig.canonical_url;

  // Generate structured data
  const defaultStructuredData = seoConfig.structured_data;
  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{metaTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : seoConfig.robots} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonical} />
      
      {/* Google Site Verification */}
      {seoConfig.google_site_verification && (
        <meta name="google-site-verification" content={seoConfig.google_site_verification} />
      )}
      
      {/* Bing Site Verification */}
      {seoConfig.bing_site_verification && (
        <meta name="msvalidate.01" content={seoConfig.bing_site_verification} />
      )}
      
      {/* Open Graph Tags */}
      <meta property="og:title" content={title || seoConfig.og_title} />
      <meta property="og:description" content={description || seoConfig.og_description} />
      <meta property="og:image" content={metaImage} />
      <meta property="og:url" content={metaUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={seoConfig.og_site_name} />
      
      {/* Twitter Card Tags */}
      <meta name="twitter:card" content={seoConfig.twitter_card} />
      <meta name="twitter:site" content={seoConfig.twitter_site} />
      <meta name="twitter:creator" content={seoConfig.twitter_creator} />
      <meta name="twitter:title" content={title || seoConfig.twitter_title} />
      <meta name="twitter:description" content={description || seoConfig.twitter_description} />
      <meta name="twitter:image" content={metaImage} />
      
      {/* Additional Meta Tags */}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#1e40af" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content={seoConfig.og_site_name} />
      
      {/* Favicon */}
      <link rel="icon" type="image/x-icon" href="/favicon.ico" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      
      {/* Structured Data */}
      {finalStructuredData && (
        <script type="application/ld+json">
          {JSON.stringify(finalStructuredData)}
        </script>
      )}
    </Helmet>
  );
}

// Pre-configured SEO components for common pages
export function HomePageSEO() {
  const { seoConfig } = useSEOConfig();
  
  return (
    <SEOHead
      title={seoConfig?.meta_title}
      description={seoConfig?.meta_description}
      keywords={seoConfig?.meta_keywords}
      type="website"
    />
  );
}

export function AboutPageSEO() {
  return (
    <SEOHead
      title="About FaithWatch - Our Mission to Fight Islamophobia"
      description="Learn about FaithWatch's mission to combat Islamophobic content and create a safer online environment for Muslims worldwide."
      keywords="about faithwatch, mission, islamophobia, anti-muslim hate, community"
      type="website"
    />
  );
}

export function StandardsPageSEO() {
  return (
    <SEOHead
      title="Our Standards - FaithWatch Community Guidelines"
      description="Read FaithWatch's community standards and guidelines for reporting Islamophobic content and maintaining a respectful environment."
      keywords="standards, guidelines, community rules, islamophobia reporting, content policy"
      type="website"
    />
  );
}

export function DonatePageSEO() {
  return (
    <SEOHead
      title="Donate to FaithWatch - Support Our Mission"
      description="Support FaithWatch's mission to combat Islamophobia by making a donation. Help us scale our operations and reach more communities."
      keywords="donate, support, faithwatch, islamophobia, funding, charity"
      type="website"
    />
  );
}

export function SubmitPageSEO() {
  return (
    <SEOHead
      title="Submit Report - Report Islamophobic Content"
      description="Submit a report of Islamophobic content found on social media platforms. Help us identify and combat anti-Muslim hate speech."
      keywords="submit report, islamophobia, social media, hate speech, reporting"
      type="website"
      noIndex={true} // Don't index the submit page
    />
  );
}

export function AdminPageSEO() {
  return (
    <SEOHead
      title="Admin Dashboard - FaithWatch"
      description="FaithWatch admin dashboard for managing reports and content."
      noIndex={true} // Don't index admin pages
    />
  );
}

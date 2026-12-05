import React from 'react';
import { Helmet } from 'react-helmet-async';
import type { RouteConfig, SiteConfig } from '../types';
import { SITE_CONFIG } from '../data/routesConfig';

interface SEOProps {
  route: RouteConfig;
  siteConfig?: SiteConfig;
}

export function SEO({ route, siteConfig = SITE_CONFIG }: SEOProps) {
  const siteUrl = siteConfig.siteUrl;
  const canonicalUrl = `${siteUrl}${route.path}`;
  const ogImage = `${siteUrl}/og-image.png`;
  const title = route.title;
  const description = route.description;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      route.jsonLd.softwareApplication,
      route.jsonLd.faqPage,
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: route.h1,
        description: route.description,
        url: canonicalUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: siteConfig.siteName,
          url: siteUrl,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: route.h1,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <Helmet>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content={siteConfig.siteName} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      {siteConfig.twitterHandle && <meta name="twitter:site" content={siteConfig.twitterHandle} />}

      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <meta name="robots" content="index, follow" />
      <meta name="theme-color" content="#1E3A5F" />
    </Helmet>
  );
}

export function StructuredData({ data }: { data: object }) {
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Helmet>
  );
}
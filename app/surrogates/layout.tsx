import { Metadata, Viewport } from "next";
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'Browse Surrogates | Find Your Perfect Match - FindSurrogate',
  description: 'Browse qualified surrogates in the U.S. and Canada. Find your perfect surrogate match with detailed profiles, photos, and backgrounds on FindSurrogate.com.',
  robots: 'index, follow',
  alternates: {
    canonical: 'https://findsurrogate.com/surrogates',
  },
  verification: {
    google: 'rJevwbJOSpG2qHI8V41nTiimrVjnUqK1bujLRiQwxR0',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    title: 'Browse Surrogates | Find Your Perfect Match - FindSurrogate',
    description: 'Explore profiles of trusted surrogates from across the U.S. and Canada. Start your surrogacy journey with FindSurrogate\'s verified directory.',
    url: 'https://findsurrogate.com/surrogates',
    images: [
      {
        url: 'https://findsurrogate.com/images/social-banner.jpg',
        alt: 'Directory of trusted surrogates at FindSurrogate',
      },
    ],
    siteName: 'FindSurrogate',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Surrogate Directory | Find Qualified Surrogates - FindSurrogate',
    description: 'Explore profiles of trusted surrogates from across the U.S. and Canada. Start your surrogacy journey with FindSurrogate\'s verified directory.',
    images: 'https://findsurrogate.com/images/social-banner.jpg',
    site: '@findsurro',
    creator: '@findsurro',
  },
  other: {
    charset: 'UTF-8',
    'preconnect-google-tag-manager': '<link rel="preconnect" href="https://www.googletagmanager.com" />',
    'preconnect-google-analytics': '<link rel="preconnect" href="https://www.google-analytics.com" />',
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function SurrogatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Script
        id="schema-org"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'CollectionPage',
                '@id': 'https://findsurrogate.com/surrogates#webpage',
                url: 'https://findsurrogate.com/surrogates',
                name: 'Browse Surrogates | Find Your Perfect Match',
                description: 'Directory of qualified surrogates available for matching with intended parents across the United States and Canada.',
                isPartOf: { '@id': 'https://findsurrogate.com#website' },
                about: { '@id': 'https://findsurrogate.com#organization' },
                mainEntity: {
                  '@type': 'ItemList',
                  name: 'Surrogate Directory',
                  description: 'List of available surrogates for intended parents',
                  numberOfItems: 'dynamic',
                },
              },
              {
                '@type': 'Organization',
                '@id': 'https://findsurrogate.com#organization',
                name: 'FindSurrogate',
                url: 'https://findsurrogate.com/',
                logo: 'https://findsurrogate.com/images/findsurrogate-logo.webp',
                description: 'FindSurrogate connects intended parents with qualified surrogates and agencies across the United States and Canada.',
                sameAs: [
                  'https://x.com/findsurro',
                  'https://www.facebook.com/findsurrogate1/',
                  'https://www.instagram.com/findsurrogate/',
                ],
                contactPoint: {
                  '@type': 'ContactPoint',
                  email: 'hello@findsurrogate.com',
                  contactType: 'customer service',
                  availableLanguage: ['English'],
                },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://findsurrogate.com/' },
                  { '@type': 'ListItem', position: 2, name: 'Browse Surrogates', item: 'https://findsurrogate.com/surrogates' },
                ],
              },
            ],
          }),
        }}
      />
    </>
  );
}
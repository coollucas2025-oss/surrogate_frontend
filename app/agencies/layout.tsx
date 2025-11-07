import { Metadata, Viewport } from "next";
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'Browse Surrogacy Agencies | Find Trusted Professionals - FindSurrogate',
  description: 'Browse verified surrogacy agencies in the U.S. and Canada. Find trusted professionals to guide your surrogacy journey with FindSurrogate.com.',
  robots: 'index, follow',
  alternates: {
    canonical: 'https://findsurrogate.com/agencies',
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
    title: 'Browse Surrogacy Agencies | Find Trusted Professionals - FindSurrogate',
    description: 'Explore verified surrogacy agencies across the U.S. and Canada. Find experienced professionals to guide your surrogacy journey.',
    url: 'https://findsurrogate.com/agencies',
    images: [
      {
        url: 'https://findsurrogate.com/images/social-banner.jpg',
        alt: 'Directory of trusted surrogacy agencies at FindSurrogate',
      },
    ],
    siteName: 'FindSurrogate',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Surrogacy Agencies Directory | Trusted Professionals - FindSurrogate',
    description: 'Explore verified surrogacy agencies across the U.S. and Canada. Find experienced professionals for your surrogacy journey.',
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

export default function AgenciesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Script
        id="schema-org"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                "@id": "https://findsurrogate.com/agencies#webpage",
                "url": "https://findsurrogate.com/agencies",
                "name": "Browse Surrogacy Agencies | Find Trusted Professionals",
                "description": "Directory of verified surrogacy agencies providing professional surrogacy services across the United States and Canada.",
                "isPartOf": {
                  "@id": "https://findsurrogate.com#website"
                },
                "about": {
                  "@id": "https://findsurrogate.com#organization"
                },
                "mainEntity": {
                  "@type": "ItemList",
                  "name": "Surrogacy Agencies Directory",
                  "description": "List of verified surrogacy agencies and professionals",
                  "numberOfItems": "dynamic"
                }
              },
              {
                "@type": "Organization",
                "@id": "https://findsurrogate.com#organization",
                "name": "FindSurrogate",
                "url": "https://findsurrogate.com/",
                "logo": "https://findsurrogate.com/images/findsurrogate-logo.webp",
                "description": "FindSurrogate connects intended parents with qualified surrogates and agencies across the United States and Canada.",
                "sameAs": [
                  "https://x.com/findsurro",
                  "https://www.facebook.com/findsurrogate1/",
                  "https://www.instagram.com/findsurrogate/"
                ],
                "contactPoint": {
                  "@type": "ContactPoint",
                  "email": "hello@findsurrogate.com",
                  "contactType": "customer service",
                  "availableLanguage": ["English"]
                }
              },
              {
                "@type": "BreadcrumbList",
                "itemListElement": [
                  {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": "https://findsurrogate.com/"
                  },
                  {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Browse Agencies",
                    "item": "https://findsurrogate.com/agencies"
                  }
                ]
              }
            ]
          })
        }}
      />
    </>
  );
}
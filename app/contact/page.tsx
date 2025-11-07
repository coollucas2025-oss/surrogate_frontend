import ContactInfo from "@/components/pages/contact/contact-info";
import { Viewport } from "next";

export const metadata = {
  title: "Contact Us | Get in Touch with FindSurrogate",
  description: "Have questions? Contact FindSurrogate to connect with our team and start your journey safely and confidently.",
  alternates: {
    canonical: "https://findsurrogate.com/contact"
  },
  robots: "index, follow",
  verification: {
    google: "rJevwbJOSpG2qHI8V41nTiimrVjnUqK1bujLRiQwxR0"
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
    other: [
      { rel: "icon", type: "image/png", sizes: "32x32", url: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", url: "/favicon-16x16.png" }
    ]
  },
  openGraph: {
    type: "website",
    title: "Contact FindSurrogate | Surrogacy Support & Questions",
    description: "Get expert guidance on surrogacy. Our team helps intended parents and surrogates navigate their journey safely.",
    url: "https://findsurrogate.com/contact",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "FindSurrogate social banner showing intended parents and surrogates connecting"
      }
    ],
    siteName: "FindSurrogate",
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact FindSurrogate | Get Support",
    description: "Contact our surrogacy experts for guidance and support.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro"
  }
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function Contact() {
  return (
    <>
      <main>
        <ContactInfo />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "ContactPage",
                "@id": "https://findsurrogate.com/contact#webpage",
                "url": "https://findsurrogate.com/contact",
                "name": "Contact FindSurrogate",
                "description": "Contact page for FindSurrogate providing a form to get in touch with surrogacy experts.",
                "isPartOf": {
                  "@id": "https://findsurrogate.com#website"
                },
                "about": {
                  "@id": "https://findsurrogate.com#organization"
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
                    "item": "https://findsurrogate.com"
                  },
                  {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Contact",
                    "item": "https://findsurrogate.com/contact"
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
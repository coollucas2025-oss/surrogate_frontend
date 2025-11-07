import FaqArea from "@/components/pages/faq/faq-area";
import { Metadata, Viewport } from "next";

export const metadata = {
  title: "Independent Surrogacy FAQ | Common Questions Answered",
  description:
    "Get clear answers about independent surrogacy in the U.S. and Canada. Learn about costs, legal steps, timelines, and how intended parents and surrogates can connect directly.",
  alternates: {
    canonical: "https://findsurrogate.com/faqs",
  },
  robots: "index, follow",
  verification: {
    google: "rJevwbJOSpG2qHI8V41nTiimrVjnUqK1bujLRiQwxR0",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
    other: [{ rel: "icon", type: "image/png", sizes: "32x32", url: "/favicon-32x32.png" }],
  },
  openGraph: {
    type: "website",
    title: "Surrogacy FAQ | Common Questions Answered - FindSurrogate",
    description:
      "Get answers to frequently asked questions about surrogacy. Learn about costs, legal requirements, process timeline, and more.",
    url: "https://findsurrogate.com/faqs",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "Surrogacy FAQ page with common questions and answers at FindSurrogate",
      },
    ],
    siteName: "FindSurrogate",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Surrogacy FAQ | Common Questions Answered - FindSurrogate",
    description:
      "Get answers to frequently asked questions about surrogacy. Learn about costs, legal requirements, and process timeline.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function Faq() {
  return (
    <>
      <FaqArea />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "FAQPage",
                "@id": "https://findsurrogate.com/faq#webpage",
                url: "https://findsurrogate.com/faqs",
                name: "Surrogacy FAQ | Common Questions Answered",
                description:
                  "Comprehensive FAQ covering surrogacy costs, legal requirements, process timeline, and guidance for intended parents and surrogates.",
                isPartOf: {
                  "@id": "https://findsurrogate.com#website",
                },
                author: {
                  "@id": "https://findsurrogate.com#organization",
                },
                publisher: {
                  "@id": "https://findsurrogate.com#organization",
                },
                inLanguage: "en-US",
                mainEntity: [
                  {
                    "@type": "Question",
                    name: "What is FindSurrogate.com?",
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: "FindSurrogate.com is an independent platform that connects intended parents and surrogates. We're here to simplify the matching process and provide resources to help our members make informed decisions.",
                    },
                  },
                  {
                    "@type": "Question",
                    name: "Who can use FindSurrogate.com?",
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: "Surrogates, intended parents, and surrogacy agencies are all welcome on FindSurrogate.com. Our goal is to empower everyone to make choices that align with their needs and create a personalized surrogacy journey.",
                    },
                  },
                  {
                    "@type": "Question",
                    name: "Is there a fee for intended parents to join FindSurrogate.com?",
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: "No, there's no fee to join. Fees only apply if you decide to upgrade to a premium membership.",
                    },
                  },
                  {
                    "@type": "Question",
                    name: "How long does it take to find a match?",
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: "It depends! Some members find a match within a few months, but it varies for everyone. Since we're an independent platform, we don't interfere with member communications and can't predict exactly when a match will happen.",
                    },
                  },
                ],
              },
              {
                "@type": "Organization",
                "@id": "https://findsurrogate.com#organization",
                name: "FindSurrogate",
                url: "https://findsurrogate.com/",
                logo: "https://findsurrogate.com/images/findsurrogate-logo.webp",
                description:
                  "FindSurrogate connects intended parents with qualified surrogates and agencies across the United States and Canada.",
                sameAs: [
                  "https://x.com/findsurro",
                  "https://www.facebook.com/findsurrogate1/",
                  "https://www.instagram.com/findsurrogate/",
                ],
                contactPoint: {
                  "@type": "ContactPoint",
                  email: "hello@findsurrogate.com",
                  contactType: "customer service",
                  availableLanguage: ["English"],
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://findsurrogate.com/",
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "FAQ",
                    item: "https://findsurrogate.com/faq",
                  },
                ],
              },
            ],
          }),
        }}
      />
    </>
  );
}

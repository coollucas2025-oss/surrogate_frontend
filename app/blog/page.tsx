import { Metadata, Viewport } from "next";
import BlogListingClient from "@/components/pages/blogs/BlogListingClient";

export const metadata: Metadata = {
  title: "Surrogacy Blog | Expert Advice & Insights - FindSurrogate",
  description:
    "Read expert insights, tips, and stories about surrogacy. Get valuable advice for intended parents and surrogates on your journey with FindSurrogate.com.",
  alternates: {
    canonical: "https://findsurrogate.com/blog",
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
    title: "Surrogacy Blog | Expert Advice & Insights - FindSurrogate",
    description:
      "Read expert insights, tips, and stories about surrogacy. Get valuable advice for intended parents and surrogates on your journey.",
    url: "https://findsurrogate.com/blog",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "Surrogacy blog with expert advice and insights at FindSurrogate",
      },
    ],
    siteName: "FindSurrogate",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Surrogacy Blog | Expert Advice & Insights - FindSurrogate",
    description:
      "Read expert insights, tips, and stories about surrogacy. Get valuable advice for intended parents and surrogates.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function BlogsListingScreen() {
  return (
    <>
      <BlogListingClient />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Blog",
                "@id": "https://findsurrogate.com/blog#webpage",
                url: "https://findsurrogate.com/blog",
                name: "Surrogacy Blog | Expert Advice & Insights",
                description:
                  "Expert insights, advice, and stories about surrogacy for intended parents and surrogates navigating their journey.",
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
                    name: "Blog",
                    item: "https://findsurrogate.com/blog",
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

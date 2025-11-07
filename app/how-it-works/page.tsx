import { Metadata, Viewport } from "next";
import Howitwork from "@/components/common/sections/howitwork";
import { howItWork1 } from "@/data/data";

export const metadata: Metadata = {
  title: "How It Works - FindSurrogate",
  description: "Learn how FindSurrogate connects intended parents with surrogates. Simple 3-step process: Search, Join, Match. Start your surrogacy journey today.",
  alternates: {
    canonical: "https://findsurrogate.com/how-it-works",
  },
  robots: "index, follow",
  verification: {
    google: "rJevwbJOSpG2qHI8V41nTiimrVjnUqK1bujLRiQwxR0",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
    other: [
      { rel: "icon", type: "image/png", sizes: "32x32", url: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", url: "/favicon-16x16.png" }
    ],
  },
  openGraph: {
    type: "website",
    title: "How It Works - FindSurrogate",
    description: "Learn how FindSurrogate connects intended parents with surrogates. Simple 3-step process: Search, Join, Match.",
    url: "https://findsurrogate.com/how-it-works",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "How FindSurrogate works - connecting surrogates and intended parents",
      },
    ],
    siteName: "FindSurrogate",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "How It Works - FindSurrogate",
    description: "Learn how FindSurrogate connects intended parents with surrogates. Simple 3-step process: Search, Join, Match.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function HowItWorks() {
  return (
    <>
      <Howitwork
        minHeadline="EASILY FIND, CONNECT AND MATCH"
        headline="How It Works"
        label="JOIN OUR COMMUNITY NOW"
        href="/register"
        data={howItWork1}
      />
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "How It Works",
            url: "https://findsurrogate.com/how-it-works",
            description: "Learn how FindSurrogate connects intended parents with surrogates through a simple 3-step process.",
            isPartOf: {
              "@type": "WebSite",
              name: "FindSurrogate",
              url: "https://findsurrogate.com",
            },
            breadcrumb: {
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
                  name: "How It Works",
                  item: "https://findsurrogate.com/how-it-works",
                },
              ],
            },
          }),
        }}
      />
    </>
  );
}

import Hero from "@/components/pages/parent/hero";
import Howitwork from "@/components/common/sections/howitwork";
import { howItWork2, trustUs1 } from "@/data/data";
import AllFamilies from "@/components/pages/parent/all-families";
import JoinUs from "@/components/pages/parent/join-us";
import TakeControl from "@/components/common/sections/take-control";
import ParentArea from "@/components/pages/parent/parent-area";
import Whyus from "@/components/common/sections/whyus";
import Whoweare from "@/components/common/sections/whoweare";
import { Metadata, Viewport } from "next";

export const metadata = {
  title: "Surrogacy for Intended Parents | Find Your Perfect Match",
  description: "The independent way to find a surrogate mother. Direct matching, verified profiles, and support for your journey to becoming parents through surrogacy.",
  alternates: {
    canonical: "https://findsurrogate.com/for-parents"
  },
  robots: "index, follow",
  openGraph: {
    type: "website",
    title: "Surrogacy for Intended Parents | Find a Surrogate in the U.S. & Canada",
    description: "Learn how intended parents can find private surrogates with FindSurrogate.com. Safe, independent surrogacy made simple.",
    url: "https://findsurrogate.com/for-parents",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "FindSurrogate platform connecting intended parents with surrogate mothers"
      }
    ],
    siteName: "FindSurrogate",
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: "Surrogacy Support for Intended Parents | FindSurrogate.com",
    description: "Get guidance and tools to begin your surrogacy journey. Connect with surrogates across the U.S. and Canada.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro"
  }
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function Home() {
  return (
    <>
      <Hero />
      <Whyus
        data={trustUs1}
        minHeadline="A STREAMLINED MATCHING PROCESS"
        headline="Why Intended Parents Trust Us!"
      />
      <Whoweare
        minHeadline="FIND YOUR SURROGATE TODAY"
        headline="Get Noticed in the Crowd"
        data={[
          "Are you looking for a surrogate? Don’t worry, we’ve got you covered. Whether you’re working with an agency or going independent, making real connections is the key to finding the right match. We know the process can feel overwhelming, but we’re here to make it easier for you.",
          "Our goal is to help intended parents stand out and be the go-to platform for surrogates who are ready to connect. With our easy-to-use matching tools, you can find the right match based on what matters most to you.",
          "Why wait? Join us today, and let’s help you find the perfect match!",
        ]}
      />
      <Howitwork
        minHeadline="EASILY FIND, CONNECT AND MATCH"
        headline="How It Works"
        label="JOIN OUR COMMUNITY NOW"
        href="/register"
        data={howItWork2}
      />
      <AllFamilies />
      <JoinUs />
      <TakeControl
        title="Take control of your journey with full transparency
                            and no agency involvement"
      />
      <ParentArea />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": "https://findsurrogate.com/for-parents",
                "url": "https://findsurrogate.com/for-parents",
                "name": "Surrogacy for Intended Parents | FindSurrogate",
                "description": "FindSurrogate.com connects intended parents with surrogates across the U.S. and Canada. Our independent matching platform facilitates direct surrogacy connections without agency fees.",
                "mainEntity": {
                  "@type": "Service",
                  "serviceType": "Surrogacy Matching for Intended Parents",
                  "name": "Independent Surrogacy Connections",
                  "description": "Matching intended parents with trusted surrogates through an independent, transparent platform.",
                  "provider": {
                    "@type": "Organization",
                    "name": "FindSurrogate",
                    "url": "https://findsurrogate.com/"
                  },
                  "areaServed": [
                    { "@type": "Country", "name": "United States" },
                    { "@type": "Country", "name": "Canada" }
                  ],
                  "offers": {
                    "@type": "Offer",
                    "url": "https://findsurrogate.com/register",
                    "offeredBy": {
                      "@type": "Organization",
                      "name": "FindSurrogate"
                    }
                  }
                }
              },
              {
                "@type": "BreadcrumbList",
                "@id": "https://findsurrogate.com/#breadcrumbs",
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
                    "name": "For Parents",
                    "item": "https://findsurrogate.com/for-parents"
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
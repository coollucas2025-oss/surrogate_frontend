//findsurrogate-frontend\app\(home)\about\page.tsx
import Whyus from "@/components/common/sections/whyus";
import AboutUs from "@/components/pages/about/about-us";
import AllFamilies from "@/components/pages/about/all-families";
import { Metadata, Viewport } from "next";
import { standfor1 } from "@/data/data";
import Image from "next/image";
import AboutArea from "@/components/pages/about/about-area";
import ConnectingDream from "@/components/pages/about/connecting-dream";

export const metadata = {
  title: "About FindSurrogate | Independent Surrogacy Platform",
  description:
    "Learn how FindSurrogate brings intended parents, surrogates, and agencies together with an independent, transparent matching platform.",
  alternates: {
    canonical: "https://findsurrogate.com/about",
  },
  robots: "index, follow",
  openGraph: {
    type: "website",
    title: "About FindSurrogate | Our Story & Mission",
    description:
      "Discover FindSurrogate's story, mission, and team behind our independent surrogacy matching platform for intended parents, surrogates, and agencies.",
    url: "https://findsurrogate.com/about",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "FindSurrogate social banner showing intended parents and surrogates connecting",
      },
    ],
    siteName: "FindSurrogate",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "About FindSurrogate | Our Story & Mission",
    description:
      "Get to know FindSurrogate's mission and the team dedicated to helping families through independent surrogacy matching.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function About() {
  return (
    <>
      <AboutUs />
      <main>
        <section className="md:py-[60px] py-2">
          <div className="container">
            <Image
              width={1312}
              height={541}
              src="/images/hero/intended-parents-holding-newborn.webp"
              quality={100}
              alt="Intended parents holding their newborn baby"
              className="h-[236px] md:h-auto w-full object-cover rounded-xl drop-shadow-lg"
            />
          </div>
        </section>
        <Whyus data={standfor1} minHeadline="WHAT MAKES US DIFFERENT" headline="What We Stand for" />
        <AllFamilies />
        <ConnectingDream />
        <AboutArea />
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": "https://findsurrogate.com/about",
                url: "https://findsurrogate.com/about",
                name: "About Us | FindSurrogate",
                description:
                  "FindSurrogate's story, mission, and team behind our independent surrogacy matching platform for intended parents, surrogates, and agencies.",
              },
              {
                "@type": "Organization",
                name: "FindSurrogate",
                url: "https://findsurrogate.com",
                logo: "https://findsurrogate.com/images/findsurrogate-logo.webp",
                description:
                  "FindSurrogate connects intended parents, surrogates, and agencies through a secure, independent matching platform.",
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  email: "hello@findsurrogate.com",
                  availableLanguage: "English",
                },
                sameAs: [
                  "https://x.com/findsurro",
                  "https://www.facebook.com/findsurrogate1/",
                  "https://www.instagram.com/findsurrogate/",
                ],
              },
              {
                "@type": "BreadcrumbList",
                "@id": "https://findsurrogate.com/#breadcrumbs",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://findsurrogate.com",
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "About Us",
                    item: "https://findsurrogate.com/about",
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

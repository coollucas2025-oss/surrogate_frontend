import Howitwork from "@/components/common/sections/howitwork";
import Whoweare from "@/components/common/sections/whoweare";
import Whyus from "@/components/common/sections/whyus";
import AgenciesArea from "@/components/pages/agencies/agencies-area";
import Hero from "@/components/pages/agencies/hero";
import { Metadata, Viewport } from "next";
import OnlineVisibility from "@/components/pages/agencies/online-visibility";
import TakeControl from "@/components/common/sections/take-control";
import { howItWork3, withus1 } from "@/data/data";

export const metadata = {
  title: "Grow Your Agency | Attract Surrogates & Intended Parents",
  description: "FindSurrogate.com helps surrogacy agencies grow. Showcase your services, recruit new surrogates, and engage parents all around the world in one easy to use platform.",
  alternates: {
    canonical: "https://findsurrogate.com/for-agencies"
  },
  robots: "index, follow",
  openGraph: {
    type: "website",
    title: "Surrogacy Agency Platform | FindSurrogate.com",
    description: "FindSurrogate.com helps agencies grow by attracting intended parents and recruiting surrogates.",
    url: "https://findsurrogate.com/for-agencies",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "FindSurrogate platform partnering with surrogacy agencies"
      }
    ],
    siteName: "FindSurrogate",
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: "Surrogacy Agency Platform | FindSurrogate.com",
    description: "Join FindSurrogate.com as an agency partner and offer your clients a seamless way to find a match.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro"
  }
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function Surrogate() {
  return (
    <>
      <Hero />
      <Whyus data={withus1} minHeadline="WHAT MAKES US DIFFERENT" headline="Why Partner with Us!" />

      <Whoweare
        minHeadline="WHO ARE WE?"
        headline="A New Way to Connect with Parents and Surrogates"
        data={[
          "Are you a surrogacy agency seeking to expand your outreach? If so, look no further! FindSurrogate is an exclusive platform which enables you to showcase your services to thousands of intended parents and surrogates.",
          "We bring together all individuals involved in the surrogacy journey, from intended parents and surrogates to agencies. Our top priority is to create a seamless experience for everyone involved in the process of creating new families.",
        ]}
      />
      <Howitwork
        minHeadline="EXPAND YOUR SURROGATE DATABASE"
        headline="How It Works"
        label="JOIN OUR PLATFORM NOW"
        href="/register"
        data={howItWork3}
      />
      <OnlineVisibility />
      <TakeControl title="Recruit Surrogates, Connect with Parents, and Grow Your Agency All in One Place" />
      <AgenciesArea />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": "https://findsurrogate.com/for-agencies",
                url: "https://findsurrogate.com/for-agencies",
                name: "Surrogacy Agency Partnerships | FindSurrogate",
                description:
                  "Information for surrogacy agencies to connect intended parents and surrogates through FindSurrogate.com's independent platform.",
                mainEntity: {
                  "@type": "Service",
                  serviceType: "Surrogacy Agency Partnership",
                  name: "Agency Partner Matching Services",
                  description:
                    "FindSurrogate.com partners with surrogacy agencies to provide a transparent platform to recruit surrogates and attract intended parents.",
                  provider: {
                    "@type": "Organization",
                    name: "FindSurrogate",
                    url: "https://findsurrogate.com/",
                  },
                  areaServed: [
                    { "@type": "Country", name: "United States" },
                    { "@type": "Country", name: "Canada" },
                  ],
                  offers: {
                    "@type": "Offer",
                    url: "https://findsurrogate.com/register",
                    offeredBy: {
                      "@type": "Organization",
                      name: "FindSurrogate",
                    },
                  },
                  audience: {
                    "@type": "Audience",
                    audienceType: "Surrogacy Agencies",
                  },
                },
              },
              {
                "@type": "BreadcrumbList",
                "@id": "https://findsurrogate.com/#breadcrumbs-for-agencies",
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
                    name: "For Agencies",
                    item: "https://findsurrogate.com/for-agencies",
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

import Howitwork from "@/components/common/sections/howitwork";
import Whoweare from "@/components/common/sections/whoweare";
import Whyus from "@/components/common/sections/whyus";
import TakeControl from "@/components/common/sections/take-control";
import BecomeSurrogate from "@/components/pages/surrogate/become-surrogate";
import Hero from "@/components/pages/surrogate/hero";
import SurrogateArea from "@/components/pages/surrogate/surrogate-area";
import SurrogateStory from "@/components/pages/surrogate/surrogate-story";
import { howItWork2, loveus1 } from "@/data/data";
import { Metadata, Viewport } from "next";

export const metadata = {
  title: "Become a Surrogate | Start Your Surrogacy Journey Today!",
  description:
    "Become a surrogate on your terms. Choose your intended parents, set compensation, get full support. 100+ families waiting!",
  alternates: {
    canonical: "https://findsurrogate.com/for-surrogates",
  },
  robots: "index, follow",
  openGraph: {
    type: "website",
    title: "Become a Surrogate | Connect with Intended Parents | FindSurrogate.com",
    description:
      "Connect directly with verified intended parents on our independent matching platform. Start your surrogacy journey today!",
    url: "https://findsurrogate.com/for-surrogates",
    images: [
      {
        url: "https://findsurrogate.com/images/social-banner.jpg",
        alt: "FindSurrogate platform helping women become surrogate mothers",
      },
    ],
    siteName: "FindSurrogate",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Become a Surrogate | Independent Matching Platform",
    description:
      "Become a surrogate on your terms. FindSurrogate.com helps you connect with intended parents directly.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function Surrogate() {
  return (
    <>
      <Hero />
      <Whyus
        data={loveus1}
        minHeadline="A NEW WAY TO FIND A MATCH"
        headline="Why Surrogates Love Us!"
      />
      <Whoweare
        minHeadline="YOUR JOURNEY TO THEIR BABY"
        headline="Surrogacy on Your Terms"
        data={[
          "Have you been thinking about becoming a surrogate but aren’t sure where to start? We’re so happy you’re here! Our platform is completely free and designed to help you connect directly with intended parents. No agency required. It’s all about taking the first step toward a life-changing experience.",
          "You’re in the driver’s seat. Create your profile, chat with parents, and negotiate the terms that work best for you. No pressure, no obligations, just the freedom to explore and see if it’s the right fit.",
        ]}
      />
      <Howitwork
        minHeadline="EASILY FIND, CONNECT AND MATCH"
        headline="How It Works"
        label="JOIN OUR COMMUNITY NOW"
        href="/register"
        data={howItWork2}
      />
      <BecomeSurrogate />
      <SurrogateStory />
      <TakeControl title="Start Your Journey Today! It’s Free, Easy, and Comes with No Obligations" />
      <SurrogateArea />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": "https://findsurrogate.com/for-surrogates",
                url: "https://findsurrogate.com/for-surrogates",
                name: "Become a Surrogate | FindSurrogate",
                description:
                  "Information for women interested in becoming surrogate mothers and connecting with intended parents through FindSurrogate.com's independent matching platform.",
                mainEntity: {
                  "@type": "Service",
                  serviceType: "Independent Surrogacy for Surrogates",
                  name: "Surrogate and Intended Parent Matching",
                  description:
                    "FindSurrogate.com helps women become surrogates by giving them control to set their own terms and choose their intended parents safely and easily.",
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
                    audienceType: "Potential Surrogate Mothers",
                  },
                },
              },
              {
                "@type": "BreadcrumbList",
                "@id": "https://findsurrogate.com/#breadcrumbs-for-surrogates",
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
                    name: "For Surrogates",
                    item: "https://findsurrogate.com/for-surrogates",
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

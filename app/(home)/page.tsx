import { Metadata, Viewport } from "next";
import Hero from "@/components/pages/home/hero";
import Howitwork from "@/components/pages/home/howitwork";
import ParentArea from "@/components/pages/home/parent-area";
import FeaturedSurrogates from "@/components/pages/home/featured-surrogates";
import FeaturedParents from "@/components/pages/home/featured-parents";
import FeaturedAgencies from "@/components/pages/home/featured-agencies";
import Testimonial from "@/components/pages/home/testimonial";
import Whoweare from "@/components/pages/home/whoweare";
import Whyus from "@/components/pages/home/whyus";
import FaqHome from "@/components/pages/home/faq-home";

export const metadata: Metadata = {
  title: "Surrogacy Matching Platform | Find Surrogates & Parents",
  description: "Find verified surrogates and intended parents in the US and Canada. Browse profiles, connect directly and start your surrogacy journey with FindSurrogate.com",
  alternates: {
    canonical: "https://findsurrogate.com/",
    languages: {
      "en-us": "https://findsurrogate.com/",
      "x-default": "https://findsurrogate.com/",
    },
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
    title: "Surrogacy Matching Platform | Find Surrogates & Intended Parents",
    description: "Connect with surrogates or become one. FindSurrogate.com is a trusted platform for intended parents and surrogates.",
    url: "https://findsurrogate.com/",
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
    title: "Find a Surrogate or Become One",
    description: "Join our surrogacy platform to connect intended parents and surrogates in the US and Canada.",
    images: ["https://findsurrogate.com/images/social-banner.jpg"],
    site: "@findsurro",
    creator: "@findsurro",
  },
  other: {
    "google-site-verification": "rJevwbJOSpG2qHI8V41nTiimrVjnUqK1bujLRiQwxR0",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function Home() {
  return (
    <>
      <Hero />
      <Whoweare />
      <Howitwork />
      <FeaturedSurrogates />
      <FeaturedParents />
      <FeaturedAgencies />
      <Whyus />
      <Testimonial />
      <ParentArea />
      <FaqHome />



      {/* Organization Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "FindSurrogate",
            url: "https://findsurrogate.com/",
            logo: "https://findsurrogate.com/images/findsurrogate-logo.webp",
            description: "FindSurrogate connects intended parents with qualified surrogates and agencies across the United States and Canada.",
            sameAs: [
              "https://x.com/findsurro",
              "https://www.facebook.com/findsurrogate1/",
              "https://www.instagram.com/findsurrogate/",
            ],
            contactPoint: {
              "@type": "ContactPoint",
              email: "hello@findsurrogate.com",
              contactType: "customer service",
              availableLanguage: ["en"],
            },
          }),
        }}
      />

      {/* WebPage + Service Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            url: "https://findsurrogate.com/",
            name: "FindSurrogate | Connect with Surrogates & Intended Parents",
            description: "FindSurrogate.com is a trusted platform connecting intended parents with qualified surrogates, helping you start or grow your family.",
            mainEntity: {
              "@type": "Service",
              serviceType: "Surrogacy Matching Service",
              name: "FindSurrogate Matching Platform",
              description: "Independent surrogacy matching service connecting intended parents with qualified surrogates across the United States and Canada.",
              provider: {
                "@type": "Organization",
                name: "FindSurrogate",
                url: "https://findsurrogate.com/",
              },
              areaServed: [
                { "@type": "Country", name: "United States" },
                { "@type": "Country", name: "Canada" },
              ],
              audience: {
                "@type": "Audience",
                audienceType: ["Intended Parents", "Surrogate Mothers"],
              },
              offers: {
                "@type": "Offer",
                url: "https://findsurrogate.com/register",
                offeredBy: {
                  "@type": "Organization",
                  name: "FindSurrogate",
                },
                category: "Surrogacy Services",
              },
            },
          }),
        }}
      />

      {/* FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "What is surrogacy?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Surrogacy is a family-building option where a woman, called a surrogate, carries and delivers a baby for intended parents who are unable to conceive or carry a pregnancy. The surrogacy process includes medical evaluations and psychological screening following ASRM guidelines, legal contracts outlining responsibilities and compensation, In Vitro Fertilization (IVF) procedures for embryo transfer, and regular prenatal care until delivery. Surrogacy provides a pathway to biological parenthood when pregnancy is not possible or medically safe."
                }
              },
              {
                "@type": "Question",
                name: "Who uses surrogacy?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "People turn to surrogacy for many personal and medical reasons, including medical conditions like uterine abnormalities, hysterectomy, high-risk pregnancies, or repeated IVF failures; LGBTQ+ families who require a gestational carrier; single parents including men who want biological children or women unable to carry a pregnancy; international restrictions for families from countries where surrogacy is limited or banned; and career considerations where pregnancy may be risky or impractical."
                }
              },
              {
                "@type": "Question",
                name: "How long does surrogacy take?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "On average, surrogacy takes 15–24 months from matching to birth. This includes a matching phase of 1-6 months to find and confirm a match, legal and medical preparation of 2-4 months for contracts, screening, and IVF preparation, IVF and embryo transfer of 1-3 months (may require multiple attempts), pregnancy of 9 months from successful implantation, and legal finalization of 1-3 months post-birth for final documentation. Timeframes vary based on medical factors, location, and whether an agency or independent route is used."
                }
              },
              {
                "@type": "Question",
                name: "How much does surrogacy cost?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "In the U.S., the cost of surrogacy ranges from $100,000 to $200,000, depending on location and type of arrangement. This includes surrogate compensation of $30,000–$50,000 (base compensation, excluding additional fees), medical expenses for IVF, embryo transfer, and prenatal care ($20,000–$50,000), legal fees for contracts and parental rights ($5,000–$15,000), agency or platform fees that vary based on services used, and miscellaneous costs like travel, insurance, and unexpected medical costs."
                }
              },
              {
                "@type": "Question",
                name: "What are the different types of surrogacy?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "There are six main types of surrogacy arrangements: gestational surrogacy where an embryo is created from intended parents' or donors' genetic material, traditional surrogacy where surrogate uses her own egg, agency surrogacy where full-service agencies coordinate the process, independent surrogacy with direct arrangement between parents and surrogate, altruistic surrogacy with no payment beyond medical expenses, and commercial surrogacy where surrogate receives compensation."
                }
              },
              {
                "@type": "Question",
                name: "Is surrogacy legal in the United States?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Surrogacy laws vary by state. Surrogacy-friendly states like California, Texas, and New York have clear laws allowing gestational surrogacy with enforceable contracts. Prohibited or highly restricted states including Louisiana, Michigan, Nebraska, Arizona, and Washington, D.C. ban paid surrogacy and may void surrogacy contracts. Most states fall in between, allowing surrogacy with certain conditions like requiring post-birth adoption or limiting contract enforceability. Always consult a reproductive law attorney in your state before beginning the process."
                }
              },
              {
                "@type": "Question",
                name: "Is surrogacy legal in Canada?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "In Canada, altruistic surrogacy is legal under the Assisted Human Reproduction Act. Commercial surrogacy (payment beyond expenses) is prohibited. Permitted reimbursements include medical costs and insurance, legal and counseling fees, travel and accommodation, lost wages with documentation, and maternity clothing and supplements. Consult a lawyer familiar with Canadian reproductive law for specific guidance."
                }
              },
              {
                "@type": "Question",
                name: "Do I need an agency for surrogacy?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "No, many intended parents and surrogates choose independent/private surrogacy, while others prefer the full-service support agencies provide. Agency-assisted surrogacy offers screening and matching, professional coordination, established legal/medical networks, and ongoing support. Private surrogacy provides lower costs (no agency fees), direct communication, and greater control and flexibility."
                }
              },
              {
                "@type": "Question",
                name: "What is FindSurrogate.com and how does it work?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "FindSurrogate.com is an online space where intended parents, surrogates, and agencies in the US and Canada can connect directly. It works by allowing users to browse verified profiles, use advanced filters to find compatible matches, and communicate via secure messaging. Whether you're looking for an independent match or want to explore working with agencies, the platform gives you the tools and flexibility to move forward in the way that feels right for you."
                }
              },
              {
                "@type": "Question",
                name: "How is FindSurrogate.com different from traditional surrogacy agencies?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Unlike traditional surrogacy agencies, FindSurrogate.com is an independent surrogacy matching platform that lets you connect directly with intended parents or surrogates and manage your own conversations at your own pace. You can avoid middlemen, high agency fees, and unnecessary delays while accessing open profiles with full transparency."
                }
              }
            ]
          }),
        }}
      />
    </>
  );
}

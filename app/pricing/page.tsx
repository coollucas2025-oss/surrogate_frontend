import PricePlan from "@/components/pages/memberships/price-plan";
import TakeControl from "@/components/common/sections/take-control";

export default function Pricing() {
  return (
    <>
      <PricePlan title="Find Your Perfect Surrogate with No Hidden Fees" />
      <TakeControl title="Become a Premium Member and Boost Your Chances of Finding Your Ideal Surrogate by 10x" />
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Pricing Plans",
            url: "https://findsurrogate.com/pricing",
            description: "Transparent pricing for surrogacy matching. Choose from our affordable membership plans for intended parents and agencies.",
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
                  name: "Pricing",
                  item: "https://findsurrogate.com/pricing",
                },
              ],
            },
          }),
        }}
      />
    </>
  );
}

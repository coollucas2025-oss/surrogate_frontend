import Script from "next/script";
import { ANALYTICS_CONFIG } from "@/config/analytics";
import { usePageTracking } from "@/hooks/usePageTracking";

export default function GoogleAnalytics() {
  // Track page views
  usePageTracking();

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_CONFIG.GOOGLE_ANALYTICS_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){ dataLayer.push(arguments); }
          gtag('js', new Date());
          gtag('config', '${ANALYTICS_CONFIG.GOOGLE_ANALYTICS_ID}', {
            page_title: document.title,
            page_location: window.location.href
          });
        `}
      </Script>
    </>
  );
}

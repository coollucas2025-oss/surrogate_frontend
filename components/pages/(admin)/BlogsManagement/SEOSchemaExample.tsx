import React from "react";

const SEOSchemaExample: React.FC = () => {
  const exampleSchema = `<!-- Meta Tags -->
<title>What Is Altruistic Surrogacy? A Guide for Surrogates and Intended Parents</title>

<!-- Canonical URL -->
<link rel="canonical" href="https://findsurrogate.com/altruistic-surrogacy" />

<!-- Meta Description -->
<meta name="description" content="Complete guide to altruistic surrogacy: Learn about compassionate surrogacy without compensation, legal considerations, how it works, challenges, and getting started." />

<!-- Meta Keywords -->
<meta name="keywords" content="altruistic surrogacy, compassionate surrogacy, unpaid surrogacy, gestational surrogacy, surrogacy laws" />

<!-- Robots (Indexing Control) -->
<meta name="robots" content="index, follow" />

<!-- Open Graph Meta Tags -->
<meta property="og:title" content="Altruistic Surrogacy: A Complete Guide" />
<meta property="og:description" content="Complete guide to altruistic surrogacy for surrogates and intended parents." />
<meta property="og:type" content="article" />
<meta property="og:url" content="https://findsurrogate.com/altruistic-surrogacy" />

<!-- Twitter Meta Tags -->
<meta property="twitter:card" content="summary_large_image" />
<meta property="twitter:title" content="Altruistic Surrogacy: A Complete Guide" />

<!-- JSON-LD Structured Data -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "url": "https://findsurrogate.com/altruistic-surrogacy",
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://findsurrogate.com/altruistic-surrogacy"
  },
  "headline": "Altruistic Surrogacy: A Complete Guide to Compassionate Surrogacy",
  "description": "A comprehensive guide covering altruistic surrogacy, including what it is, how it works, legal considerations, challenges, benefits, and practical steps.",
  "author": {
    "@type": "Person",
    "name": "FindSurrogate Team",
    "url": "https://findsurrogate.com/about"
  },
  "publisher": {
    "@type": "Organization",
    "name": "FindSurrogate.com",
    "url": "https://findsurrogate.com"
  },
  "datePublished": "2025-06-20",
  "dateModified": "2025-06-20",
  "keywords": [
    "altruistic surrogacy",
    "compassionate surrogacy",
    "unpaid surrogacy",
    "gestational surrogacy"
  ]
}
</script>

<!-- Additional Person Schema for Author -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "FindSurrogate Team",
  "url": "https://findsurrogate.com/about",
  "description": "Expert team providing guidance on surrogacy journeys",
  "sameAs": [
    "https://findsurrogate.com",
    "https://findsurrogate.com/about"
  ]
}
</script>

<!-- Organization Schema for Publisher -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "FindSurrogate.com",
  "url": "https://findsurrogate.com",
  "description": "Leading platform connecting intended parents with surrogates",
  "logo": "https://findsurrogate.com/logo.png",
  "sameAs": [
    "https://findsurrogate.com",
    "https://findsurrogate.com/about"
  ]
}
</script>

<!-- Google Analytics (Allowed) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-T7H2SN04EE"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-T7H2SN04EE');
</script>`;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">SEO Schema Example</h3>
      <p className="text-sm text-gray-600 mb-4">
        This example shows how to include multiple JSON-LD schemas, meta tags, and analytics
        scripts.
        <strong>
          All JSON-LD schemas will be detected and injected into the page for optimal SEO.
        </strong>
      </p>
      <div className="bg-gray-50 p-4 rounded border">
        <pre className="text-xs overflow-x-auto whitespace-pre-wrap">{exampleSchema}</pre>
      </div>
    </div>
  );
};

export default SEOSchemaExample;

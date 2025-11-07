"use client";

import { useEffect } from 'react';
import Script from 'next/script';
import BlogDetail from '@/components/pages/blogs/BlogDetail';
import { parseSEOSchema } from '@/lib/seoUtils';

interface BlogDetailWithSEOProps {
  post: {
    id: number;
    title: string;
    alt: string;
    excerpt: string;
    content: string;
    featuredImage: string;
    publishDate: string;
    updatedAt: string;
    slug: string;
    seoSchema?: string;
    categories: Array<{ id: number; name: string }>;
    tags: Array<{ id: number; name: string }>;
  };
}

const BlogDetailWithSEO: React.FC<BlogDetailWithSEOProps> = ({ post }) => {
  // Parse the SEO schema for client-side injection
  const parsedSEO = parseSEOSchema(post.seoSchema || '');

  useEffect(() => {
    // This is a client-side fallback in case the server-side metadata doesn't work
    // It's not the primary method, but provides a safety net
    if (parsedSEO.metadata.title) {
      document.title = parsedSEO.metadata.title;
    }
    
    // Log the parsed SEO data to help with debugging
    console.log('Parsed SEO data:', parsedSEO);
  }, [parsedSEO]);

  return (
    <>
      {/* Note: JSON-LD schemas are now injected server-side in [slug]/page.tsx */}
      {/* This prevents duplication of schemas between server and client rendering */}

      {/* Inject Google Analytics and other approved scripts */}
      {parsedSEO.scripts?.map((script, index) => {
        if (script.type === 'analytics') {
          if (script.src) {
            // External script (like Google Analytics)
            return (
              <Script
                key={`analytics-ext-${index}`}
                src={script.src}
                strategy="afterInteractive"
              />
            );
          } else if (script.content) {
            // Inline script (like gtag config)
            return (
              <Script
                key={`analytics-inline-${index}`}
                id={`analytics-script-${index}`}
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                  __html: script.content,
                }}
              />
            );
          }
        }
        return null;
      })}

      {/* Render the main blog content */}
      <BlogDetail post={post} />
    </>
  );
};

export default BlogDetailWithSEO; 
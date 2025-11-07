// SEO Schema Parser Utility for Blog Posts
import DOMPurify from 'dompurify';

export interface ParsedSEOData {
  metadata: {
    title?: string;
    description?: string;
    keywords?: string[];
    canonical?: string;
    robots?: string;
    viewport?: string;
  };
  jsonLd?: any[]; // Changed from single object to array to support multiple schemas
  scripts?: Array<{
    type: 'analytics' | 'custom';
    content: string;
    src?: string;
  }>;
  otherTags?: Array<{
    tag: string;
    attributes: Record<string, string>;
  }>;
}

/**
 * Parse SEO schema content from blog post seoSchema field
 * Handles mixed HTML content with meta tags, JSON-LD, and scripts
 * Uses regex-based parsing which is compatible with both server and client environments
 */
export function parseSEOSchema(seoSchemaContent: string): ParsedSEOData {
  if (!seoSchemaContent?.trim()) {
    return { metadata: {} };
  }

  const result: ParsedSEOData = {
    metadata: {},
    scripts: [],
    otherTags: [],
  };

  try {
    // Extract title
    const titleMatch = seoSchemaContent.match(/<title[^>]*>(.*?)<\/title>/i);
    if (titleMatch) {
      result.metadata.title = titleMatch[1].trim();
    }

    // Extract meta description
    const descMatch = seoSchemaContent.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i);
    if (descMatch) {
      result.metadata.description = descMatch[1];
    }

    // Extract meta keywords
    const keywordsMatch = seoSchemaContent.match(/<meta[^>]*name=["']keywords["'][^>]*content=["']([^"']+)["'][^>]*>/i);
    if (keywordsMatch) {
      result.metadata.keywords = keywordsMatch[1].split(',').map(k => k.trim());
    }

    // Extract meta robots
    const robotsMatch = seoSchemaContent.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["'][^>]*>/i);
    if (robotsMatch) {
      result.metadata.robots = robotsMatch[1];
    }

    // Extract canonical URL
    const canonicalMatch = seoSchemaContent.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
    if (canonicalMatch) {
      result.metadata.canonical = canonicalMatch[1];
    }

    // Extract ALL JSON-LD scripts (multiple schemas support)
    const jsonLdMatches = seoSchemaContent.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    const jsonLdSchemas: any[] = [];
    
    for (const match of jsonLdMatches) {
      try {
        const schema = JSON.parse(match[1].trim());
        jsonLdSchemas.push(schema);
      } catch (error) {
        console.warn('Invalid JSON-LD content:', error);
      }
    }
    
    if (jsonLdSchemas.length > 0) {
      result.jsonLd = jsonLdSchemas;
    }

    // Extract Google Analytics scripts
    const gaScriptMatches = seoSchemaContent.match(/<script[^>]*src=["'].*?googletagmanager\.com.*?["'][^>]*><\/script>/gi);
    if (gaScriptMatches) {
      gaScriptMatches.forEach(scriptTag => {
        const srcMatch = scriptTag.match(/src=["']([^"']+)["']/);
        if (srcMatch) {
          result.scripts?.push({
            type: 'analytics',
            content: '',
            src: srcMatch[1],
          });
        }
      });
    }

    // Extract GA config scripts
    const gaConfigMatch = seoSchemaContent.match(/<script[^>]*>([\s\S]*?gtag[\s\S]*?)<\/script>/i);
    if (gaConfigMatch) {
      result.scripts?.push({
        type: 'analytics',
        content: gaConfigMatch[1].trim(),
      });
    }

    // Extract Open Graph and Twitter meta tags
    const ogMatches = seoSchemaContent.match(/<meta[^>]*property=["'](og:|twitter:)[^"']*["'][^>]*content=["']([^"']+)["'][^>]*>/gi);
    if (ogMatches) {
      ogMatches.forEach(metaTag => {
        const propertyMatch = metaTag.match(/property=["']([^"']+)["']/);
        const contentMatch = metaTag.match(/content=["']([^"']+)["']/);
        if (propertyMatch && contentMatch) {
          result.otherTags?.push({
            tag: 'meta',
            attributes: {
              property: propertyMatch[1],
              content: contentMatch[1],
            },
          });
        }
      });
    }
  } catch (error) {
    console.error('Error parsing SEO schema:', error);
  }

  return result;
}

/**
 * Generate Next.js metadata from parsed SEO data
 */
export function generateNextMetadata(parsedSEO: ParsedSEOData, fallbackData: {
  title: string;
  description: string;
  slug: string;
  featuredImage?: string;
  publishDate?: string;
}): any {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://findsurrogate.com';
  const blogUrl = `${baseUrl}/blog/${fallbackData.slug}`;

  // Create a comprehensive metadata object that includes all SEO elements
  const metadata = {
    title: parsedSEO.metadata.title || fallbackData.title,
    description: parsedSEO.metadata.description || fallbackData.description,
    keywords: parsedSEO.metadata.keywords,
    robots: parsedSEO.metadata.robots || 'index, follow',
    alternates: {
      canonical: parsedSEO.metadata.canonical || blogUrl,
    },
    openGraph: {
      title: parsedSEO.metadata.title || fallbackData.title,
      description: parsedSEO.metadata.description || fallbackData.description,
      url: parsedSEO.metadata.canonical || blogUrl,
      type: 'article',
      images: fallbackData.featuredImage ? [{ url: fallbackData.featuredImage }] : [],
      publishedTime: fallbackData.publishDate,
      siteName: 'FindSurrogate',
    },
    twitter: {
      card: 'summary_large_image',
      title: parsedSEO.metadata.title || fallbackData.title,
      description: parsedSEO.metadata.description || fallbackData.description,
      images: fallbackData.featuredImage ? [fallbackData.featuredImage] : [],
    },
  };

  // Add other meta tags from the parsed SEO data
  if (parsedSEO.otherTags && parsedSEO.otherTags.length > 0) {
    metadata['other'] = {};
    parsedSEO.otherTags.forEach(tag => {
      if (tag.tag === 'meta' && tag.attributes.property && tag.attributes.content) {
        metadata['other'][tag.attributes.property] = tag.attributes.content;
      }
    });
  }

  return metadata;
}

/**
 * Generate server-side JSON-LD scripts for multiple schemas
 */
export function generateServerSideJSONLD(parsedSEO: ParsedSEOData): string[] {
  if (!parsedSEO.jsonLd || !Array.isArray(parsedSEO.jsonLd)) {
    return [];
  }

  return parsedSEO.jsonLd.map(schema => 
    `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
  );
}

/**
 * Server-side blog post fetcher for metadata generation
 * This version works in both server and client contexts
 */
export async function fetchBlogPostForMetadata(slug: string) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const response = await fetch(`${apiUrl}/blog/posts/slug/${slug}`, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch blog post: ${response.statusText}`);
    }

    const data = await response.json();
    return data.post;
  } catch (error) {
    console.error('Error fetching blog post for metadata:', error);
    return null;
  }
}

/**
 * Server-safe version that mimics the getBlogPostBySlug API
 */
export async function getBlogPostBySlugServerSafe(slug: string, forceRefresh: boolean = false) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    
    // Use much shorter revalidation for blog posts to ensure updates are visible quickly
    // Force refresh bypasses cache entirely
    const fetchOptions: any = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (forceRefresh) {
      // Force bypass cache for immediate updates
      fetchOptions.cache = 'no-store';
    } else {
      // Use very short revalidation (5 minutes) for blog posts
      fetchOptions.next = { revalidate: 300 };
    }

    const response = await fetch(`${apiUrl}/blog/posts/slug/${slug}`, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch blog post with slug ${slug}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error fetching blog post with slug ${slug}:`, error);
    throw error;
  }
} 
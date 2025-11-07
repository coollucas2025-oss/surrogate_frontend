import { NextResponse } from 'next/server';
import { gzip } from 'zlib';
import { promisify } from 'util';
import NodeCache from 'node-cache';

const gzipPromise = promisify(gzip);
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://findsurrogate.com';

// Cache instance with 1 hour TTL
const cache = new NodeCache({ stdTTL: 3600 });

async function generateSitemap() {
  const timestamp = new Date().toISOString();
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  // Add static pages
  const staticPages = [
    { url: '', priority: '1.0', changefreq: 'daily' },
    { url: 'about', priority: '0.8', changefreq: 'monthly' },
    { url: 'contact', priority: '0.8', changefreq: 'monthly' },
    { url: 'blog', priority: '0.9', changefreq: 'daily' },
    { url: 'how-it-works', priority: '0.9', changefreq: 'monthly' },
    { url: 'pricing', priority: '0.8', changefreq: 'weekly' },
    { url: 'agencies', priority: '0.9', changefreq: 'daily' },
    { url: 'surrogates', priority: '0.9', changefreq: 'daily' },
    { url: 'parents', priority: '0.9', changefreq: 'daily' },
    { url: 'faqs', priority: '0.7', changefreq: 'weekly' },
    { url: 'terms', priority: '0.5', changefreq: 'monthly' },
    { url: 'privacy', priority: '0.5', changefreq: 'monthly' },
  ];

  staticPages.forEach(({ url, priority, changefreq }) => {
    xml += `  <url>\n`;
    xml += `    <loc>${baseUrl}/${url}</loc>\n`;
    xml += `    <lastmod>${timestamp}</lastmod>\n`;
    xml += `    <changefreq>${changefreq}</changefreq>\n`;
    xml += `    <priority>${priority}</priority>\n`;
    xml += `  </url>\n`;
  });

  try {
    // Fetch blog posts
    const response = await fetch(`${process.env.API_URL}/api/blog/posts`);
    if (response.ok) {
      const blogPosts = await response.json();
      
      // Add blog posts to sitemap
      blogPosts.forEach((post: any) => {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/blog/${post.slug}</loc>\n`;
        xml += `    <lastmod>${post.updatedAt || timestamp}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.7</priority>\n`;
        xml += `  </url>\n`;
      });
    }
  } catch (error) {
    console.error('Error generating dynamic sitemap:', error);
  }

  xml += '</urlset>';
  return xml;
}

export async function GET() {
  // Try to get cached sitemap
  const cachedSitemap = cache.get<Buffer>('sitemap');
  if (cachedSitemap) {
    return new NextResponse(cachedSitemap as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/xml',
        'Content-Encoding': 'gzip',
        'Cache-Control': 'public, max-age=3600, must-revalidate',
      },
    });
  }

  // Generate new sitemap
  const sitemap = await generateSitemap();
  
  // Compress sitemap
  const compressedSitemap = await gzipPromise(Buffer.from(sitemap));
  
  // Cache the compressed sitemap
  cache.set('sitemap', compressedSitemap);

  return new NextResponse(compressedSitemap as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/xml',
      'Content-Encoding': 'gzip',
      'Cache-Control': 'public, max-age=3600, must-revalidate',
    },
  });
}

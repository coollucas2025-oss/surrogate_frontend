import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBlogPostBySlugServerSafe, parseSEOSchema, generateNextMetadata, generateServerSideJSONLD } from '@/lib/seoUtils';
import BlogDetailWithSEO from '@/components/pages/(admin)/BlogsManagement/BlogDetailWithSEO';

// Force dynamic rendering for blog posts to ensure fresh content
export const dynamic = 'force-dynamic';

// Add revalidation tag for this specific blog post
export async function generateStaticParams() {
  // This function is called at build time to generate static params
  // We'll use it to add revalidation tags
  return [];
}

// Server-side metadata generation with custom SEO schema support
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;

  try {
    // Use the server-safe API function with force refresh for metadata
    const response = await getBlogPostBySlugServerSafe(slug, true);
    const post = response.post;

    if (!post) {
      return {
        title: 'Blog Post Not Found | FindSurrogate',
        description: 'The requested blog post could not be found.',
      };
    }

    // Parse custom SEO schema if it exists
    const parsedSEO = parseSEOSchema(post.seoSchema || '');

    // Generate metadata using custom SEO data or fallback to post data
    const metadata = generateNextMetadata(parsedSEO, {
      title: post.title,
      description: post.excerpt,
      slug: post.slug,
      featuredImage: post.featuredImage,
      publishDate: post.publishDate,
    });

    return metadata;
  } catch (error) {
    console.error('Error generating metadata for blog post:', error);
    return {
      title: 'Error Loading Blog Post | FindSurrogate',
      description: 'There was an error loading the blog post.',
    };
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Fetch the blog post data server-side using the server-safe API function
  try {
    const response = await getBlogPostBySlugServerSafe(slug, true);
    const post = response.post;

    if (!post) {
      notFound();
    }

    // Parse SEO schema for server-side JSON-LD injection
    const parsedSEO = parseSEOSchema(post.seoSchema || '');
    const serverSideJSONLD = generateServerSideJSONLD(parsedSEO);

    // Fetch a list of published posts to determine previous/next posts
    let prevPost: any = null;
    let nextPost: any = null;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const endpoint = `${apiUrl}/blog/published?limit=100`;

      const publishedRes = await fetch(endpoint, {
        cache: 'no-store', // Always fetch fresh data for navigation
        headers: { 'Content-Type': 'application/json' },
      });

      if (publishedRes.ok) {
        const data = await publishedRes.json();
        const posts: Array<{ slug: string; title: string }> = data?.posts || [];

        const currentIndex = posts.findIndex((p) => p.slug === post.slug);


        if (currentIndex !== -1) {
          // API returns posts ordered by publishDate desc
          // previous = newer (index - 1), next = older (index + 1)
          prevPost = posts[currentIndex - 1] ?? null;
          nextPost = posts[currentIndex + 1] ?? null;

        } else {

        }
      } else {

      }

      // Fallback: if no adjacent posts found, derive from all posts filtered to published
      if (!prevPost && !nextPost) {
        const fallbackEndpoint = `${apiUrl}/blog/posts?status=published&limit=100`;
        const allRes = await fetch(fallbackEndpoint, {
          cache: 'no-store', // Always fetch fresh data
          headers: { 'Content-Type': 'application/json' },
        });
        if (allRes.ok) {
          const allData = await allRes.json();
          const allPosts: Array<{ slug: string; title: string; publishDate?: string }> = (allData?.posts || [])
            .map((p: any) => ({ slug: p.slug, title: p.title, publishDate: p.publishDate }))
            .sort((a, b) => new Date(b.publishDate || 0).getTime() - new Date(a.publishDate || 0).getTime());
          const idx = allPosts.findIndex((p) => p.slug === post.slug);
          if (idx !== -1) {
            prevPost = allPosts[idx - 1] ?? prevPost;
            nextPost = allPosts[idx + 1] ?? nextPost;
          }
        }
      }
    } catch (e) {
      // Adjacent navigation is optional; ignore errors silently

    }

    return (
      <>
        {/* Server-side JSON-LD injection - SINGLE SOURCE OF TRUTH for schemas */}
        {/* This prevents duplication that would occur with client-side injection */}
        {serverSideJSONLD.map((script, index) => (
          <div key={`server-jsonld-${index}`} dangerouslySetInnerHTML={{ __html: script }} />
        ))}

        <BlogDetailWithSEO post={post} />

        {(prevPost || nextPost) && (
          <div className="max-w-full mx-auto px-3 sm:px-8 md:px-20 pb-10 font-sat">
            <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1 font-sat">
                {prevPost ? (
                  <Link href={`/blog/${prevPost.slug}`} className="group block font-sat">
                    <div className="text-sm text-gray-500 font-sat font-bold">Previous post</div>
                    <div className="text-base sm:text-lg text-bright-turquoise group-hover:underline font-sat capitalize font-medium">{prevPost.title}</div>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
              <div className="flex-1 text-right">
                {nextPost ? (
                  <Link href={`/blog/${nextPost.slug}`} className="group block">
                    <div className="text-sm text-gray-500 font-sat font-bold">Next post</div>
                    <div className="text-base sm:text-lg text-bright-turquoise group-hover:underline font-sat font-medium capitalize">{nextPost.title}</div>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  } catch (error) {
    console.error('Error fetching blog post:', error);
    notFound();
  }
}
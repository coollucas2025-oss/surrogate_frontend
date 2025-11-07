"use client";

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import { getBlogPostBySlug } from '@/api/blog';
import BlogDetail from '@/components/pages/blogs/BlogDetail';
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function BlogPageWrapper({ slug }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBlogPost() {
      try {
        setLoading(true);
        const response = await getBlogPostBySlug(slug);
        if (response.post) {
          setPost(response.post);
          // Set page title dynamically for SEO
          document.title = `${response.post.title} | FindSurrogate Blog`;
        } else {
          notFound();
        }
      } catch (err) {
        console.error('Error fetching blog post:', err);
        setError(err);
        document.title = 'Blog Post Not Found | FindSurrogate';
      } finally {
        setLoading(false);
      }
    }

    fetchBlogPost();
  }, [slug]);

  // Set a default title while loading
  useEffect(() => {
    if (loading) {
      document.title = 'Loading Blog Post | FindSurrogate';
      
    }
  }, [loading]);

  if (loading) {
    return (
      <article className="max-w-full mx-auto px-4 py-10 mx-10">
        {/* Back to Blogs Link */}
        <div className="mb-8">
          <Skeleton className="w-[150px] h-6" />
        </div>
        
        {/* Title Skeleton */}
        <div className='text-center my-10'>
          <Skeleton className="h-[60px] w-4/5 mb-4" />
        </div>
        
        {/* Hero Image Skeleton */}
        <div className="w-full aspect-[16/9] relative mb-4">
          <Skeleton className="h-full absolute top-0 left-0 right-0 bottom-0" />
        </div>
        
        {/* Metadata Skeleton */}
        <div className="mb-8 mt-0 text-center">
          <Skeleton className="w-[300px] h-5" />
        </div>
        
        {/* Excerpt Skeleton */}
        <div className="mb-8">
          <Skeleton count={3} className="h-6" />
        </div>
        
        {/* Content Skeleton */}
        <div className="prose prose-lg max-w-7xl mx-auto">
          <Skeleton count={10} className="h-5 mb-4" />
          <Skeleton count={8} className="h-5 mb-4" />
          <Skeleton count={5} className="h-5 mb-4" />
        </div>
        
        {/* Tags Skeleton */}
        <div className="mt-12 max-w-7xl mx-auto">
          <Skeleton className="w-[100px] h-6 mb-4" />
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="w-[80px] h-8 rounded-full" />
            ))}
          </div>
        </div>
      </article>
    );
  }

  if (error) {
    return <div className="container mx-auto px-4 py-20 text-center">Error loading blog post</div>;
  }

  if (!post) {
    return notFound();
  }

  return <BlogDetail post={post} />;
}
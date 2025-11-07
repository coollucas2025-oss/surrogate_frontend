'use client'
import React, { useState, useEffect } from 'react'
import { FaTimes, FaSpinner } from 'react-icons/fa'
import Image from 'next/image'
import { getBlogPostById } from '@/api/blog'
import { toast } from 'react-hot-toast'
import DOMPurify from 'dompurify'
import parse from 'html-react-parser'
import 'react-quill-new/dist/quill.snow.css'
import '../pages/blogs/blog-detail.css'

interface BlogPreviewModalProps {
  blogId: number
  onClose: () => void
}

const BlogPreviewModal: React.FC<BlogPreviewModalProps> = ({
  blogId,
  onClose,
}) => {
  const [blog, setBlog] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    fetchBlogPost()
  }, [blogId])

  const fetchBlogPost = async () => {
    setLoading(true)
    try {
      const response = await getBlogPostById(blogId)
      setBlog(response.post)
    } catch (error) {
      console.error('Error fetching blog post:', error)
      toast.error('Failed to load blog post')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not scheduled'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  // Clean content for security and parse HTML
  const sanitizedContent = isMounted && blog?.content
    ? DOMPurify.sanitize(blog.content, {
        ADD_ATTR: ['target', 'style'],
        ADD_TAGS: ['iframe']
      })
    : ""
  
  const parsedContent = isMounted && sanitizedContent ? parse(sanitizedContent) : null

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-y-auto'>
      <div className='bg-white rounded-lg shadow-lg w-[90vw] max-w-4xl max-h-[90vh] overflow-y-auto p-6 m-4'>
        <div className='flex justify-between items-center mb-4 sticky -top-7 bg-white z-10 py-4 border-b'>
          <h2 className='text-xl font-semibold'>Blog Preview</h2>
          <button
          aria-label="Close"
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 p-2'
          >
            <FaTimes size={20} />
          </button>
        </div>

        {loading ? (
          <div className='flex items-center justify-center h-64'>
            <FaSpinner className='animate-spin text-gray-500 text-2xl' />
            <span className='ml-2 text-gray-500'>Loading blog post...</span>
          </div>
        ) : blog ? (
          <div className='space-y-6'>
            {/* Blog Header */}
            <div className='text-center'>
              <h1 className='text-3xl md:text-4xl font-bold text-gray-800 mb-2'>
                {blog.title}
              </h1>
              <p className='text-lg text-gray-600 mb-4'>{blog.excerpt}</p>
              
              {/* Metadata */}
              <div className='flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500 mb-6'>
                <div className='flex items-center gap-2'>
                  <span className='font-medium'>Status:</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      blog.status === 'Published'
                        ? 'bg-green-100 text-green-800'
                        : blog.status === 'Draft'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {blog.status}
                  </span>
                </div>
                <div>
                  <span className='font-medium'>Publish Date:</span> {formatDate(blog.publishDate)}
                </div>
                <div>
                  <span className='font-medium'>Slug:</span> /{blog.slug}
                </div>
              </div>

              {/* Categories and Tags */}
              <div className='flex flex-wrap items-center justify-center gap-4 mb-6'>
                {blog.categories?.length > 0 && (
                  <div className='flex items-center gap-2'>
                    <span className='font-medium text-sm'>Categories:</span>
                    <div className='flex flex-wrap gap-1'>
                      {blog.categories.map((category: any) => (
                        <span
                          key={category.id}
                          className='px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs'
                        >
                          {category.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {blog.tags?.length > 0 && (
                  <div className='flex items-center gap-2'>
                    <span className='font-medium text-sm'>Tags:</span>
                    <div className='flex flex-wrap gap-1'>
                      {blog.tags.map((tag: any) => (
                        <span
                          key={tag.id}
                          className='px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs'
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Featured Image */}
            {blog.featuredImage && (
              <div className='w-full aspect-[16/9] relative rounded-lg overflow-hidden'>
                <Image
                  src={blog.featuredImage}
                  alt={blog.title}
                  width={800}
                  height={600}
                  className="image-fill-cover"
                />
              </div>
            )}

            {/* Blog Content */}
            <div className='prose prose-lg max-w-none'>
              {isMounted && parsedContent ? (
                <div className="blog-content-wrapper ql-editor">{parsedContent}</div>
              ) : (
                <div>Loading content...</div>
              )}
            </div>

            {/* SEO Schema (if available) */}
            {blog.seoSchema && (
              <div className='mt-8 p-4 bg-gray-50 rounded-lg'>
                <h3 className='text-lg font-semibold mb-2'>SEO Schema</h3>
                <pre className='text-sm bg-gray-100 p-3 rounded overflow-x-auto'>
                  {blog.seoSchema}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className='text-center text-gray-500 py-8'>
            Blog post not found or failed to load.
          </div>
        )}
      </div>
    </div>
  )
}

export default BlogPreviewModal 
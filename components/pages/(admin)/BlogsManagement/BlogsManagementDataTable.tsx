'use client'
import React, { useState } from 'react'
import { FaEye, FaEdit, FaTrash } from 'react-icons/fa'
import ConfirmationModal from '@/components/Modals/ConfirmationModal'

interface BlogPost {
  id: number
  title: string
  excerpt: string
  slug: string
  publishDate: string | null
  status: string
  categories: Array<{ id: number, name: string, slug: string }>
  tags: Array<{ id: number, name: string, slug: string }>
}

interface BlogsManagementDataTableProps {
  blogs: BlogPost[]
  loading: boolean
  onDelete: (id: number) => void
  onEdit: (post: BlogPost) => void
  onView: (id: number) => void
}

const BlogsManagementDataTable: React.FC<BlogsManagementDataTableProps> = ({ 
  blogs, 
  loading,
  onDelete,
  onEdit,
  onView
}) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [blogToDelete, setBlogToDelete] = useState<number | null>(null)

  const handleDeleteClick = (blogId: number) => {
    setBlogToDelete(blogId)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (blogToDelete && onDelete) {
      onDelete(blogToDelete)
      setIsDeleteModalOpen(false)
      setBlogToDelete(null)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not scheduled'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className='bg-white shadow-md rounded-md p-6 text-center'>
        <p className="text-gray-500">Loading blog posts...</p>
      </div>
    )
  }

  // Display card view for small screens
  const renderCardView = () => {
    // if (blogs.length === 0) {
    //   return (
    //     <div className="p-4 text-center text-gray-500">
    //       No blog posts found.
    //     </div>
    //   )
    // }

    return (
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {blogs.map((blog) => (
          <div key={blog.id} className="bg-white p-4 rounded-md shadow border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-lg">{blog.title}</h3>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  blog.status === 'Published'
                    ? 'bg-green50 text-green'
                    : blog.status === 'Draft'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {blog.status}
              </span>
            </div>
            
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{blog.excerpt}</p>
            
            <div className="space-y-2 text-sm mb-3">
              <div>
                <span className="font-medium">ID:</span> {blog.id}
              </div>
              <div>
                <span className="font-medium">Publish Date:</span> {formatDate(blog.publishDate)}
              </div>
              
              {blog.categories.length > 0 && (
                <div>
                  <span className="font-medium">Categories:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {blog.categories.map(category => (
                      <span 
                        key={category.id} 
                        className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                      >
                        {category.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {blog.tags.length > 0 && (
                <div>
                  <span className="font-medium">Tags:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {blog.tags.map(tag => (
                      <span 
                        key={tag.id} 
                        className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs"
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-2 mt-2">
              <button
                className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                title="View"
                onClick={() => onView(blog.id)}
                aria-label="ui-view-blog-post"
              >
                <FaEye />
              </button>
              <button
                className="p-2 bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100"
                title="Edit"
                onClick={() => onEdit(blog)}
                aria-label="ui-edit-blog-post"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => handleDeleteClick(blog.id)}
                className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100"
                title="Delete"
                aria-label="ui-delete-blog-post"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Table view for larger screens
  const renderTableView = () => {
    return (
      <div className='hidden sm:block bg-white shadow-md rounded-md'>
        <div className='overflow-x-auto'>
          <table className='w-full text-left border-collapse'>
            <thead className='bg-background text-black'>
              <tr>
                <th className='pl-4 py-4'>ID</th>
                <th className='px-4 py-4'>Title</th>
                <th className='px-4 py-4'>Status</th>
                <th className='px-4 py-4'>Categories</th>
                <th className='px-4 py-4'>Tags</th>
                <th className='px-4 py-4'>Publish Date</th>
                <th className='px-4 py-4'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.length > 0 ? (
                blogs.map((blog) => (
                  <tr key={blog.id} className='border-b border-lineColor'>
                    <td className='pl-4 py-5'>{blog.id}</td>
                    <td className='px-4 py-5'>
                      <div>
                        <div className='font-medium'>{blog.title}</div>
                        <div className='text-sm text-gray-500 truncate max-w-[300px]'>
                          {blog.excerpt}
                        </div>
                      </div>
                    </td>
                    <td className='px-4 py-5'>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          blog.status === 'Published'
                            ? 'bg-green50 text-green'
                            : blog.status === 'Draft'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {blog.status}
                      </span>
                    </td>
                    <td className='px-4 py-5'>
                      <div className='flex flex-wrap gap-1'>
                        {blog.categories.map((category) => (
                          <span
                            key={category.id}
                            className='px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs'
                          >
                            {category.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className='px-4 py-5'>
                      <div className='flex flex-wrap gap-1'>
                        {blog.tags.map((tag) => (
                          <span
                            key={tag.id}
                            className='px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs'
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className='px-4 py-5'>{formatDate(blog.publishDate)}</td>
                    <td className='px-4 py-5 flex gap-2'>
                      <button
                        className='p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100'
                        title='View'
                        onClick={() => onView(blog.id)}
                        aria-label="ui-view-blog-post"
                      >
                        <FaEye />
                      </button>
                      <button
                        className='p-1.5 bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100'
                        title='Edit'
                        onClick={() => onEdit(blog)}
                        aria-label="ui-edit-blog-post"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(blog.id)}
                        className='p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100'
                        title='Delete'
                        aria-label="ui-delete-blog-post"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className='py-4 text-center'>
                    No blog posts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <>
      {renderCardView()}
      {renderTableView()}
      
      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title='Delete Blog Post'
          description='Are you sure you want to delete this blog? This action cannot be undone.'
          confirmButtonText='Delete'
          cancelButtonText='Cancel'
          loadingText='Deleting...'
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </>
  )
}

export default BlogsManagementDataTable 
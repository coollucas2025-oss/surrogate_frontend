'use client'
import React, { useState, useEffect } from 'react'
import { FaTimes, FaEdit, FaTrash, FaSpinner } from 'react-icons/fa'
import { toast } from 'react-hot-toast'
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '@/api/blog'

interface AddCategoryModalProps {
  onCancel: () => void
  onAddCategory: () => void
  initialData?: any
}

const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  onCancel,
  onAddCategory,
  initialData,
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
  })
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(initialData?.id || null)

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const response = await getAllCategories()
      console.log('Category response:', response)
      
      // Safely access the categories array
      const categoryList = response?.categories || []
      console.log('Category list:', categoryList)
      
      setCategories(categoryList)
    } catch (error) {
      console.error('Error fetching categories:', error)
      setCategories([]) // Use empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setFormData({ name: '' })
    setEditingId(null)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Category name is required')
      return
    }

    setSubmitting(true)
    try {
      if (editingId) {
        // Update existing category
        await updateCategory(editingId, { name: formData.name })
        toast.success('Category updated successfully')
      } else {
        // Create new category
        await createCategory({ name: formData.name })
        toast.success('Category added successfully')
      }
      
      resetForm()
      fetchCategories()
      // Do not close the modal
      // Only call callback if we're editing
      if (editingId) {
        onAddCategory()
      }
    } catch (error: any) {
      console.error('Error saving category:', error)
      toast.error(error.response?.data?.error || 'Failed to save category')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (category: any) => {
    setFormData({ name: category.name })
    setEditingId(category.id)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return
    
    setLoading(true)
    try {
      await deleteCategory(id)
      toast.success('Category deleted successfully')
      fetchCategories()
    } catch (error) {
      console.error('Error deleting category:', error)
      toast.error('Failed to delete category')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
      <div className='bg-white rounded-lg shadow-lg w-[500px] p-6 max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-lg font-semibold'>
            Manage Categories
          </h2>
          <button
          aria-label="Close"
            onClick={onCancel}
            className='text-gray-500 hover:text-gray-700'
          >
            <FaTimes size={20} />
          </button>
        </div>

        <div className='space-y-4'>
          <div>
            <label className='block font-semibold'>Category Name*</label>
            <div className='flex gap-2'>
              <input
                type='text'
                name='name'
                placeholder='e.g., About Surrogacy'
                value={formData.name}
                onChange={handleInputChange}
                className='w-full p-2 border rounded-md'
              />
              <button
              aria-label="Save category"
                onClick={handleSubmit}
                disabled={submitting}
                className='px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 disabled:opacity-50 whitespace-nowrap flex items-center gap-2'
              >
                {submitting && <FaSpinner className="animate-spin" />}
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button
                aria-label="Reset form"
                  onClick={resetForm}
                  className='px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100'
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          <div className='mt-6'>
            <h3 className='text-sm font-semibold mb-2'>Existing Categories</h3>
            {loading ? (
              <div className='flex justify-center my-4'>
                <FaSpinner className='animate-spin text-primary' size={24} />
              </div>
            ) : categories.length === 0 ? (
              <p className='text-gray-500 text-center py-4'>No categories found</p>
            ) : (
              <div className='border rounded-md divide-y'>
                {categories.map((category) => (
                  <div key={category.id} className='p-3 flex justify-between items-center'>
                    <span>{category.name}</span>
                    <div className='flex gap-2'>
                      <button
                      aria-label="Edit category"
                        onClick={() => handleEdit(category)}
                        className='p-1 text-blue-600 hover:text-blue-800'
                        title='Edit'
                      >
                        <FaEdit />
                      </button>
                      <button
                      aria-label="Delete category"
                        onClick={() => handleDelete(category.id)}
                        className='p-1 text-red-600 hover:text-red-800'
                        title='Delete'
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className='flex justify-end mt-6'>
          <button
          aria-label="Close"
            onClick={onCancel}
            className='px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100'
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddCategoryModal 
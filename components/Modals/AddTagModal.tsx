'use client'
import React, { useState, useEffect } from 'react'
import { FaTimes, FaEdit, FaTrash, FaSpinner } from 'react-icons/fa'
import { toast } from 'react-hot-toast'
import { getAllTags, createTag, updateTag, deleteTag } from '@/api/blog'

interface AddTagModalProps {
  onCancel: () => void
  onAddTag: () => void
  initialData?: any
}

const AddTagModal: React.FC<AddTagModalProps> = ({
  onCancel,
  onAddTag,
  initialData,
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
  })
  const [tags, setTags] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(initialData?.id || null)

  // Fetch tags on mount
  useEffect(() => {
    fetchTags()
  }, [])

  const fetchTags = async () => {
    setLoading(true)
    try {
      const response = await getAllTags()
      console.log('Tag response:', response)
      
      // Safely access the tags array
      const tagList = response?.tags || []
      console.log('Tag list:', tagList)
      
      setTags(tagList)
    } catch (error) {
      console.error('Error fetching tags:', error)
      setTags([]) // Use empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      toast.error('Tag name is required')
      return
    }

    setSubmitting(true)
    try {
      if (editingId) {
        // Update existing tag
        await updateTag(editingId, { name: formData.name })
        toast.success('Tag updated successfully')
      } else {
        // Create new tag
        await createTag({ name: formData.name })
        toast.success('Tag added successfully')
      }
      
      resetForm()
      fetchTags()
      // Do not close the modal
      // Only call callback if we're editing
      if (editingId) {
        onAddTag()
      }
    } catch (error: any) {
      console.error('Error saving tag:', error)
      toast.error(error.response?.data?.error || 'Failed to save tag')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (tag: any) => {
    setFormData({ name: tag.name })
    setEditingId(tag.id)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this tag?')) return
    
    setLoading(true)
    try {
      await deleteTag(id)
      toast.success('Tag deleted successfully')
      fetchTags()
    } catch (error) {
      console.error('Error deleting tag:', error)
      toast.error('Failed to delete tag')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
      <div className='bg-white rounded-lg shadow-lg w-[450px] p-6 max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-lg font-semibold'>
            Manage Tags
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
            <label className='block font-semibold'>Tag Name*</label>
            <div className='flex gap-2'>
              <input
                type='text'
                name='name'
                placeholder='e.g., Beginners'
                value={formData.name}
                onChange={handleInputChange}
                className='w-full p-2 border rounded-md'
              />
              <button
              aria-label="Save tag"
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
            <h3 className='text-sm font-semibold mb-2'>Existing Tags</h3>
            {loading ? (
              <div className='flex justify-center my-4'>
                <FaSpinner className='animate-spin text-primary' size={24} />
              </div>
            ) : tags.length === 0 ? (
              <p className='text-gray-500 text-center py-4'>No tags found</p>
            ) : (
              <div className='border rounded-md divide-y'>
                {tags.map((tag) => (
                  <div key={tag.id} className='p-3 flex justify-between items-center'>
                    <span>{tag.name}</span>
                    <div className='flex gap-2'>
                      <button
                      aria-label="Edit tag"
                        onClick={() => handleEdit(tag)}
                        className='p-1 text-blue-600 hover:text-blue-800'
                        title='Edit'
                      >
                        <FaEdit />
                      </button>
                      <button
                      aria-label="Delete tag"
                        onClick={() => handleDelete(tag.id)}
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

export default AddTagModal 
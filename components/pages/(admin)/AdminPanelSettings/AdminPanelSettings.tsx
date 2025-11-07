'use client'
import React, { useState } from 'react'
import Image from 'next/image'
import toast from 'react-hot-toast'
// import { useSession } from 'next-auth/react'

const AdminPanelSettings: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // const { data: session } = useSession()

  const handleUpdatePassword = async () => {
    // if (!session || !session.user?.email) {
    //   toast.error('Unable to retrieve user email. Please log in again.')
    //   return
    // }

    // const email = session.user.email // Use the email from the session
    // if (!currentPassword || !newPassword || !confirmPassword) {
    //   toast.error('Please fill out all fields.')
    //   return
    // }

    // if (newPassword !== confirmPassword) {
    //   toast.error('New password and confirmation do not match.')
    //   return
    // }

    // try {
    //   setIsSubmitting(true)

    //   const response = await fetch('/api/authenticate/reset-password', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({
    //       email,
    //       currentPassword, // Include the current password for validation
    //       newPassword,
    //     }),
    //   })

    //   const data = await response.json()
    //   if (response.status === 200 && data.success) {
    //     toast.success(data.message || 'Password updated successfully.')
    //     setCurrentPassword('')
    //     setNewPassword('')
    //     setConfirmPassword('')
    //   } else {
    //     toast.error(data.message || 'Failed to update the password.')
    //   }
    // } catch (error) {
    //   console.error('Error updating password:', error)
    //   toast.error('Something went wrong. Please try again.')
    // } finally {
    //   setIsSubmitting(false)
    // }
  }

  return (
    <div className='bg-white p-4 rounded-lg border shadow-md'>
      <h2 className='text-lg font-semibold mb-4'>Update Your Password</h2>
      {/* Current Password */}
      <div className='mb-4'>
        <label
          className='block text-sm font-medium mb-2'
          htmlFor='current-password'
        >
          Current Password <span className='text-red'>*</span>
        </label>
        <div className='relative'>
          <input
            type={showCurrentPassword ? 'text' : 'password'}
            id='current-password'
            className='w-full border text-sm font-medium rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
            placeholder='Enter your current password'
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <button
            type='button'
            className='absolute inset-y-0 right-3 flex items-center text-gray-500'
            onClick={() => setShowCurrentPassword((prev) => !prev)}
          >
            <span>
              {showCurrentPassword ? (
                'Hide'
              ) : (
               'Show'
              )}
            </span>
          </button>
        </div>
      </div>
      {/* New Password */}
      <div className='mb-4'>
        <label
          className='block text-sm font-medium mb-2'
          htmlFor='new-password'
        >
          New Password <span className='text-red'>*</span>
        </label>
        <div className='relative'>
          <input
            type={showNewPassword ? 'text' : 'password'}
            id='new-password'
            className='w-full border text-sm font-medium rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
            placeholder='Enter your new password'
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <button
            type='button'
            className='absolute inset-y-0 right-3 flex items-center text-gray-500'
            onClick={() => setShowNewPassword((prev) => !prev)}
          >
            <span>
              {showNewPassword ? (
                'Hide'
              ) : (
                'Show'
              )}
            </span>
          </button>
        </div>
      </div>
      {/* Confirm Password */}
      <div className='mb-6'>
        <label
          className='block text-sm font-medium mb-2'
          htmlFor='confirm-password'
        >
          Confirm Password <span className='text-red'>*</span>
        </label>
        <div className='relative'>
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            id='confirm-password'
            className='w-full border text-sm font-medium rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
            placeholder='Re-enter your new password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <button
            type='button'
            className='absolute inset-y-0 right-3 flex items-center text-gray-500'
            onClick={() => setShowConfirmPassword((prev) => !prev)}
          >
            <span>
              {showConfirmPassword ? (
                'Hide'
              ) : (
                'Show'
              )}
            </span>
          </button>
        </div>
      </div>
      {/* Update Button */}
      <div className='flex justify-end'>
        <button
          onClick={handleUpdatePassword}
          className='bg-primary text-white px-4 py-2.5 text-sm rounded-md'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Updating...' : 'Update Password'}
        </button>
      </div>
    </div>
  )
}

export default AdminPanelSettings

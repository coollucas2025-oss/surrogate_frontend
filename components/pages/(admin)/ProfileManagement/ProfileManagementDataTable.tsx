'use client'
import React, { useState } from 'react'
import { FaCheck, FaTimes, FaLock, FaUnlock, FaEnvelope } from 'react-icons/fa'
import ConfirmationModal from '@/components/Modals/ConfirmationModal'
import { deleteUser, verifySurrogate, verifyUserEmail, toggleUserBlock, resendVerificationEmail, resendProfileCompletionEmail } from '@/api/admin'
import { toast } from 'sonner'
import ProfileActionMenu from './ProfileActionMenu'

interface Profile {
  id: number
  email: string
  firstName?: string
  lastName?: string
  country?: string
  state?: string
  role?: string
  isVerified?: boolean
  isBlocked?: boolean
  registrationDate?: string
  lastLogin?: string
  emailVerified?: boolean
  lastEmailSent?: string | null
  emailsSentCount?: number
}

interface ProfileManagementDataTableProps {
  profiles: Profile[]
  activeTab: string
  loading: boolean
  selectedProfiles: Profile[]
  toggleProfileSelection: (profile: Profile) => void
  toggleAllSelection: () => void
  onEdit: (profile: Profile) => void
  onRefresh: () => void
}

const ProfileManagementDataTable: React.FC<ProfileManagementDataTableProps> = ({ 
  profiles, 
  activeTab,
  loading,
  selectedProfiles,
  toggleProfileSelection,
  toggleAllSelection,
  onEdit,
  onRefresh
}) => {
  const [profileToDelete, setProfileToDelete] = useState<number | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false)
  const [profileToVerify, setProfileToVerify] = useState<{id: number, isVerified: boolean} | null>(null)
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false)
  const [profileToBlock, setProfileToBlock] = useState<{id: number, isBlocked: boolean} | null>(null)
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [emailAction, setEmailAction] = useState<'verification' | 'completion'>('verification')
  const [profileToEmail, setProfileToEmail] = useState<number | null>(null)

  const handleDeleteClick = (profileId: number) => {
    setProfileToDelete(profileId)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!profileToDelete) return
    
    try {
      await deleteUser(profileToDelete)
      toast.success("Profile deleted successfully")
      setIsDeleteModalOpen(false)
      setProfileToDelete(null)
      onRefresh()
    } catch (error) {
      console.error("Error deleting profile:", error)
      toast.error("Failed to delete profile")
    }
  }

  const handleVerifyClick = (profileId: number, isCurrentlyVerified: boolean) => {
    setProfileToVerify({ id: profileId, isVerified: !isCurrentlyVerified })
    setIsVerifyModalOpen(true)
  }

  const handleConfirmVerify = async () => {
    if (!profileToVerify) return
    
    try {
      await verifyUserEmail(profileToVerify.id, profileToVerify.isVerified)
      toast.success(profileToVerify.isVerified 
        ? "User email has been verified" 
        : "User email verification has been removed")
      setIsVerifyModalOpen(false)
      setProfileToVerify(null)
      onRefresh()
    } catch (error) {
      console.error("Error updating email verification status:", error)
      toast.error("Failed to update email verification status")
    }
  }

  const handleBlockClick = (profileId: number, isCurrentlyBlocked: boolean) => {
    setProfileToBlock({ id: profileId, isBlocked: !isCurrentlyBlocked })
    setIsBlockModalOpen(true)
  }

  const handleConfirmBlock = async () => {
    if (!profileToBlock) return
    
    try {
      await toggleUserBlock(profileToBlock.id, profileToBlock.isBlocked)
      toast.success(profileToBlock.isBlocked 
        ? "User has been blocked" 
        : "User has been unblocked")
      setIsBlockModalOpen(false)
      setProfileToBlock(null)
      onRefresh()
    } catch (error) {
      console.error("Error toggling user block status:", error)
      toast.error("Failed to update user block status")
    }
  }

  const handleEmailClick = (profileId: number, type: 'verification' | 'completion') => {
    setProfileToEmail(profileId)
    setEmailAction(type)
    setIsEmailModalOpen(true)
  }

  const handleConfirmEmail = async () => {
    if (!profileToEmail) return
    
    try {
      if (emailAction === 'verification') {
        await resendVerificationEmail(profileToEmail)
        toast.success("Verification email sent successfully")
      } else {
        await resendProfileCompletionEmail(profileToEmail)
        toast.success("Profile completion reminder sent successfully")
      }
      setIsEmailModalOpen(false)
      setProfileToEmail(null)
      onRefresh()
    } catch (error) {
      console.error("Error sending email:", error)
      toast.error(`Failed to send ${emailAction} email`)
    }
  }

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Not available'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatDateTime = (dateString: string | null | undefined) => {
    if (!dateString) return 'Not sent'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className='bg-white shadow-md rounded-md p-6 text-center'>
        <p className="text-gray-500">Loading profiles...</p>
      </div>
    )
  }

  // Display card view for small screens
  const renderCardView = () => {
    return (
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {profiles.map((profile) => (
          <div key={profile.id} className="bg-white p-4 rounded-md shadow border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  className="mr-3 h-4 w-4"
                  checked={selectedProfiles.some(selected => selected.id === profile.id)}
                  onChange={() => toggleProfileSelection(profile)}
                  aria-label={`ui-select-profile-${profile.id}`}
                />
                <div>
                  <h3 className="font-bold text-lg">
                    {profile.firstName && profile.lastName 
                      ? `${profile.firstName} ${profile.lastName}`
                      : profile.email}
                  </h3>
                  {profile.firstName && <p className="text-sm text-gray-600">{profile.email}</p>}
                </div>
              </div>
              <ProfileActionMenu 
                profile={profile}
                activeTab={activeTab}
                onEdit={onEdit}
                onDelete={handleDeleteClick}
                onVerify={handleVerifyClick}
                onBlock={handleBlockClick}
                onSendEmail={handleEmailClick}
              />
            </div>
            
            <div className="space-y-2 text-sm mb-3">
              <div>
                <span className="font-medium">Role:</span> {profile.role || 'Not specified'}
              </div>
              <div>
                <span className="font-medium">Country:</span> {profile.country || 'Not specified'}
              </div>
              <div>
                <span className="font-medium">Registered:</span> {formatDate(profile.registrationDate)}
              </div>
              <div>
                <span className="font-medium">Last Login:</span> {formatDate(profile.lastLogin)}
              </div>
              
              <div className="flex items-center">
                <span className="font-medium mr-2">Email Verified:</span>
                {profile.emailVerified ? (
                  <span className="text-green-600 font-medium flex items-center">
                    <FaCheck className="mr-1" /> Yes
                  </span>
                ) : (
                  <span className="text-red-600 font-medium flex items-center">
                    <FaTimes className="mr-1" /> No
                  </span>
                )}
              </div>

              <div>
                <span className="font-medium">Last Email Sent:</span> {formatDateTime(profile.lastEmailSent)}
              </div>
              <div>
                <span className="font-medium">Emails Sent:</span> {profile.emailsSentCount || 0}
              </div>
              
              {activeTab === "UNVERIFIED" && (
                <div className="flex items-center">
                  <span className="font-medium mr-2">Profile Verified:</span>
                  <span className="text-red-600 font-medium flex items-center">
                    <FaTimes className="mr-1" /> No
                  </span>
                </div>
              )}
              
              {activeTab === "BLOCKED" && (
                <div className="flex items-center">
                  <span className="font-medium mr-2">Status:</span>
                  <span className="text-red-600 font-medium flex items-center">
                    <FaLock className="mr-1" /> Blocked
                  </span>
                </div>
              )}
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
                <th className='pl-4 py-4'>
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={profiles.length > 0 && selectedProfiles.length === profiles.length}
                    onChange={toggleAllSelection}
                    aria-label="ui-select-all-profiles"
                  />
                </th>
                <th className='px-4 py-4'>Name/Email</th>
                <th className='px-4 py-4'>Role</th>
                <th className='px-4 py-4'>Email Verified</th>
                <th className='px-4 py-4'>Last Sent</th>
                <th className='px-4 py-4'>No of Email Sent</th>
                {activeTab === "BLOCKED" && <th className='px-4 py-4'>Account Status</th>}
                <th className='px-4 py-4'>Registration Date</th>
                <th className='px-4 py-4'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.length > 0 ? (
                profiles.map((profile) => (
                  <tr key={profile.id} className='border-b border-lineColor'>
                    <td className='pl-4 py-5'>
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={selectedProfiles.some(selected => selected.id === profile.id)}
                        onChange={() => toggleProfileSelection(profile)}
                        aria-label={`ui-select-profile-${profile.id}`}
                      />
                    </td>
                    <td className='px-4 py-5 font-medium'>
                      {profile.firstName && profile.lastName 
                        ? <div>
                            <div>{profile.firstName} {profile.lastName}</div>
                            <div className="text-sm text-gray-600">{profile.email}</div>
                          </div>
                        : profile.email}
                    </td>
                    <td className='px-4 py-5'>{profile.role || 'Unknown'}</td>
                    <td className='px-4 py-5'>
                      {profile.emailVerified ? (
                        <span className="text-green-600 font-medium flex items-center">
                          <FaCheck className="mr-1" /> Yes
                        </span>
                      ) : (
                        <span className="text-red-600 font-medium flex items-center">
                          <FaTimes className="mr-1" /> No
                        </span>
                      )}
                    </td>
                    <td className='px-4 py-5'>{formatDateTime(profile.lastEmailSent)}</td>
                    <td className='px-4 py-5'>{profile.emailsSentCount || 0}</td>
                    {activeTab === "BLOCKED" && (
                      <td className='px-4 py-5'>
                        <span className="text-red-600 font-medium flex items-center">
                          <FaLock className="mr-1" /> Blocked
                        </span>
                      </td>
                    )}
                    <td className='px-4 py-5'>{formatDate(profile.registrationDate)}</td>
                    <td className='px-4 py-5'>
                      <ProfileActionMenu 
                        profile={profile}
                        activeTab={activeTab}
                        onEdit={onEdit}
                        onDelete={handleDeleteClick}
                        onVerify={handleVerifyClick}
                        onBlock={handleBlockClick}
                        onSendEmail={handleEmailClick}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className='py-4 text-center'>
                    No profiles found.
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
          title='Delete Profile'
          description='Are you sure you want to delete this profile? This action cannot be undone.'
          confirmButtonText='Delete'
          cancelButtonText='Cancel'
          loadingText='Deleting...'
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* Verify Confirmation Modal */}
      {isVerifyModalOpen && profileToVerify && (
        <ConfirmationModal
          title={profileToVerify.isVerified ? 'Verify Email Address' : 'Remove Verification'}
          description={profileToVerify.isVerified 
            ? 'Are you sure you want to verify this user\'s email address? This will allow them to log in to their account.'
            : 'Are you sure you want to remove verification from this user\'s email address? This will prevent them from logging in to their account.'}
          confirmButtonText={profileToVerify.isVerified ? 'Verify' : 'Remove Verification'}
          cancelButtonText='Cancel'
          loadingText={profileToVerify.isVerified ? 'Verifying...' : 'Removing Verification...'}
          onConfirm={handleConfirmVerify}
          onCancel={() => setIsVerifyModalOpen(false)}
        />
      )}

      {/* Block/Unblock Confirmation Modal */}
      {isBlockModalOpen && profileToBlock && (
        <ConfirmationModal
          title={profileToBlock.isBlocked ? 'Block User' : 'Unblock User'}
          description={profileToBlock.isBlocked 
            ? 'Are you sure you want to block this user? They will not be able to log in.'
            : 'Are you sure you want to unblock this user? They will regain access to their account.'}
          confirmButtonText={profileToBlock.isBlocked ? 'Block' : 'Unblock'}
          cancelButtonText='Cancel'
          loadingText={profileToBlock.isBlocked ? 'Blocking...' : 'Unblocking...'}
          onConfirm={handleConfirmBlock}
          onCancel={() => setIsBlockModalOpen(false)}
        />
      )}

      {/* Send Email Confirmation Modal */}
      {isEmailModalOpen && (
        <ConfirmationModal
          title={emailAction === 'verification' ? 'Resend Verification Email' : 'Send Profile Completion Reminder'}
          description={emailAction === 'verification'
            ? 'Are you sure you want to resend the email verification link to this user?'
            : 'Are you sure you want to send a profile completion reminder to this user?'}
          confirmButtonText='Send Email'
          cancelButtonText='Cancel'
          loadingText='Sending...'
          onConfirm={handleConfirmEmail}
          onCancel={() => setIsEmailModalOpen(false)}
        />
      )}
    </>
  )
}

export default ProfileManagementDataTable 
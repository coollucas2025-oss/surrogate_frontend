'use client'
import React, { useState } from 'react'
import { FaLock, FaUnlock } from 'react-icons/fa'
import ConfirmationModal from '@/components/Modals/ConfirmationModal'
import { deleteUser, toggleUserBlock } from '@/api/admin'
import { toast } from 'sonner'
import ProfileActionMenu from '../ProfileManagement/ProfileActionMenu'

interface Profile {
  id: number
  email: string
  firstName?: string
  lastName?: string
  country?: string
  state?: string
  role?: string
  isBlocked?: boolean
  registrationDate?: string
  lastLogin?: string
  emailVerified?: boolean
}

interface BlockedMembersDataTableProps {
  profiles: Profile[]
  loading: boolean
  selectedProfiles: Profile[]
  toggleProfileSelection: (profile: Profile) => void
  toggleAllSelection: () => void
  onEdit: (profile: Profile) => void
  onRefresh: () => void
}

const BlockedMembersDataTable: React.FC<BlockedMembersDataTableProps> = ({ 
  profiles, 
  loading,
  selectedProfiles,
  toggleProfileSelection,
  toggleAllSelection,
  onEdit,
  onRefresh
}) => {
  const [profileToDelete, setProfileToDelete] = useState<number | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isUnblockModalOpen, setIsUnblockModalOpen] = useState(false)
  const [profileToUnblock, setProfileToUnblock] = useState<number | null>(null)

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

  const handleUnblockClick = (profileId: number, isCurrentlyBlocked: boolean) => {
    setProfileToUnblock(profileId)
    setIsUnblockModalOpen(true)
  }

  const handleConfirmUnblock = async () => {
    if (!profileToUnblock) return
    
    try {
      await toggleUserBlock(profileToUnblock, false) // false to unblock
      toast.success("User has been unblocked")
      setIsUnblockModalOpen(false)
      setProfileToUnblock(null)
      onRefresh()
    } catch (error) {
      console.error("Error unblocking user:", error)
      toast.error("Failed to unblock user")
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

  if (loading) {
    return (
      <div className='bg-white shadow-md rounded-md p-6 text-center'>
        <p className="text-gray-500">Loading blocked members...</p>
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
                activeTab="BLOCKED"
                onEdit={onEdit}
                onDelete={handleDeleteClick}
                onBlock={handleUnblockClick}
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
                <span className="font-medium mr-2">Status:</span>
                <span className="text-red-600 font-medium flex items-center">
                  <FaLock className="mr-1" /> Blocked
                </span>
              </div>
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
                <th className='px-4 py-4'>Country</th>
                <th className='px-4 py-4'>Account Status</th>
                <th className='px-4 py-4'>Registration Date</th>
                <th className='px-4 py-4'>Last Login</th>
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
                    <td className='px-4 py-5'>{profile.country || 'Not specified'}</td>
                    <td className='px-4 py-5'>
                      <span className="text-red-600 font-medium flex items-center">
                        <FaLock className="mr-1" /> Blocked
                      </span>
                    </td>
                    <td className='px-4 py-5'>{formatDate(profile.registrationDate)}</td>
                    <td className='px-4 py-5'>{formatDate(profile.lastLogin)}</td>
                    <td className='px-4 py-5'>
                      <ProfileActionMenu 
                        profile={profile}
                        activeTab="BLOCKED"
                        onEdit={onEdit}
                        onDelete={handleDeleteClick}
                        onBlock={handleUnblockClick}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className='py-4 text-center'>
                    No blocked members found.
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

      {/* Unblock Confirmation Modal */}
      {isUnblockModalOpen && (
        <ConfirmationModal
          title='Unblock User'
          description='Are you sure you want to unblock this user? They will regain access to their account.'
          confirmButtonText='Unblock'
          cancelButtonText='Cancel'
          loadingText='Unblocking...'
          onConfirm={handleConfirmUnblock}
          onCancel={() => setIsUnblockModalOpen(false)}
        />
      )}
    </>
  )
}

export default BlockedMembersDataTable 
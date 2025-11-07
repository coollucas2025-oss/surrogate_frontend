'use client'
import React, { useState } from 'react'
import { FaEdit, FaTrash, FaLock, FaUnlock, FaCheck, FaTimes, FaEllipsisV, FaEnvelope } from 'react-icons/fa'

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

interface ProfileActionMenuProps {
  profile: Profile
  activeTab: string
  onEdit: (profile: Profile) => void
  onDelete: (profileId: number) => void
  onVerify?: (profileId: number, isCurrentlyVerified: boolean) => void
  onBlock?: (profileId: number, isCurrentlyBlocked: boolean) => void
  onSendEmail?: (profileId: number, type: 'verification' | 'completion') => void
}

const ProfileActionMenu: React.FC<ProfileActionMenuProps> = ({ 
  profile, 
  activeTab, 
  onEdit, 
  onDelete, 
  onVerify, 
  onBlock,
  onSendEmail
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleMenuToggle = (e) => {
    e.stopPropagation()
    setIsModalOpen(!isModalOpen)
  }

  const handleAction = (action, e) => {
    e.stopPropagation()
    action()
    setIsModalOpen(false)
  }

  // Stop propagation of clicks inside modal to prevent closing
  const handleModalClick = (e) => {
    e.stopPropagation()
  }

  const getName = () => {
    if (profile.firstName && profile.lastName) {
      return `${profile.firstName} ${profile.lastName}`;
    }
    
    if (profile.firstName) {
      return profile.firstName;
    }
    
    return profile.email;
  }

  return (
    <>
      <button
        onClick={handleMenuToggle}
        className="p-2 rounded-full hover:bg-gray-100"
        title="Actions"
        aria-label="ui-open-profile-actions"
      >
        <FaEllipsisV className="text-gray-600" />
      </button>
      
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-72 max-w-md" 
            onClick={handleModalClick}
          >
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="font-medium text-lg">Actions for {getName()}</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="ui-close-profile-actions"
              >
                <FaTimes />
              </button>
            </div>
            
            <ul className="py-2">
              {/* Edit Profile option for all tabs */}
              <li>
                <button
                  onClick={(e) => handleAction(() => onEdit(profile), e)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  aria-label="ui-edit-profile"
                >
                  <FaEdit className="mr-3 text-orange-600" /> Edit Profile
                </button>
              </li>
              
              {/* Tab-specific actions */}
              {activeTab === 'UNVERIFIED' && onVerify && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onVerify(profile.id, !!profile.isVerified), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label="ui-verify-email-address"
                  >
                    <FaCheck className="mr-3 text-green-600" /> Verify Email Address
                  </button>
                </li>
              )}
              
              {activeTab === 'UNVERIFIED' && onSendEmail && !profile.emailVerified && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onSendEmail(profile.id, 'verification'), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex rounded-full items-center"
                    aria-label="ui-resend-verification-email"
                  >
                    <FaEnvelope className="mr-3 text-blue" /> Resend Verification
                  </button>
                </li>
              )}
              
              {activeTab === 'PHANTOM' && onSendEmail && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onSendEmail(profile.id, 'completion'), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label="ui-resend-completion-email"
                  >
                    <FaEnvelope className="mr-3 text-blue-600" /> Resend Completion Email
                  </button>
                </li>
              )}
              
              {activeTab === 'BLOCKED' && onBlock && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onBlock(profile.id, !!profile.isBlocked), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label="ui-unblock-user"
                  >
                    <FaUnlock className="mr-3 text-green-600" /> Unblock User
                  </button>
                </li>
              )}
              
              {/* Delete action for all tabs */}
              <li className="border-t border-gray-200">
                <button
                  onClick={(e) => handleAction(() => onDelete(profile.id), e)}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                  aria-label="ui-delete-profile"
                >
                  <FaTrash className="mr-3" /> Delete Profile
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfileActionMenu; 
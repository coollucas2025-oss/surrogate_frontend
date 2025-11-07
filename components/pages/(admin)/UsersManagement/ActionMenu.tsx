"use client";
import React, { useState } from "react";
import {
  FaEye,
  FaEdit,
  FaTrash,
  FaLock,
  FaUnlock,
  FaCheck,
  FaTimes,
  FaEllipsisV,
  FaKey,
  FaTimes as FaClose,
} from "react-icons/fa";

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  membership?: string;
  isVerified?: boolean;
  isBlocked?: boolean;
  registrationDate?: string;
  lastLogin?: string;
  role?: string;
  agencyName?: string
  agencyEmail?: string
  agencyId?: number
  surrogateId?: number
  parentId?: number
}

interface ActionMenuProps {
  user: User;
  userType: string;
  onEdit: (user: User) => void;
  onDelete: (userId: number) => void;
  onVerify: (userId: number, isCurrentlyVerified: boolean) => void;
  onBlock: (userId: number, isCurrentlyBlocked: boolean) => void;
  onPasswordReset: (email: string) => void;
  onViewChatHistory?: (user: User) => void;
}

const ActionMenu: React.FC<ActionMenuProps> = ({
  user,
  userType,
  onEdit,
  onDelete,
  onVerify,
  onBlock,
  onPasswordReset,
  onViewChatHistory,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleMenuToggle = (e) => {
    e.stopPropagation();
    setIsModalOpen(!isModalOpen);
  };

  const handleAction = (action, e) => {
    e.stopPropagation();
    action();
    setIsModalOpen(false);
  };

  // Stop propagation of clicks inside modal to prevent closing
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  return (
    <>
      <button
        onClick={handleMenuToggle}
        className="p-2 rounded-full hover:bg-gray-100"
        title="Actions"
        aria-label="Open actions menu"
      >
        <FaEllipsisV className="text-gray-600" />
      </button>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="bg-white rounded-lg shadow-xl w-72 max-w-md" onClick={handleModalClick}>
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="font-medium text-lg">
                Actions for {user.firstName} {user.lastName}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close actions menu"
              >
                <FaClose />
              </button>
            </div>

            <ul className="py-2">
              {/* <li>
                <button
                  onClick={(e) => handleAction(() => window.open(`/admin/users/${user.id}`, '_blank'), e)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <FaEye className="mr-3 text-blue-600" /> View Profile
                </button>
              </li> */}
              <li>
                <button
                  onClick={(e) => handleAction(() => onEdit(user), e)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  aria-label="Edit user profile"
                >
                  <FaEdit className="mr-3 text-orange-600" /> Edit User
                </button>
              </li>
              {onViewChatHistory && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onViewChatHistory(user), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label="View chat history"
                  >
                    <FaEye className="mr-3 text-blue-600" /> View Chat History
                  </button>
                </li>
              )}
              <li>
                <button
                  onClick={(e) => handleAction(() => onPasswordReset(user.email), e)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  aria-label="Reset user password"
                >
                  <FaKey className="mr-3 text-yellow-600" /> Reset Password
                </button>
              </li>
              {(userType === "SURROGATE" ||
                (userType === "AGENCY_REPRESENTED" && user.role === "SURROGATE")) && (
                // ||  (user.role === "AGENCY_CLIENT" && user.surrogateId && !user.parentId)
                <li>
                  <button
                    onClick={(e) => handleAction(() => onVerify(user.id, !!user.isVerified), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label={user.isVerified ? "Remove surrogate verification" : "Verify surrogate"}
                  >
                    {user.isVerified ? (
                      <>
                        <FaTimes className="mr-3 text-red-600" /> Remove Verification
                      </>
                    ) : (
                      <>
                        <FaCheck className="mr-3 text-green-600" /> Verify Surrogate
                      </>
                    )}
                  </button>
                </li>
              )}
              <li>
                <button
                  onClick={(e) => handleAction(() => onBlock(user.id, !!user.isBlocked), e)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  aria-label={user.isBlocked ? "Unblock user" : "Block user"}
                >
                  {user.isBlocked ? (
                    <>
                      <FaUnlock className="mr-3 text-green-600" /> Unblock User
                    </>
                  ) : (
                    <>
                      <FaLock className="mr-3 text-orange-600" /> Block User
                    </>
                  )}
                </button>
              </li>
              <li className="border-t border-gray-200">
                <button
                  onClick={(e) => handleAction(() => onDelete(user.id), e)}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                  aria-label="Delete user"
                >
                  <FaTrash className="mr-3" /> Delete User
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default ActionMenu;

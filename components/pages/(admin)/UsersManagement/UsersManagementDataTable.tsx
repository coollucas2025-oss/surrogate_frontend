"use client";
import React, { useState } from "react";
import { FaCheck, FaTimes, FaLock, FaUnlock, FaUserMd, FaUsers } from "react-icons/fa";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import { deleteUser, verifySurrogate, toggleUserBlock, bulkSendPasswordReset } from "@/api/admin";
import { toast } from "sonner";
import ActionMenu from "./ActionMenu";
import ChatHistoryModal from "./ChatHistoryModal";
import Link from "next/link";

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
  agencyName?: string;
  agencyEmail?: string;
  agencyId?: number;
  surrogateId?: number;
  parentId?: number;
  ipLocation?: {
    ip: string;
    ipCountry: string;
    ipState: string;
    ipCity: string;
    matchStatus: {
      className: string;
      text: string;
    };
    locationMatch: {
      countryMatch: boolean;
      stateMatch: boolean;
      matchType: 'full' | 'partial' | 'none';
    };
  };
}

interface UsersManagementDataTableProps {
  users: User[];
  userType: string;
  loading: boolean;
  selectedUsers: User[];
  toggleUserSelection: (user: User) => void;
  toggleAllSelection: () => void;
  onEdit: (user: User) => void;
  onRefresh: () => void;
  onViewChatHistory: (user: User) => void;
  onSort: (field: string) => void;
  sortField: string;
  sortOrder: string;
  getSortIcon: (field: string) => React.ReactNode;
}

const UsersManagementDataTable: React.FC<UsersManagementDataTableProps> = ({
  users,
  userType,
  loading,
  selectedUsers,
  toggleUserSelection,
  toggleAllSelection,
  onEdit,
  onRefresh,
  onViewChatHistory,
  onSort,
  sortField,
  sortOrder,
  getSortIcon,
}) => {
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [userToBlock, setUserToBlock] = useState<{ id: number; isBlocked: boolean } | null>(null);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [userToVerify, setUserToVerify] = useState<{ id: number; isVerified: boolean } | null>(
    null
  );
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);
  const [emailForReset, setEmailForReset] = useState<string | null>(null);
  const [isChatHistoryModalOpen, setIsChatHistoryModalOpen] = useState(false);
  const [selectedUserForChat, setSelectedUserForChat] = useState<User | null>(null);

  const handleDeleteClick = (userId: number) => {
    setUserToDelete(userId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await deleteUser(userToDelete);
      toast.success("User deleted successfully");
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      onRefresh();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };

  const handleBlockClick = (userId: number, isCurrentlyBlocked: boolean) => {
    setUserToBlock({ id: userId, isBlocked: !isCurrentlyBlocked });
    setIsBlockModalOpen(true);
  };

  const handleConfirmBlock = async () => {
    if (!userToBlock) return;

    try {
      await toggleUserBlock(userToBlock.id, userToBlock.isBlocked);
      toast.success(userToBlock.isBlocked ? "User has been blocked" : "User has been unblocked");
      setIsBlockModalOpen(false);
      setUserToBlock(null);
      onRefresh();
    } catch (error) {
      console.error("Error toggling user block status:", error);
      toast.error("Failed to update user block status");
    }
  };

  const handleVerifyClick = (userId: number, isCurrentlyVerified: boolean) => {
    setUserToVerify({ id: userId, isVerified: !isCurrentlyVerified });
    setIsVerifyModalOpen(true);
  };

  const handleConfirmVerify = async () => {
    if (!userToVerify) return;

    try {
      await verifySurrogate(userToVerify.id, userToVerify.isVerified);
      toast.success(
        userToVerify.isVerified
          ? "Surrogate has been verified"
          : "Surrogate verification has been removed"
      );
      setIsVerifyModalOpen(false);
      setUserToVerify(null);
      onRefresh();
    } catch (error) {
      console.error("Error updating surrogate verification status:", error);
      toast.error("Failed to update verification status");
    }
  };

  const handlePasswordResetClick = (email: string) => {
    setEmailForReset(email);
    setIsPasswordResetModalOpen(true);
  };

  const handleConfirmPasswordReset = async () => {
    if (!emailForReset) return;

    try {
      await bulkSendPasswordReset([emailForReset]);
      toast.success("Password reset email has been sent");
      setIsPasswordResetModalOpen(false);
      setEmailForReset(null);
    } catch (error) {
      console.error("Error sending password reset email:", error);
      toast.error("Failed to send password reset email");
    }
  };

  const handleViewChatHistory = (user: User) => {
    setSelectedUserForChat(user);
    setIsChatHistoryModalOpen(true);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Not available";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getLocationCircle = (user: User) => {
    if (!user.ipLocation) return null;
    
    const { matchType } = user.ipLocation.locationMatch;
    const { ipCountry, ipState } = user.ipLocation;
    
    switch (matchType) {
      case 'full':
        return <span className="inline-block w-3 h-3 bg-green text-green rounded-full mr-2" title={`IP: ${ipCountry}, ${ipState}`}></span>;
      case 'partial':
        return <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mr-2" title={`IP: ${ipCountry}, ${ipState}`}></span>;
      case 'none':
        return <span className="inline-block w-3 h-3 bg-[#ff0033] text-[#ff0033] rounded-full mr-2" title={`IP: ${ipCountry}, ${ipState}`}></span>;
      default:
        return null;
    }
  };

  const SortableHeader = ({ field, children, className = "" }) => (
    <th
      className={`px-4 py-4 cursor-pointer hover:bg-gray-50 select-none ${className}`}
      onClick={() => onSort(field)}
    >
      <div className="flex items-center">
        {children}
        {getSortIcon(field)}
      </div>
    </th>
  );

  if (loading) {
    return (
      <div className="bg-white shadow-md rounded-md p-6 text-center">
        <p className="text-gray-500">Loading users...</p>
      </div>
    );
  }

  // console.log('users', users);

  // Display card view for small screens
  const renderCardView = () => {
    return (
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {users.map((user) => (
          <div key={user.id} className="bg-white p-4 rounded-md shadow border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  className="mr-3 h-4 w-4"
                  checked={selectedUsers.some((selected) => selected.id === user.id)}
                  onChange={() => toggleUserSelection(user)}
                  aria-label={`Select ${user.firstName} ${user.lastName} for bulk actions`}
                />
                <div>
                  <h3 className="font-bold text-lg">
                    <Link
                      href={
                        user.role === "PARENT"
                          ? `/parents/${user.id}`
                          : user.role === "AGENCY"
                          ? `/agencies/${user.id}`
                          : user.role === "SURROGATE"
                          ? `/surrogates/${user.id}`
                          : "#"
                      }
                      className="hover:underline text-blue-600"
                    >
                      {getLocationCircle(user)}
                      {user.firstName} {user.lastName}
                    </Link>
                  </h3>
                  {userType === "AGENCY_REPRESENTED" ? (
                    <p className="text-sm text-gray-600">{user.agencyEmail}</p>
                  ) : (
                    <p className="text-sm text-gray-600">{user.email}</p>
                  )}
                  {(userType === "AGENCY_REPRESENTED" || user.role === "AGENCY_CLIENT") && (
                    <p className="text-xs text-gray-500 mt-1 flex items-center">
                      {user.role === "SURROGATE" || (user.surrogateId && !user.parentId) ? (
                        <>
                          <FaUserMd className="mr-1" /> Surrogate
                        </>
                      ) : (
                        <>
                          <FaUsers className="mr-1" /> Parent
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>
              {userType !== "AGENCY_REPRESENTED" && (
                <ActionMenu
                  user={user}
                  userType={userType}
                  onEdit={onEdit}
                  onDelete={handleDeleteClick}
                  onVerify={handleVerifyClick}
                  onBlock={handleBlockClick}
                  onPasswordReset={handlePasswordResetClick}
                  onViewChatHistory={handleViewChatHistory}
                />
              )}
            </div>

            <div className="space-y-2 text-sm mb-3">
              <div>
                <span className="font-medium">Country:</span> {user.country || "Not specified"}
              </div>
              {userType === "AGENCY_REPRESENTED" && (
                <div>
                  <span className="font-medium">Agency:</span> {user.agencyName}
                </div>
              )}
              <div>
                <span className="font-medium">Registered:</span> {formatDate(user.registrationDate)}
              </div>
              {userType !== "AGENCY_REPRESENTED" && (
                <div>
                  <span className="font-medium">Last Login:</span> {formatDate(user.lastLogin)}
                </div>
              )}

              {userType === "SURROGATE" && (
                <div className="flex items-center">
                  <span className="font-medium mr-2">Verified:</span>
                  {user.isVerified ? (
                    <span className="text-green font-medium flex items-center">
                      <FaCheck className="mr-1" /> Yes
                    </span>
                  ) : (
                    <span className="text-red-600 font-medium flex items-center">
                      <FaTimes className="mr-1" /> No
                    </span>
                  )}
                </div>
              )}

              {userType !== "AGENCY_REPRESENTED" && (
                <div className="flex items-center">
                  <span className="font-medium mr-2">Status:</span>
                  {user.isBlocked ? (
                    <span className="text-red font-medium flex items-center">
                      <FaLock className="mr-1" /> Blocked
                    </span>
                  ) : (
                    <span className="text-green font-medium flex items-center">
                      <FaUnlock className="mr-1" /> Active
                    </span>
                  )}
                </div>
              )}

              {userType !== "AGENCY_REPRESENTED" && (
                <div>
                  <span className="font-medium">Membership:</span>
                  <span
                    className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                      user.membership === "PREMIUM"
                        ? "bg-green/10 text-green"
                        : user.membership === "ELITE"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {user.membership || "Free"}
                  </span>
                </div>
              )}



            </div>
          </div>
        ))}
      </div>
    );
  };

  // Table view for larger screens
  const renderTableView = () => {
    return (
      <div className="hidden sm:block bg-white shadow-md rounded-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-background text-black">
              <tr>
                <th className="pl-4 py-4">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={users.length > 0 && selectedUsers.length === users.length}
                    onChange={toggleAllSelection}
                    aria-label="Select all users for bulk actions"
                  />
                </th>
                <SortableHeader field="firstName">Name</SortableHeader>
                {userType === "AGENCY_REPRESENTED" ? (
                  <SortableHeader field="agencyEmail">Agency Email</SortableHeader>
                ) : (
                  <SortableHeader field="email">Email</SortableHeader>
                )}
                {userType === "AGENCY_REPRESENTED" && (
                  <SortableHeader field="agencyName">Agency</SortableHeader>
                )}
                {userType !== "AGENCY_REPRESENTED" && (
                  <SortableHeader field="membership">Membership</SortableHeader>
                )}
                <SortableHeader field="country">Country</SortableHeader>
                {userType === "SURROGATE" && (
                  <SortableHeader field="isVerified">Verified</SortableHeader>
                )}
                {userType !== "AGENCY_REPRESENTED" && (
                  <SortableHeader field="isBlocked">Status</SortableHeader>
                )}
                <SortableHeader field="createdAt">Registration Date</SortableHeader>
                {userType !== "AGENCY_REPRESENTED" && (
                  <SortableHeader field="lastLogin">Last Login</SortableHeader>
                )}
                {userType !== "AGENCY_REPRESENTED" && <th className="px-4 py-4">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-lineColor">
                    <td className="pl-4 py-5">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={selectedUsers.some((selected) => selected.id === user.id)}
                        onChange={() => toggleUserSelection(user)}
                        aria-label={`Select ${user.firstName} ${user.lastName} for bulk actions`}
                      />
                    </td>
                    <td className="px-4 py-5 font-medium">
                      <div>
                        {(userType !== "AGENCY_REPRESENTED" || user.role !== "AGENCY_CLIENT") && (
                          <Link
                            href={
                              user.role === "PARENT"
                                ? `/parents/${user.id}`
                                : user.role === "AGENCY"
                                ? `/agencies/${user.id}`
                                : user.role === "SURROGATE"
                                ? `/surrogates/${user.id}`
                                : "#"
                            }
                            className="hover:underline text-black"
                          >
                            {getLocationCircle(user)}
                            {user.firstName} {user.lastName}
                          </Link>
                        )}

                        {(userType === "AGENCY_REPRESENTED" || user.role === "AGENCY_CLIENT") && (
                          <div className="text-xs text-gray-500 mt-1 flex items-center">
                            {user.role === "SURROGATE" || (user.surrogateId && !user.parentId) ? (
                              <Link
                                href={`/surrogates/${user.id}`}
                                className="hover:underline text-black"
                              >
                                {getLocationCircle(user)}
                                {user.firstName} {user.lastName}
                              </Link>
                            ) : (
                              <Link
                                href={`/parents/${user.id}`}
                                className="hover:underline text-black"
                              >
                                {getLocationCircle(user)}
                                {user.firstName} {user.lastName}
                              </Link>
                            )}
                          </div>
                        )}

                        {(userType === "AGENCY_REPRESENTED" || user.role === "AGENCY_CLIENT") && (
                          <div className="text-xs text-gray-500 mt-1 flex items-center">
                            {user.role === "SURROGATE" || (user.surrogateId && !user.parentId) ? (
                              <>
                                <FaUserMd className="mr-1" /> Surrogate
                              </>
                            ) : (
                              <>
                                <FaUsers className="mr-1" /> Parent
                              </>
                            )}
                          </div>
                        )}



                      </div>
                    </td>
                    <td className="px-4 py-5">
                      {userType === "AGENCY_REPRESENTED" ? user.agencyEmail : user.email}
                    </td>
                    {userType === "AGENCY_REPRESENTED" && (
                      <td className="px-4 py-5">{user.agencyName}</td>
                    )}
                    {userType !== "AGENCY_REPRESENTED" && (
                      <td className="px-4 py-5">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            user.membership === "PREMIUM"
                              ? "bg-green/10 text-green"
                              : user.membership === "ELITE"
                              ? "bg-blue/10 text-blue"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {user.membership || "Free"}
                        </span>
                      </td>
                    )}
                    <td className="px-4 py-5">{user.country || "Not specified"}</td>
                    {userType === "SURROGATE" && (
                      <td className="px-4 py-5">
                        {user.isVerified ? (
                          <span className="text-green font-medium flex items-center">
                            <FaCheck className="mr-1" /> Yes
                          </span>
                        ) : (
                          <span className="text-red-600 font-medium flex items-center">
                            <FaTimes className="mr-1" /> No
                          </span>
                        )}
                      </td>
                    )}
                    {userType !== "AGENCY_REPRESENTED" && (
                      <td className="px-4 py-5">
                        {user.isBlocked ? (
                          <span className="text-red-600 font-medium flex items-center">
                            <FaLock className="mr-1" /> Blocked
                          </span>
                        ) : (
                          <span className="text-green font-medium flex items-center">
                            <FaUnlock className="mr-1" /> Active
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-5">{formatDate(user.registrationDate)}</td>
                    {userType !== "AGENCY_REPRESENTED" && (
                      <td className="px-4 py-5">{formatDate(user.lastLogin)}</td>
                    )}
                    {userType !== "AGENCY_REPRESENTED" && (
                      <td className="px-4 py-5">
                        <ActionMenu
                          user={user}
                          userType={userType}
                          onEdit={onEdit}
                          onDelete={handleDeleteClick}
                          onVerify={handleVerifyClick}
                          onBlock={handleBlockClick}
                          onPasswordReset={handlePasswordResetClick}
                          onViewChatHistory={handleViewChatHistory}
                        />
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={userType === "AGENCY_REPRESENTED" ? 6 : 10}
                    className="py-4 text-center"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderCardView()}
      {renderTableView()}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title="Delete User"
          description="Are you sure you want to delete this user? This action cannot be undone."
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* Block/Unblock Confirmation Modal */}
      {isBlockModalOpen && userToBlock && (
        <ConfirmationModal
          title={userToBlock.isBlocked ? "Block User" : "Unblock User"}
          description={
            userToBlock.isBlocked
              ? "Are you sure you want to block this user? They will not be able to log in."
              : "Are you sure you want to unblock this user? They will regain access to their account."
          }
          confirmButtonText={userToBlock.isBlocked ? "Block" : "Unblock"}
          cancelButtonText="Cancel"
          loadingText={userToBlock.isBlocked ? "Blocking..." : "Unblocking..."}
          onConfirm={handleConfirmBlock}
          onCancel={() => setIsBlockModalOpen(false)}
        />
      )}

      {/* Verify/Unverify Confirmation Modal */}
      {isVerifyModalOpen && userToVerify && (
        <ConfirmationModal
          title={userToVerify.isVerified ? "Verify Surrogate" : "Remove Verification"}
          description={
            userToVerify.isVerified
              ? "Are you sure you want to verify this surrogate? This will mark their profile as verified."
              : "Are you sure you want to remove verification from this surrogate?"
          }
          confirmButtonText={userToVerify.isVerified ? "Verify" : "Remove Verification"}
          cancelButtonText="Cancel"
          loadingText={userToVerify.isVerified ? "Verifying..." : "Removing Verification..."}
          onConfirm={handleConfirmVerify}
          onCancel={() => setIsVerifyModalOpen(false)}
        />
      )}

      {/* Password Reset Confirmation Modal */}
      {isPasswordResetModalOpen && emailForReset && (
        <ConfirmationModal
          title="Send Password Reset"
          description={`Are you sure you want to send a password reset email to ${emailForReset}?`}
          confirmButtonText="Send"
          cancelButtonText="Cancel"
          loadingText="Sending..."
          onConfirm={handleConfirmPasswordReset}
          onCancel={() => setIsPasswordResetModalOpen(false)}
        />
      )}

      {/* Chat History Modal */}
      {isChatHistoryModalOpen && selectedUserForChat && (
        <ChatHistoryModal
          user={selectedUserForChat}
          onClose={() => {
            setIsChatHistoryModalOpen(false);
            setSelectedUserForChat(null);
          }}
        />
      )}
    </>
  );
};

export default UsersManagementDataTable;

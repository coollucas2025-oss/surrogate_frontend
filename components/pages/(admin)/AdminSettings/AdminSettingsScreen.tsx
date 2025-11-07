"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import {
  IoMdAdd,
  IoMdTrash,
  IoMdEye,
  IoMdEyeOff,
  IoMdKey,
  IoMdPeople,
  IoMdPerson,
} from "react-icons/io";
import { getAdminUsers, createAdminUser, deleteAdminUser, changeAdminPassword } from "@/api/admin";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";

interface AdminUser {
  id: number;
  email: string;
  role: string;
  emailVerified: boolean;
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminUsersResponse {
  adminUsers: AdminUser[];
  total: number;
  totalPages: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

const AdminSettingsScreen = () => {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<AdminUser | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    formState: { errors: errorsCreate, isSubmitting: isCreating },
  } = useForm();

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: errorsPassword, isSubmitting: isChangingPassword },
  } = useForm();

  // Fetch admin users
  const fetchAdminUsers = async () => {
    try {
      setLoading(true);
      const response: AdminUsersResponse = await getAdminUsers();
      setAdminUsers(response.adminUsers);
    } catch (error) {
      console.error("Error fetching admin users:", error);
      toast.error("Failed to fetch admin users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminUsers();
  }, []);

  // Create new admin user
  const onCreateAdmin = async (data: { email: string; password: string }) => {
    try {
      await createAdminUser(data);
      toast.success("Admin user created successfully");
      setShowCreateForm(false);
      resetCreate();
      fetchAdminUsers();
    } catch (error: any) {
      console.error("Error creating admin user:", error);
      toast.error(error.response?.data?.message || "Failed to create admin user");
    }
  };

  // Delete admin user
  const onDeleteAdmin = async () => {
    if (!selectedAdmin) return;

    try {
      await deleteAdminUser(selectedAdmin.id);
      toast.success("Admin user deleted successfully");
      setSelectedAdmin(null);
      setIsDeleteModalOpen(false);
      fetchAdminUsers();
    } catch (error: any) {
      console.error("Error deleting admin user:", error);
      toast.error(error.response?.data?.message || "Failed to delete admin user");
    }
  };

  // Change admin password
  const onChangePassword = async (data: { currentPassword: string; newPassword: string }) => {
    if (!selectedAdmin) return;

    try {
      await changeAdminPassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        adminId: selectedAdmin.id,
      });

      toast.success("Password changed successfully");
      setShowPasswordForm(false);
      setSelectedAdmin(null);
      resetPassword();
    } catch (error: any) {
      console.error("Error changing password:", error);
      toast.error(error.response?.data?.message || "Failed to change password");
    }
  };

  const handleDeleteClick = (admin: AdminUser) => {
    setSelectedAdmin(admin);
    setIsDeleteModalOpen(true);
  };

  const handleChangePasswordClick = (admin: AdminUser) => {
    setSelectedAdmin(admin);
    setShowPasswordForm(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br sm:p-1 md:p-3 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 lg:gap-3 mb-2md:mb-4">
            <div className="p-3 bg-gradient-to-r from-blue/80 to-purple-600 rounded-xl">
              <IoMdPerson className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-0 sm:mb-1
               md:mb-2 ">Admin Settings</h1>
              <p className="text-gray-600 text-sm sm:text-base md:text-lg">Manage admin accounts and security settings</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2 sm:p-3 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Admins</p>
                <p className="text-3xl font-bold text-gray-900">{adminUsers.length}</p>
              </div>
              <div className="p-3 bg-blue/80/10 rounded-xl">
                <IoMdPeople className="text-blue text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2 sm:p-3 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Admins</p>
                <p className="text-3xl font-bold text-gray-900">
                  {adminUsers.filter((admin) => !admin.isBlocked).length}
                </p>
              </div>
              <div className="p-3 bg-green/10 rounded-xl">
                <IoMdPerson className="text-green text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2 sm:p-3 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Blocked Admins</p>
                <p className="text-3xl font-bold text-gray-900">
                  {adminUsers.filter((admin) => admin.isBlocked).length}
                </p>
              </div>
              <div className="p-3 bg-red/10 rounded-xl">
                <IoMdTrash className="text-red text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Admin User Management Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-2 sm:px-4 lg:px-8 py-2 sm:py-4 md:py-6 lg:py-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1 sm:gap-2 md:gap-3 lg:gap-3">
                <div className="p-2 bg-blue/80/10 rounded-lg">
                  <IoMdPeople className="text-blue text-lg" />
                </div>
                <h2 className="text-base sm:text-xl md:text-2xl font-bold text-gray-900">Admin Management</h2>
              </div>
              <Button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center sm:gap-2 px-1 sm:px-4 lg:px-6 py-1 sm:py-3 md:py-4 lg:py-3
                 bg-gradient-to-r from-blue/80 to-purple-600 hover:from-blue hover:to-purple-700
                  text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                variant="primary"
                aria-label="ui-add-new-admin"
              >
                <IoMdAdd className="text-xs sm:text-base md:text-lg" />
                Add New Admin
              </Button>
            </div>
          </div>

          {/* Admin Users List */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-2 sm:py-4 md:py-6 lg:py-6">
                <div className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue/80"></div>
                  <span className="text-gray-600">Loading admin users...</span>
                </div>
              </div>
            ) : adminUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="p-4 bg-gray-100 rounded-full mb-4">
                  <IoMdPeople className="text-gray-400 text-3xl" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No admin users found</h3>
                <p className="text-gray-600">Get started by adding your first admin user.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {adminUsers.map((admin) => (
                  <div
                    key={admin.id}
                    className="px-2 sm:px-4 lg:px-8 py-2 sm:py-4 md:py-6 lg:py-6 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 sm:gap-2 md:gap-3 lg:gap-4">
                        <div className="p-1 md:p-2 lg:p-3 bg-gradient-to-r from-blue/80 to-purple-600 rounded-xl">
                          <IoMdPerson className="text-white text-lg" />
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm md:text-base  lg:text-lg 
                          font-semibold text-gray-900">{admin.email}</h3>
                          <p className="text-[10px] sm:text-xs md:text-sm text-gray-600">
                            Created {new Date(admin.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-2 md:gap-3 lg:gap-4">
                        <span
                          className={`inline-flex items-center px-1 sm:px-2 md:px-3 lg:px-3 py-1 sm:py-2 md:py-3 lg:py-1 rounded-full text-sm font-medium ${
                            admin.isBlocked
                              ? "bg-red/10 text-coral-red border border-coral-red/80"
                              : "bg-green/10 text-green border border-green/80"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full mr-2 ${
                              admin.isBlocked ? "bg-coral-red" : "bg-green"
                            }`}
                          ></div>
                          {admin.isBlocked ? "Blocked" : "Active"}
                        </span>

                        <div className="flex items-center gap-1 md:gap-2 ">
                          <button
                            onClick={() => handleChangePasswordClick(admin)}
                            className="flex items-center gap-1 md:gap-2 px-1 sm:px-2 md:px-4 py-1 sm:py-2 md:py-2 text-blue hover:text-blue/80 hover:bg-blue/10 rounded-lg transition-colors duration-200"
                            title="Change password"
                            aria-label="ui-change-password"
                          >
                            <IoMdKey className="text-xs sm:text-base md:text-lg" />
                            <span className="font-medium">Change Password</span>
                          </button>

                          <button
                            onClick={() => handleDeleteClick(admin)}
                            className="flex items-center gap-1 md:gap-2 px-1 sm:px-2 md:px-4 py-1 sm:py-2 md:py-2 text-coral-red/90 hover:text-coral-red hover:bg-coral-red/10
                             rounded-lg transition-colors duration-200"
                            disabled={adminUsers.length === 1}
                            title={
                              adminUsers.length === 1
                                ? "Cannot delete the last admin user"
                                : "Delete admin user"
                            }
                            aria-label="ui-delete-admin"
                          >
                            <IoMdTrash className="text-xs sm:text-base md:text-lg" />
                            <span className="font-medium">Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Admin Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-2 sm:mx-4 lg:mx-4">
            <div className="px-2 sm:px-4 lg:px-8 py-2 sm:py-3 md:py-4 lg:py-6 border-b border-gray-200">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Create New Admin User</h3>
              <p className="text-gray-600 mt-1 text-sm sm:text-base md:text-lg">Add a new administrator to the system</p>
            </div>

            <form onSubmit={handleSubmitCreate(onCreateAdmin)} className="px-2 sm:px-4 lg:px-8 py-2 sm:py-3 md:py-4 lg:py-6">
              <div className="space-y-2 sm:space-y-4 md:space-y-6">
                <div>
                  <label className="block text-xs sm:text-sm md:text-base font-semibold text-gray-700 mb-1 sm:mb-2 md:mb-2">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    variant="primary"
                    className="w-full"
                    fieldType="text"
                    {...registerCreate("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Invalid email format",
                      },
                    })}
                    placeholder="admin@example.com"
                  />
                  {errorsCreate.email && (
                    <p className="text-coral-red text-sm mt-2">
                      {errorsCreate.email.message?.toString()}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      variant="primary"
                      className="w-full pr-12"
                      fieldType="password"
                      {...registerCreate("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                      })}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded"
                      aria-label={showPassword ? "ui-hide-password" : "ui-show-password"}
                    >
                      {showPassword ? (
                        <IoMdEyeOff className="text-gray-500" />
                      ) : (
                        <IoMdEye className="text-gray-500" />
                      )}
                    </button>
                  </div>
                  {errorsCreate.password && (
                    <p className="text-coral-red text-sm mt-2">
                      {errorsCreate.password.message?.toString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-1 sm:gap-2 md:gap-3 lg:gap-4 mt-2 sm:mt-4 md:mt-6 lg:mt-8">
                <Button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 bg-gradient-to-r from-blue to-purple-600 hover:from-blue hover:to-purple-700 text-white font-semibold py-3 rounded-xl"
                  variant="primary"
                  aria-label="ui-create-admin"
                >
                  {isCreating ? "Creating..." : "Create Admin"}
                </Button>
                <Button
                  type="button"
                  variant="primary-outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    resetCreate();
                  }}
                  className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 
                  font-semibold py-1 sm:py-2 md:py-3 rounded-xl"
                  aria-label="ui-cancel-create"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordForm && selectedAdmin && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-2 sm:mx-4 lg:mx-4">
            <div className="px-2 sm:px-4 lg:px-8 py-2 sm:py-3 md:py-4 lg:py-6 border-b border-gray-200">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Change Password</h3>
              <p className="text-gray-600 mt-1 text-sm sm:text-base md:text-lg">Update password for {selectedAdmin.email}</p>
            </div>

            <form onSubmit={handleSubmitPassword(onChangePassword)} className="px-2 sm:px-4 lg:px-8 py-2 sm:py-3 md:py-4 lg:py-6">
              <div className="space-y-2 sm:space-y-4 md:space-y-6">
                <div>
                  <label className="block text-xs sm:text-sm md:text-base font-semibold text-gray-700 mb-1 sm:mb-2 md:mb-2">
                    Current Password
                  </label>
                  <Input
                    type="text"
                    variant="primary"
                    className="w-full"
                    fieldType="text"
                    {...registerPassword("currentPassword", {
                      required: "Current password is required",
                    })}
                    placeholder="Enter current password"
                    defaultValue="••••••••"
                  />
                  {errorsPassword.currentPassword && (
                    <p className="text-coral-red text-sm mt-2">
                      {errorsPassword.currentPassword.message?.toString()}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs sm:text-sm md:text-base font-semibold text-gray-700 mb-1 sm:mb-2 md:mb-2">
                    New Password
                  </label>
                  <Input
                    type="password"
                    variant="primary"
                    className="w-full"
                    fieldType="password"
                    {...registerPassword("newPassword", {
                      required: "New password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                    placeholder="Enter new password"
                  />
                  {errorsPassword.newPassword && (
                    <p className="text-coral-red text-sm mt-2">
                      {errorsPassword.newPassword.message?.toString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-1 sm:gap-2 md:gap-3 lg:gap-4 mt-2 sm:mt-4 md:mt-6 lg:mt-8">
                <Button
                  type="submit"
                  disabled={isChangingPassword}
                  className="flex-1 bg-gradient-to-r from-blue to-purple-600 hover:from-blue hover:to-purple-700
                   text-white font-semibold py-1 sm:py-2 md:py-3 rounded-xl text-sm"
                  variant="primary"
                  aria-label="ui-change-password-submit"
                >
                  {isChangingPassword ? "Changing..." : "Change Password"}
                </Button>
                <Button
                  type="button"
                  variant="primary-outline"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setSelectedAdmin(null);
                    resetPassword();
                  }}
                  className="flex-1 border-2 border-gray-300 text-gray-700 bg-white font-semibold py-1 sm:py-2 md:py-3 rounded-xl text-sm"
                  aria-label="ui-cancel-password-change"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title="Delete Admin User"
          description={`Are you sure you want to delete the admin user "${selectedAdmin?.email}"? This action cannot be undone.`}
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={onDeleteAdmin}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminSettingsScreen;

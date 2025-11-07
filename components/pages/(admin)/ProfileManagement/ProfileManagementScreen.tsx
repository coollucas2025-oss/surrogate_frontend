"use client";
import React, { useState, useEffect } from "react";
import { FaSearch, FaTrash, FaEnvelope, FaCheck, FaUserAltSlash } from "react-icons/fa";
import ProfileManagementDataTable from "./ProfileManagementDataTable";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import EditUserModal from "@/components/Modals/EditUserModal";
import ServerPagination from "@/components/Pagination/ServerPagination";
import {
  getUnverifiedProfiles,
  getPhantomProfiles,
  // deleteUser,
  bulkDeleteUsers,
  bulkResendVerificationEmail,
  bulkResendProfileCompletionEmail,
  bulkVerifyUserEmails,
} from "@/api/admin";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function ProfileManagementScreen({ filters }: { filters?: any }) {
  const router = useRouter();

  // Tab state
  const [activeTab, setActiveTab] = useState(filters?.tab || "UNVERIFIED");

  // Data management
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalProfiles, setTotalProfiles] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [editingUser, setEditingUser] = useState(null);

  // Selection for bulk actions
  const [selectedProfiles, setSelectedProfiles] = useState([]);

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isResendEmailModalOpen, setIsResendEmailModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);

  // Filter & Search states
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState(filters?.query || "");
  const [countryFilter, setCountryFilter] = useState(filters?.country || "");
  const [roleFilter, setRoleFilter] = useState(filters?.role || "");

  // Pagination
  const [currentPage, setCurrentPage] = useState(Number(filters?.page) || 1);
  const [pageSize, setPageSize] = useState(Number(filters?.pageSize) || 10);

  // Fetch profiles based on active tab and filters
  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: pageSize,
        query: searchTerm,
        country: countryFilter,
        role: roleFilter,
      };

      let response;

      if (activeTab === "UNVERIFIED") {
        response = await getUnverifiedProfiles(params);
      } else if (activeTab === "PHANTOM") {
        response = await getPhantomProfiles(params);
      }

      setProfiles(response.profiles || []);
      setTotalProfiles(response.pagination?.total || 0);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      console.error(`Error fetching ${activeTab.toLowerCase()} profiles:`, error);
      toast.error(`Failed to load ${activeTab.toLowerCase()} profiles`);
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  };

  // Update URL with current filters
  const updateURL = () => {
    const queryParams = new URLSearchParams();

    if (currentPage > 1) queryParams.set("page", currentPage.toString());
    if (pageSize !== 10) queryParams.set("pageSize", pageSize.toString());
    if (searchTerm) queryParams.set("query", searchTerm);
    queryParams.set("tab", activeTab); // Always include tab
    if (countryFilter) queryParams.set("country", countryFilter);
    if (roleFilter) queryParams.set("role", roleFilter);

    const queryString = queryParams.toString();
    const url = `/admin/profile-management${queryString ? `?${queryString}` : ""}`;

    // Use router.replace to avoid adding new entries to history stack
    router.replace(url, { scroll: false });
  };

  // Effect to fetch profiles when filters change
  useEffect(() => {
    fetchProfiles();
    // Reset selected profiles when changing tabs or filters
    setSelectedProfiles([]);
  }, [activeTab, currentPage, pageSize]);

  // Effect to reset to page 1 when filters change
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [searchTerm, countryFilter, roleFilter, activeTab]);

  // Effect to fetch data when filters change but page doesn't need to reset
  useEffect(() => {
    // Only fetch if we're already on page 1, otherwise the page change effect will handle it
    if (currentPage === 1) {
      const delayDebounceFn = setTimeout(() => {
        fetchProfiles();
      }, 300);

      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchTerm, countryFilter, roleFilter]);

  // Effect to update URL when filters change
  useEffect(() => {
    updateURL();
  }, [currentPage, pageSize, searchTerm, activeTab, countryFilter, roleFilter]);

  // Handle tab change
  const handleTabChange = (tab) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setCurrentPage(1);
      setSearchTerm("");
      setCountryFilter("");
      setRoleFilter("");
      setSelectedProfiles([]);
    }
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  // Handle page size change
  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to page 1 when changing page size
  };

  // Handle user edit
  const handleEditUser = (user) => {
    setEditingUser(user);
    setIsEditModalOpen(true);
  };

  // Handle user update
  const handleUserSaved = () => {
    setIsEditModalOpen(false);
    setEditingUser(null);
    fetchProfiles();
  };

  // Handle bulk actions
  const handleBulkDelete = async () => {
    try {
      const userIds = selectedProfiles.map((profile) => profile.id);
      await bulkDeleteUsers(userIds);
      toast.success("Selected profiles have been deleted");
      setIsDeleteModalOpen(false);
      setSelectedProfiles([]);
      fetchProfiles();
    } catch (error) {
      console.error("Error deleting profiles:", error);
      toast.error("Failed to delete selected profiles");
    }
  };

  const handleBulkResendEmail = async () => {
    try {
      const userIds = selectedProfiles.map((profile) => profile.id);

      if (activeTab === "UNVERIFIED") {
        await bulkResendVerificationEmail(userIds);
        toast.success("Verification emails have been sent");
      } else if (activeTab === "PHANTOM") {
        await bulkResendProfileCompletionEmail(userIds);
        toast.success("Profile completion reminder emails have been sent");
      }

      setIsResendEmailModalOpen(false);
      setSelectedProfiles([]);
      fetchProfiles(); // Refresh data to update email counts and last sent dates
    } catch (error) {
      console.error("Error sending emails:", error);
      toast.error("Failed to send emails");
    }
  };

  // Handle bulk verification
  const handleBulkVerify = async () => {
    try {
      const userIds = selectedProfiles.map((profile) => profile.id);
      await bulkVerifyUserEmails(userIds);
      toast.success("Selected profiles have been verified");
      setIsVerifyModalOpen(false);
      setSelectedProfiles([]);
      fetchProfiles();
    } catch (error) {
      console.error("Error verifying profiles:", error);
      toast.error("Failed to verify selected profiles");
    }
  };

  // Toggle selection for a profile
  const toggleProfileSelection = (profile) => {
    if (selectedProfiles.some((selected) => selected.id === profile.id)) {
      setSelectedProfiles(selectedProfiles.filter((selected) => selected.id !== profile.id));
    } else {
      setSelectedProfiles([...selectedProfiles, profile]);
    }
  };

  // Toggle all profiles selection
  const toggleAllSelection = () => {
    if (selectedProfiles.length === profiles.length) {
      setSelectedProfiles([]);
    } else {
      setSelectedProfiles([...profiles]);
    }
  };

  // Determine if we have any selected profiles
  const hasSelectedProfiles = selectedProfiles.length > 0;

  return (
    <div className="bg-white p-3 sm:p-6 rounded-lg shadow-md">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Inactive Members Management</h1>

      {/* Tabs */}
      <div className="flex border-b mb-4">
        <button
          className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
            activeTab === "UNVERIFIED"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
          onClick={() => handleTabChange("UNVERIFIED")}
          aria-label="ui-show-unverified-profiles"
        >
          <FaCheck className="mr-2" /> Unverified Profiles
        </button>
        <button
          className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
            activeTab === "PHANTOM"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
          onClick={() => handleTabChange("PHANTOM")}
          aria-label="ui-show-phantom-profiles"
        >
          <FaUserAltSlash className="mr-2" /> Phantom Profiles
        </button>
      </div>

      {/* Search, Filters, and Bulk Actions */}
      <div className="flex flex-col space-y-4 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          {/* Search */}
          <div className="relative w-full sm:w-1/3">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md"
              placeholder={`Search ${activeTab.toLowerCase()} profiles...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Bulk Actions and Filter Toggle */}
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {/* Only show bulk actions if profiles are selected */}
            {hasSelectedProfiles && (
              <>
                <button
                  onClick={() => setIsResendEmailModalOpen(true)}
                  disabled={!hasSelectedProfiles}
                  className={`flex items-center rounded-md gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                    hasSelectedProfiles
                      ? "bg-blue text-white hover:bg-blue-700"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  } rounded text-sm sm:text-base`}
                  aria-label={activeTab === "UNVERIFIED" ? "ui-resend-verification-emails" : "ui-resend-completion-emails"}
                >
                  <FaEnvelope />{" "}
                  {activeTab === "UNVERIFIED" ? "Resend Verification" : "Resend Reminder"}
                </button>
                {activeTab === "UNVERIFIED" && (
                  <button
                    onClick={() => setIsVerifyModalOpen(true)}
                    disabled={!hasSelectedProfiles}
                    className={`flex items-center rounded-md gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                      hasSelectedProfiles
                        ? "bg-green text-white hover:bg-green-700"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    } rounded text-sm sm:text-base`}
                    aria-label="ui-verify-all-users"
                  >
                    <FaCheck /> Verify All Users
                  </button>
                )}
                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  disabled={!hasSelectedProfiles}
                  className={`flex items-center gap-1 sm:gap-2 rounded-md px-2 sm:px-4 py-2 ${
                    hasSelectedProfiles
                      ? "bg-red text-white hover:bg-red/60"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  } rounded text-sm sm:text-base`}
                  aria-label="ui-delete-selected-profiles"
                >
                  <FaTrash /> Delete Selected
                </button>
              </>
            )}
          </div>
        </div>

        {/* Filter Options */}
        <div
          className={`flex flex-wrap gap-2 sm:gap-4 ${
            isFiltersVisible ? "block" : "hidden md:flex"
          }`}
        >
          {/* Country filter for all tabs */}
          {/* <select
            className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
          >
            <option value="">All Countries</option>
            <option value="United States">United States</option>
            <option value="Canada">Canada</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Australia">Australia</option>
          </select> */}

          {/* Role filter for phantom profiles */}
          {activeTab === "PHANTOM" && (
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="ui-filter-by-role"
            >
              <option value="">All Roles</option>
              <option value="SURROGATE">Surrogate</option>
              <option value="PARENT">Parent</option>
              <option value="AGENCY">Agency</option>
            </select>
          )}
        </div>
      </div>

      {/* Profile Table */}
      <div className="overflow-x-auto -mx-3 sm:mx-0">
        <ProfileManagementDataTable
          profiles={profiles}
          activeTab={activeTab}
          loading={loading}
          selectedProfiles={selectedProfiles}
          toggleProfileSelection={toggleProfileSelection}
          toggleAllSelection={toggleAllSelection}
          onEdit={handleEditUser}
          onRefresh={fetchProfiles}
        />
      </div>

      {/* Server pagination */}
      {totalPages > 0 && (
        <div className="mt-4">
          <ServerPagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => handlePageSizeChange(size)}
          />
        </div>
      )}

      {/* Modals */}
      {isEditModalOpen && (
        <EditUserModal
          user={editingUser}
          onCancel={() => {
            setIsEditModalOpen(false);
            setEditingUser(null);
          }}
          onSave={handleUserSaved}
        />
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title="Delete Selected Profiles"
          description={`Are you sure you want to delete ${
            selectedProfiles.length
          } selected profile${
            selectedProfiles.length > 1 ? "s" : ""
          }? This action cannot be undone.`}
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleBulkDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* Resend Email Confirmation Modal */}
      {isResendEmailModalOpen && (
        <ConfirmationModal
          title={
            activeTab === "UNVERIFIED"
              ? "Resend Verification Emails"
              : "Resend Profile Completion Emails"
          }
          description={`Are you sure you want to send ${
            activeTab === "UNVERIFIED" ? "verification" : "profile completion"
          } emails to ${selectedProfiles.length} selected profile${
            selectedProfiles.length > 1 ? "s" : ""
          }?`}
          confirmButtonText="Send"
          cancelButtonText="Cancel"
          loadingText="Sending..."
          onConfirm={handleBulkResendEmail}
          onCancel={() => setIsResendEmailModalOpen(false)}
        />
      )}

      {/* Verify Confirmation Modal */}
      {isVerifyModalOpen && (
        <ConfirmationModal
          title="Verify Selected Profiles"
          description={`Are you sure you want to verify ${
            selectedProfiles.length
          } selected profile${
            selectedProfiles.length > 1 ? "s" : ""
          }? This will mark their email addresses as verified.`}
          confirmButtonText="Verify"
          cancelButtonText="Cancel"
          loadingText="Verifying..."
          onConfirm={handleBulkVerify}
          onCancel={() => setIsVerifyModalOpen(false)}
        />
      )}
    </div>
  );
}

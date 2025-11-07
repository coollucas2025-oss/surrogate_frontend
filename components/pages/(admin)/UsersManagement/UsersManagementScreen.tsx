"use client";
import React, { useState, useEffect } from "react";
import {
  FaSearch,
  FaFilter,
  FaTrash,
  FaKey,
  FaUsers,
  FaUserTie,
  FaUserMd,
  FaSortUp,
  FaSortDown,
  FaSort,
  FaBuilding,
  FaEnvelope,
} from "react-icons/fa";
import UsersManagementDataTable from "./UsersManagementDataTable";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import EditUserModal from "@/components/Modals/EditUserModal";
import BulkMessageModal from "@/components/Modals/BulkMessageModal";
import ServerPagination from "@/components/Pagination/ServerPagination";
import { getUsers, bulkDeleteUsers, bulkSendPasswordReset } from "@/api/admin";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { usCanadaCountryOptions, allCountryOptions } from "@/data/data";

export default function UsersManagementScreen({ filters }: { filters?: any }) {
  const router = useRouter();

  // Tab state
  const [activeTab, setActiveTab] = useState(filters?.role || "SURROGATE");

  // Data management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [editingUser, setEditingUser] = useState(null);

  // Selection for bulk actions
  const [selectedUsers, setSelectedUsers] = useState([]);

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);

  // Filter & Search states
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState(filters?.query || "");
  const [membershipFilter, setMembershipFilter] = useState(filters?.membership || "");
  const [countryFilter, setCountryFilter] = useState(filters?.country || "");
  const [verifiedFilter, setVerifiedFilter] = useState(filters?.verified || "");
  const [roleTypeFilter, setRoleTypeFilter] = useState(filters?.roleType || "");
  const [surrogacyTypeFilter, setSurrogacyTypeFilter] = useState(filters?.surrogacyType || "");

  // Sorting states
  const [sortField, setSortField] = useState(filters?.sortField || "");
  const [sortOrder, setSortOrder] = useState(filters?.sortOrder || "");

  // Pagination
  const [currentPage, setCurrentPage] = useState(Number(filters?.page) || 1);
  const [pageSize, setPageSize] = useState(Number(filters?.pageSize) || 10);

  // Function to get appropriate country options based on active tab
  const getCountryFilterOptions = () => {
    switch (activeTab) {
      case "SURROGATE":
      case "AGENCY":
      case "AGENCY_REPRESENTED":
        return usCanadaCountryOptions;
      case "PARENT":
      default:
        return allCountryOptions;
    }
  };

  // Fetch users based on active tab and filters
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        role: activeTab,
        page: currentPage,
        limit: pageSize,
        query: searchTerm,
        membership: membershipFilter,
        country: countryFilter,
        verified: verifiedFilter,
        roleType: roleTypeFilter,
        surrogacyType: surrogacyTypeFilter,
        sortField: sortField,
        sortOrder: sortOrder,
      };

      console.log('Fetching users with params:', params);

      const response = await getUsers(params);
      setUsers(response.users || []);
      setTotalUsers(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
      setUsers([]);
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
    queryParams.set("role", activeTab); // Always include role
    if (membershipFilter) queryParams.set("membership", membershipFilter);
    if (countryFilter) queryParams.set("country", countryFilter);
    if (verifiedFilter) queryParams.set("verified", verifiedFilter);
    if (roleTypeFilter) queryParams.set("roleType", roleTypeFilter);
    if (surrogacyTypeFilter) queryParams.set("surrogacyType", surrogacyTypeFilter);
    if (sortField) queryParams.set("sortField", sortField);
    if (sortOrder) queryParams.set("sortOrder", sortOrder);

    const queryString = queryParams.toString();
    const url = `/admin/users-management${queryString ? `?${queryString}` : ""}`;

    // Use router.replace to avoid adding new entries to history stack
    router.replace(url, { scroll: false });
  };

  // Effect to fetch users when filters change
  useEffect(() => {
    fetchUsers();
    // Reset selected users when changing tabs or filters
    setSelectedUsers([]);
  }, [activeTab, currentPage, pageSize, sortField, sortOrder]);

  // Effect to reset to page 1 when filters change
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [
    searchTerm,
    membershipFilter,
    countryFilter,
    verifiedFilter,
    roleTypeFilter,
    surrogacyTypeFilter,
    activeTab,
    sortField,
    sortOrder,
  ]);

  // Effect to fetch data when filters change but page doesn't need to reset
  useEffect(() => {
    // Only fetch if we're already on page 1, otherwise the page change effect will handle it
    if (currentPage === 1) {
      const delayDebounceFn = setTimeout(() => {
        fetchUsers();
      }, 300);

      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchTerm, membershipFilter, countryFilter, verifiedFilter, roleTypeFilter, surrogacyTypeFilter]);

  // Effect to update URL when filters change
  useEffect(() => {
    updateURL();
  }, [
    currentPage,
    pageSize,
    searchTerm,
    activeTab,
    membershipFilter,
    countryFilter,
    verifiedFilter,
    roleTypeFilter,
    surrogacyTypeFilter,
    sortField,
    sortOrder,
  ]);

  // Handle tab change
  const handleTabChange = (tab) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setCurrentPage(1);
      setSearchTerm("");
      setMembershipFilter("");
      setCountryFilter("");
      setVerifiedFilter("");
      setRoleTypeFilter("");
      setSurrogacyTypeFilter("");
      setSelectedUsers([]);

      // Reset sort fields for agency represented view
      if (tab === "AGENCY_REPRESENTED") {
        setSortField("createdAt");
        setSortOrder("desc");
      }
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
    fetchUsers();
  };

  // Handle user chat history
  const handleViewChatHistory = (user) => {
    // The actual implementation is in the data table component
    // This is just a placeholder to pass the prop
  };

  // Handle bulk actions
  const handleBulkDelete = async () => {
    try {
      const userIds = selectedUsers.map((user) => user.id);
      await bulkDeleteUsers(userIds);
      toast.success("Selected users have been deleted");
      setIsDeleteModalOpen(false);
      setSelectedUsers([]);
      fetchUsers();
    } catch (error) {
      console.error("Error deleting users:", error);
      toast.error("Failed to delete selected users");
    }
  };

  const handleBulkPasswordReset = async () => {
    try {
      const emails = selectedUsers.map((user) => user.email);
      await bulkSendPasswordReset(emails);
      toast.success("Password reset emails have been sent");
      setIsPasswordResetModalOpen(false);
      setSelectedUsers([]);
    } catch (error) {
      console.error("Error sending password reset emails:", error);
      toast.error("Failed to send password reset emails");
    }
  };

  // Toggle selection for a user
  const toggleUserSelection = (user) => {
    if (selectedUsers.some((selected) => selected.id === user.id)) {
      setSelectedUsers(selectedUsers.filter((selected) => selected.id !== user.id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  // Toggle all users selection
  const toggleAllSelection = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers([...users]);
    }
  };

  const handleSort = (field) => {
    let newSortOrder = "asc";
    if (sortField === field && sortOrder === "asc") {
      newSortOrder = "desc";
    }
    setSortField(field);
    setSortOrder(newSortOrder);
    setCurrentPage(1); // Reset to first page when sorting
  };

  // Get sort icon for column headers
  const getSortIcon = (field) => {
    if (sortField !== field) {
      return <FaSort className="ml-1 text-gray-400" />;
    }
    return sortOrder === "asc" ? (
      <FaSortUp className="ml-1 text-primary" />
    ) : (
      <FaSortDown className="ml-1 text-primary" />
    );
  };
  // Determine if we have any selected users
  const hasSelectedUsers = selectedUsers.length > 0;

  return (
    <div className="bg-white p-3 sm:p-6 rounded-lg shadow-md">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">User Management</h1>

      {/* Tabs */}
      <div className="flex flex-wrap border-b mb-4">
        <button
          className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
            activeTab === "SURROGATE"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
          onClick={() => handleTabChange("SURROGATE")}
          aria-label="View surrogates tab"
        >
          <FaUserMd className="mr-2" /> Surrogates
        </button>
        <button
          className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
            activeTab === "PARENT"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
          onClick={() => handleTabChange("PARENT")}
          aria-label="View parents tab"
        >
          <FaUsers className="mr-2" /> Parents
        </button>
        <button
          className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
            activeTab === "AGENCY"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
          onClick={() => handleTabChange("AGENCY")}
          aria-label="View agencies tab"
        >
          <FaUserTie className="mr-2" /> Agencies
        </button>
        <button
          className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm ${
            activeTab === "AGENCY_REPRESENTED"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
          onClick={() => handleTabChange("AGENCY_REPRESENTED")}
          aria-label="View agency represented users tab"
        >
          <FaBuilding className="mr-2" /> Agency Represented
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
              placeholder={
                activeTab === "AGENCY_REPRESENTED"
                  ? "Search agency represented users..."
                  : `Search ${activeTab.toLowerCase()}s...`
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label={
                activeTab === "AGENCY_REPRESENTED"
                  ? "Search agency represented users"
                  : `Search ${activeTab.toLowerCase()}s`
              }
            />
          </div>

          {/* Bulk Actions and Filter Toggle */}
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {/* Only show bulk actions if users are selected */}
            {hasSelectedUsers && (
              <>
                <button
                  onClick={() => setIsMessageModalOpen(true)}
                  disabled={!hasSelectedUsers}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                    hasSelectedUsers
                      ? "bg-primary text-white hover:bg-primary/80"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  } rounded text-sm sm:text-base`}
                  aria-label={`Send message to ${selectedUsers.length} selected ${activeTab === "SURROGATE" ? "surrogates" : activeTab === "PARENT" ? "parents" : activeTab === "AGENCY" ? "agencies" : "users"}`}
                >
                  <FaEnvelope /> Message {activeTab === "SURROGATE" ? "Surrogates" : activeTab === "PARENT" ? "Parents" : activeTab === "AGENCY" ? "Agencies" : "Users"}
                </button>
                <button
                  onClick={() => setIsPasswordResetModalOpen(true)}
                  disabled={!hasSelectedUsers}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                    hasSelectedUsers
                      ? "bg-primary text-white hover:bg-primary/80"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  } rounded text-sm sm:text-base`}
                  aria-label={`Send password reset to ${selectedUsers.length} selected ${activeTab === "SURROGATE" ? "surrogates" : activeTab === "PARENT" ? "parents" : activeTab === "AGENCY" ? "agencies" : "users"}`}
                >
                  <FaKey /> Send Password Reset
                </button>
                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  disabled={!hasSelectedUsers}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                    hasSelectedUsers
                      ? "bg-red text-white hover:bg-red/80"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  } rounded text-sm sm:text-base`}
                  aria-label={`Delete ${selectedUsers.length} selected ${activeTab === "SURROGATE" ? "surrogates" : activeTab === "PARENT" ? "parents" : activeTab === "AGENCY" ? "agencies" : "users"}`}
                >
                  <FaTrash /> Delete Selected
                </button>
              </>
            )}
            {/* <button
              onClick={() => setIsFiltersVisible(!isFiltersVisible)}
              className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              <FaFilter /> {isFiltersVisible ? 'Hide Filters' : 'Filters'}
            </button> */}
          </div>
        </div>

        {/* Filter Options */}
        <div
          className={`flex flex-wrap gap-2 sm:gap-4 ${
            isFiltersVisible ? "block" : "hidden md:flex"
          }`}
        >
          {activeTab === "AGENCY_REPRESENTED" && (
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
              value={roleTypeFilter}
              onChange={(e) => setRoleTypeFilter(e.target.value)}
              aria-label="Filter by user type"
            >
              <option value="">All Types</option>
              <option value="SURROGATE">Surrogates</option>
              <option value="PARENT">Parents</option>
            </select>
          )}

          {(activeTab === "AGENCY" || activeTab === "PARENT" || activeTab === "SURROGATE") && (
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
              value={membershipFilter}
              onChange={(e) => setMembershipFilter(e.target.value)}
              aria-label="Filter by membership type"
            >
              {activeTab === "AGENCY" ? (
                <>
                  <option value="">All Memberships</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="ELITE">Elite</option>
                </>
              ) : (
                <>
                  <option value="">All Memberships</option>
                  <option value="PREMIUM">Premium</option>
                </>
              )}
            </select>
          )}

          {activeTab !== "AGENCY_REPRESENTED" && (
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="Filter by country"
            >
              <option value="">All Countries</option>
              {getCountryFilterOptions().map((country) => (
                <option key={country.value} value={country.value}>
                  {country.label}
                </option>
              ))}
            </select>
          )}

          {activeTab === "SURROGATE" && (
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
              value={verifiedFilter}
              onChange={(e) => setVerifiedFilter(e.target.value)}
              aria-label="Filter by verification status"
            >
              <option value="">All Verification</option>
              <option value="true">Verified</option>
              <option value="false">Not Verified</option>
            </select>
          )}

          {activeTab === "SURROGATE" && (
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
              value={surrogacyTypeFilter}
              onChange={(e) => setSurrogacyTypeFilter(e.target.value)}
              aria-label="Filter by surrogacy type"
            >
              <option value="">All Surrogacy Types</option>
              <option value="TRADITIONAL">Traditional</option>
              <option value="GESTATIONAL">Gestational</option>
              <option value="BOTH">Both</option>
            </select>
          )}
        </div>
      </div>

      {/* User Table */}
      <div className="overflow-x-auto -mx-3 sm:mx-0">
        <UsersManagementDataTable
          users={users}
          userType={activeTab}
          loading={loading}
          selectedUsers={selectedUsers}
          toggleUserSelection={toggleUserSelection}
          toggleAllSelection={toggleAllSelection}
          onEdit={handleEditUser}
          onRefresh={fetchUsers}
          onViewChatHistory={handleViewChatHistory}
          onSort={handleSort}
          sortField={sortField}
          sortOrder={sortOrder}
          getSortIcon={getSortIcon}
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
          title="Delete Selected Users"
          description={`Are you sure you want to delete ${selectedUsers.length} selected user${
            selectedUsers.length > 1 ? "s" : ""
          }? This action cannot be undone.`}
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleBulkDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* Password Reset Confirmation Modal */}
      {isPasswordResetModalOpen && (
        <ConfirmationModal
          title="Send Password Reset"
          description={`Are you sure you want to send password reset emails to ${
            selectedUsers.length
          } selected user${selectedUsers.length > 1 ? "s" : ""}?`}
          confirmButtonText="Send"
          cancelButtonText="Cancel"
          loadingText="Sending..."
          onConfirm={handleBulkPasswordReset}
          onCancel={() => setIsPasswordResetModalOpen(false)}
        />
      )}

      {/* Bulk Message Modal */}
      {isMessageModalOpen && (
        <BulkMessageModal
          isOpen={isMessageModalOpen}
          onClose={() => setIsMessageModalOpen(false)}
          selectedUsers={selectedUsers}
          userRole={activeTab}
        />
      )}
    </div>
  );
}

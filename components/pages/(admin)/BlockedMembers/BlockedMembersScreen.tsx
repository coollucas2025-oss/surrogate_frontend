"use client";
import React, { useState, useEffect } from "react";
import { FaSearch, FaFilter, FaTrash, FaUserTimes } from "react-icons/fa";
import BlockedMembersDataTable from "./BlockedMembersDataTable";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import EditUserModal from "@/components/Modals/EditUserModal";
import ServerPagination from "@/components/Pagination/ServerPagination";
import { 
  getBlockedProfiles,
  bulkDeleteUsers
} from "@/api/admin";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function BlockedMembersScreen({ filters }: { filters?: any }) {
  const router = useRouter();
  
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
  
  // Filter & Search states
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState(filters?.query || "");
  const [countryFilter, setCountryFilter] = useState(filters?.country || "");
  const [roleFilter, setRoleFilter] = useState(filters?.role || "");

  // Pagination
  const [currentPage, setCurrentPage] = useState(Number(filters?.page) || 1);
  const [pageSize, setPageSize] = useState(Number(filters?.pageSize) || 10);

  // Fetch profiles based on filters
  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: pageSize,
        query: searchTerm,
        country: countryFilter,
        role: roleFilter
      };

      const response = await getBlockedProfiles(params);
      
      setProfiles(response.profiles || []);
      setTotalProfiles(response.pagination?.total || 0);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      console.error("Error fetching blocked profiles:", error);
      toast.error("Failed to load blocked profiles");
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  };

  // Update URL with current filters
  const updateURL = () => {
    const queryParams = new URLSearchParams();
    
    if (currentPage > 1) queryParams.set('page', currentPage.toString());
    if (pageSize !== 10) queryParams.set('pageSize', pageSize.toString());
    if (searchTerm) queryParams.set('query', searchTerm);
    if (countryFilter) queryParams.set('country', countryFilter);
    if (roleFilter) queryParams.set('role', roleFilter);
    
    const queryString = queryParams.toString();
    const url = `/admin/blocked-members${queryString ? `?${queryString}` : ''}`;
    
    // Use router.replace to avoid adding new entries to history stack
    router.replace(url, { scroll: false });
  };

  // Effect to fetch profiles when filters change
  useEffect(() => {
    fetchProfiles();
    // Reset selected profiles when changing filters
    setSelectedProfiles([]);
  }, [currentPage, pageSize]);

  // Effect to reset to page 1 when filters change
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [searchTerm, countryFilter, roleFilter]);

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
  }, [currentPage, pageSize, searchTerm, countryFilter, roleFilter]);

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
      const userIds = selectedProfiles.map(profile => profile.id);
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

  // Toggle selection for a profile
  const toggleProfileSelection = (profile) => {
    if (selectedProfiles.some(selected => selected.id === profile.id)) {
      setSelectedProfiles(selectedProfiles.filter(selected => selected.id !== profile.id));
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
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Blocked Members Management</h1>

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
              placeholder="Search blocked members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Bulk Actions */}
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {/* Only show bulk actions if profiles are selected */}
            {hasSelectedProfiles && (
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                disabled={!hasSelectedProfiles}
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                  hasSelectedProfiles
                    ? "bg-red text-white hover:bg-red-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                } rounded text-sm sm:text-base`}
                aria-label="ui-delete-selected-profiles"
              >
                <FaTrash /> Delete Selected
              </button>
            )}
          </div>
        </div>

        {/* Filter Options */}
        <div className={`flex flex-wrap gap-2 sm:gap-4 ${isFiltersVisible ? 'block' : 'hidden md:flex'}`}>
          {/* Country filter */}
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

          {/* Role filter */}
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
        </div>
      </div>

      {/* Profile Table */}
      <div className="overflow-x-auto -mx-3 sm:mx-0">
        <BlockedMembersDataTable
          profiles={profiles}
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
          description={`Are you sure you want to delete ${selectedProfiles.length} selected profile${selectedProfiles.length > 1 ? 's' : ''}? This action cannot be undone.`}
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleBulkDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
} 
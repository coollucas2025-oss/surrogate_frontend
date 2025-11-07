"use client";
import React, { useEffect, useState } from "react";
import { adminFreeTrialApi } from "@/api/admin/freeTrial";
import YesNoSwitch from "@/components/pages/(dashboard)/subscription/ui/yesno-switch";
import FreeTrialButton from "./FreeTrialButton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAuth } from "@/app/authProvider";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { updateUserMembership } from "@/api/admin";
import ServerPagination from "@/components/Pagination/ServerPagination";

interface FreeTrialRequest {
  id: number;
  postType: string;
  link: string;
  platform: string | null;
  isApproved: boolean;
  user: {
    id: number; // User ID is in the user object
    email: string;
    parent: {
      firstName: string;
      lastName: string;
    } | null;
    userMemberships?: Array<{
      plan: {
        level: string;
      };
      status: string;
    }>;
  };
}

const FreeTrialScreen = () => {
  const { isAdminAuthenticated } = useAuth();
  const router = useRouter();
  const [freeTrials, setFreeTrials] = useState<FreeTrialRequest[]>([]);
  const [isVisible, setIsVisible] = useState(true);
  const [tempIsVisible, setTempIsVisible] = useState(true);
  const [promoCode, setPromoCode] = useState("");
  const [tempPromoCode, setTempPromoCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, id: 0, action: "" });
  const [error, setError] = useState<string | null>(null);
  const [authError, setAuthError] = useState(false);
  const [membershipDialog, setMembershipDialog] = useState({
    open: false,
    userId: 0,
    email: "",
    currentMembership: "FREE",
  });
  const [selectedMembership, setSelectedMembership] = useState("FREE");
  const [updatingMembership, setUpdatingMembership] = useState(false);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Tab state
  const [activeTab, setActiveTab] = useState<"pending" | "archived">("pending");

  useEffect(() => {
    // Check if user is authenticated as admin
    if (!isAdminAuthenticated) {
      setAuthError(true);
      setLoading(false);
      return;
    } else {
      setAuthError(false);
    }

    fetchFreeTrials();
    fetchVisibilitySetting();
  }, [page, pageSize, sortField, sortOrder, isAdminAuthenticated, activeTab]);

  // Effect to reset to page 1 when filters change
  useEffect(() => {
    if (page !== 1 && (searchTerm || statusFilter)) {
      setPage(1);
    } else if (page === 1) {
      // If already on page 1, fetch with new filters
      const delayDebounceFn = setTimeout(() => {
        fetchFreeTrials();
      }, 300);

      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchTerm, statusFilter]);

  const fetchFreeTrials = async () => {
    if (!isAdminAuthenticated) return;

    try {
      setLoading(true);
      setError(null);

      // Prepare search and filter parameters
      const params: any = {
        query: searchTerm,
        sortField,
        sortOrder,
      };

      // Add tab-based filtering - this takes precedence over statusFilter
      if (activeTab === "pending") {
        params.isApproved = false;
        // Clear any conflicting status filter for pending tab
        params.status = "pending";
      } else if (activeTab === "archived") {
        params.isApproved = true;
        // Clear any conflicting status filter for archived tab
        params.status = "approved";
      }

      // Only include non-empty parameters
      Object.keys(params).forEach((key) => {
        if (!params[key]) delete params[key];
      });

      const response = await adminFreeTrialApi.getAllFreeTrials(page, pageSize, params);
      console.log("Free trials data:", response.data);

      // Check if user IDs are present in the response
      if (response.data && response.data.data) {
        const trials = response.data.data;
        console.log("First trial data:", trials.length > 0 ? trials[0] : "No trials");

        // Ensure all trials have user IDs
        const validTrials = trials.map((trial) => {
          if (!trial.user || !trial.user.id) {
            console.warn("Trial missing user ID:", trial);
          }
          return trial;
        });

        setFreeTrials(validTrials);
      } else {
        setFreeTrials([]);
      }

      // Update pagination data
      setTotalPages(response.data.meta.pages);
      setTotalItems(response.data.meta.total);
    } catch (error) {
      console.error("Error fetching free trials:", error);

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(true);
      } else {
        setError("Failed to load free trial requests. Please try again later.");
      }

      setFreeTrials([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchVisibilitySetting = async () => {
    if (!isAdminAuthenticated) return;

    try {
      const response = await adminFreeTrialApi.getFreeTrialVisibility();
      setIsVisible(response.data.data.isVisible);
      setTempIsVisible(response.data.data.isVisible);
      setPromoCode(response.data.data.promoCode || "");
      setTempPromoCode(response.data.data.promoCode || "");
    } catch (error) {
      console.error("Error fetching visibility setting:", error);

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(true);
      }
    }
  };

  const handleVisibilityChange = (value: boolean) => {
    setTempIsVisible(value);
  };

  const handlePromoCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempPromoCode(e.target.value);
  };

  const saveSettings = async () => {
    try {
      setSavingSettings(true);
      await adminFreeTrialApi.updateFreeTrialVisibility(tempIsVisible, tempPromoCode);
      setIsVisible(tempIsVisible);
      setPromoCode(tempPromoCode);
      toast.success("Free trial settings updated successfully");
    } catch (error) {
      console.error("Error updating settings:", error);

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(true);
        toast.error("Authentication required. Please log in again.");
      } else {
        toast.error("Failed to update settings. Please try again.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await adminFreeTrialApi.approveFreeTrialRequest(id);
      fetchFreeTrials();
      toast.success("Free trial request approved successfully");
    } catch (error) {
      console.error("Error approving free trial:", error);

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(true);
        toast.error("Authentication required. Please log in again.");
      } else {
        toast.error("Failed to approve free trial request. Please try again.");
      }
    }
  };

  const handleReject = async (id: number) => {
    try {
      await adminFreeTrialApi.rejectFreeTrialRequest(id);
      fetchFreeTrials();
      toast.success("Free trial request rejected successfully");
    } catch (error) {
      console.error("Error rejecting free trial:", error);

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(true);
        toast.error("Authentication required. Please log in again.");
      } else {
        toast.error("Failed to reject free trial request. Please try again.");
      }
    }
  };

  const openConfirmDialog = (id: number, action: string) => {
    setConfirmDialog({ open: true, id, action });
  };

  const closeConfirmDialog = () => {
    setConfirmDialog({ open: false, id: 0, action: "" });
  };

  const confirmAction = () => {
    if (confirmDialog.action === "approve") {
      handleApprove(confirmDialog.id);
    } else if (confirmDialog.action === "reject") {
      handleReject(confirmDialog.id);
    }
    closeConfirmDialog();
  };

  const openMembershipDialog = (
    userId: number,
    email: string,
    currentMembership: string = "FREE"
  ) => {
    if (!userId) {
      console.error("Cannot open membership dialog: Missing user ID");
      toast.error("Cannot change membership: User ID is missing");
      return;
    }

    // Ensure userId is a valid number
    const userIdNumber = Number(userId);
    if (isNaN(userIdNumber) || userIdNumber <= 0) {
      console.error("Cannot open membership dialog: Invalid user ID format", userId);
      toast.error("Cannot change membership: Invalid user ID format");
      return;
    }

    console.log(
      "Opening membership dialog for user ID:",
      userIdNumber,
      "Email:",
      email,
      "Current membership:",
      currentMembership
    );
    setMembershipDialog({
      open: true,
      userId: userIdNumber,
      email,
      currentMembership: currentMembership || "FREE",
    });
    setSelectedMembership(currentMembership || "FREE");
  };

  const closeMembershipDialog = () => {
    setMembershipDialog({ open: false, userId: 0, email: "", currentMembership: "FREE" });
  };

  const handleMembershipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    console.log("Membership changed to:", e.target.value);
    setSelectedMembership(e.target.value);
  };

  const updateUserMembershipStatus = async () => {
    // Validate user ID
    if (
      !membershipDialog.userId ||
      isNaN(membershipDialog.userId) ||
      membershipDialog.userId <= 0
    ) {
      console.error("Invalid user ID for membership update:", membershipDialog.userId);
      toast.error("Cannot update membership: Invalid or missing user ID");
      return;
    }

    console.log(
      "Updating membership for user ID:",
      membershipDialog.userId,
      "to",
      selectedMembership
    );

    try {
      setUpdatingMembership(true);

      const membershipData = {
        membershipType: selectedMembership,
        membershipStatus: "ACTIVE",
      };

      console.log(
        "Sending membership update with data:",
        membershipData,
        "to user ID:",
        membershipDialog.userId
      );

      // Ensure userId is a number before making the API call
      const userId = Number(membershipDialog.userId);
      console.log("Converted userId to number:", userId);

      const response = await updateUserMembership(userId, membershipData);
      console.log("Membership update response:", response);

      // Update the local state to reflect the change
      setFreeTrials((prevTrials) =>
        prevTrials.map((trial) => {
          if (trial.user && trial.user.id === userId) {
            console.log("Updating trial in state for user ID:", trial.user.id);

            // Create or update the userMemberships array
            const updatedUserMemberships =
              selectedMembership === "FREE"
                ? []
                : [
                    {
                      plan: { level: selectedMembership },
                      status: "ACTIVE",
                    },
                  ];

            return {
              ...trial,
              user: {
                ...trial.user,
                userMemberships: updatedUserMemberships,
              },
            };
          }
          return trial;
        })
      );

      toast.success(`Membership updated to ${selectedMembership} successfully`);
      closeMembershipDialog();

      // Refresh the data to ensure we have the latest state
      fetchFreeTrials();
    } catch (error) {
      console.error("Error updating membership for user ID:", membershipDialog.userId, error);

      // More detailed error logging
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      } else if (error.request) {
        console.error("No response received:", error.request);
      } else {
        console.error("Error message:", error.message);
      }

      toast.error(
        `Failed to update membership: ${
          error.response?.data?.message || error.message || "Unknown error"
        }`
      );
    } finally {
      setUpdatingMembership(false);
    }
  };

  const retryFetch = () => {
    fetchFreeTrials();
    fetchVisibilitySetting();
  };

  const handleTabChange = (tab: "pending" | "archived") => {
    setActiveTab(tab);
    setPage(1); // Reset to page 1 when changing tabs
    setSearchTerm(""); // Reset search when changing tabs
    setStatusFilter(""); // Reset status filter when changing tabs
  };

  // If there's an authentication error, show login button
  if (authError) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-md mb-6 text-center max-w-md">
          <h2 className="text-xl font-bold mb-4">Authentication Required</h2>
          <p className="mb-6">You need to be logged in as an admin to access this page.</p>
          <Link href="/login-admin">
            <FreeTrialButton variant="primary" size="lg">
              Go to Admin Login
            </FreeTrialButton>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto">
      {/* Header Section - Responsive */}
      <div
        className="flex flex-col 2xl:flex-row justify-between items-start 2xl:items-center
       gap-4 xl:gap-6 mb-6 lg:mb-8 bg-white p-0 2xl:p-6 rounded-lg shadow-sm"
      >
        <h1 className="text-xl 2xl:text-2xl font-bold text-gray-800">Free Trial Management</h1>

        <div
          className="flex flex-col sm:flex-row items-start sm:items-center
         gap-0 xl:gap-6 w-full lg:w-auto"
        >
          {/* Free Trial Visibility */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 lg:gap-1 xl:gap-3 w-full sm:w-auto">
            <span
              className="font-medium text-gray-700 text-sm xl:text-base block sm:hidden  md:block lg:hidden xl:block
            "
            >
              Free Trial Visibility:
            </span>
            <div className="flex items-center gap-2">
              <YesNoSwitch value={tempIsVisible} onValueChange={handleVisibilityChange} />
              <span
                className={`font-medium text-xs sm:text-sm ${
                  tempIsVisible ? "text-green-600" : "text-gray-500"
                }`}
              >
                {tempIsVisible ? "Visible" : "Hidden"}
              </span>
            </div>
          </div>

          {/* Promo Code */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <span className="font-medium text-gray-700 text-sm xl:text-base">Promo Code:</span>
            <input
              type="text"
              value={tempPromoCode}
              onChange={handlePromoCodeChange}
              placeholder="Enter promo code"
              className="px-3 py-1.5 border border-gray-300 rounded-md text-sm w-full sm:w-[180px]"
            />
          </div>

          {/* Save Button */}
          <FreeTrialButton
            onClick={saveSettings}
            variant="primary"
            size="md"
            disabled={savingSettings}
            aria-label="ui-save-free-trial-settings"
            className="w-full sm:w-auto"
          >
            {savingSettings ? "Saving..." : "Save Settings"}
          </FreeTrialButton>
        </div>
      </div>

      {/* Tabs - Responsive */}
      <div className="mb-4 lg:mb-6 bg-white rounded-lg shadow-sm">
        <div className="border-b border-gray-200">
          <nav
            className="-mb-px flex space-x-4 sm:space-x-6 lg:space-x-8 px-4 sm:px-6"
            aria-label="Tabs"
          >
            <button
              onClick={() => handleTabChange("pending")}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm flex-1 sm:flex-none ${
                activeTab === "pending"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <span className="hidden sm:inline">Pending Trial</span>
              <span className="sm:hidden">Pending</span>
              {activeTab === "pending" && totalItems > 0 && (
                <span className="ml-1 sm:ml-2 inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              onClick={() => handleTabChange("archived")}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm flex-1 sm:flex-none ${
                activeTab === "archived"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <span className="hidden sm:inline">Archived Trial</span>
              <span className="sm:hidden">Archived</span>
              {activeTab === "archived" && totalItems > 0 && (
                <span className="ml-1 sm:ml-2 inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {totalItems}
                </span>
              )}
            </button>
          </nav>
        </div>
      </div>

      {/* Search and Filter Controls - Responsive */}
      <div className="flex flex-col gap-4 mb-4 lg:mb-6 bg-white p-4 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 w-full flex-wrap">
          {/* Search Input */}
          <div className="relative w-full sm:w-1/2 lg:w-1/3">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg
                className="w-4 h-4 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
            <select
              className="px-3 py-2 border border-gray-300 rounded-md text-sm w-full sm:w-auto"
              value={`${sortField}:${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split(":");
                setSortField(field);
                setSortOrder(order);
              }}
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 lg:p-5 rounded-md mb-4 lg:mb-6 shadow-sm">
          <div className="flex items-start sm:items-center">
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6 text-red-500 mr-3 mt-0.5 sm:mt-0 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="flex-1">
              <p className="text-red-700 text-sm sm:text-base">{error}</p>
              <FreeTrialButton
                onClick={retryFetch}
                variant="primary"
                size="sm"
                className="mt-3 w-full sm:w-auto"
                aria-label="ui-retry-fetch"
              >
                Retry
              </FreeTrialButton>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-8 lg:py-12">
          <div className="animate-spin rounded-full h-10 w-10 lg:h-12 lg:w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : freeTrials.length === 0 && !error ? (
        <div className="bg-white p-8 lg:p-12 rounded-lg shadow-sm text-center">
          <svg
            className="mx-auto h-12 w-12 lg:h-16 lg:w-16 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="mt-4 text-base lg:text-lg text-gray-600">
            No {activeTab === "pending" ? "pending" : "archived"} free trial requests found
          </p>
        </div>
      ) : (
        !error && (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            {/* Mobile Card View for small screens */}
            <div className="md:hidden">
              {freeTrials.map((trial) => (
                <div
                  key={trial.id}
                  className="border-b border-gray-200 p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="space-y-3">
                    {/* User Info */}
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800 text-sm">
                          {trial.user.parent
                            ? `${trial.user.parent.firstName} ${trial.user.parent.lastName}`
                            : trial.user.email}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">{trial.user.email}</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                            trial.isApproved
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {trial.isApproved ? "Approved" : "Pending"}
                        </span>
                      </div>
                    </div>

                    {/* Post Type & Platform */}
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full bg-blue-50 text-blue-700">
                          {trial.postType === "PRIVATE_GROUP" ? "Private" : "Public"}
                        </span>
                        {trial.platform && (
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full bg-gray-50 text-gray-700">
                            {trial.platform}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          {(() => {
                            const membership =
                              trial.user.userMemberships &&
                              trial.user.userMemberships.length > 0 &&
                              trial.user.userMemberships[0].plan
                                ? trial.user.userMemberships[0].plan.level
                                : "FREE";

                            return (
                              <span
                                className={`px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                                  membership === "PREMIUM"
                                    ? "bg-purple-50 text-purple-700"
                                    : "bg-gray-50 text-gray-700"
                                }`}
                              >
                                {membership}
                              </span>
                            );
                          })()}
                          <button
                            onClick={() => {
                              if (!trial.user || !trial.user.id) {
                                console.error("Invalid user data:", trial.user);
                                toast.error("Cannot change membership: Invalid user data");
                                return;
                              }

                              const userId = trial.user.id;
                              const currentMembership =
                                trial.user.userMemberships &&
                                trial.user.userMemberships.length > 0 &&
                                trial.user.userMemberships[0].plan
                                  ? trial.user.userMemberships[0].plan.level
                                  : "FREE";

                              openMembershipDialog(userId, trial.user.email, currentMembership);
                            }}
                            className="ml-2 text-xs text-blue-600 hover:text-blue-800 hover:underline flex items-center"
                            aria-label="ui-change-user-membership"
                          >
                            <svg
                              className="mr-1 h-3 w-3"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                              />
                            </svg>
                            Change
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Link */}
                    <div>
                      <a
                        href={trial.link.startsWith("http") ? trial.link : `https://${trial.link}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 hover:underline flex items-center text-sm"
                      >
                        <span>View Link</span>
                        <svg
                          className="ml-1 h-3 w-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </a>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      {!trial.isApproved ? (
                        <>
                          <FreeTrialButton
                            onClick={() => openConfirmDialog(trial.id, "approve")}
                            variant="success"
                            size="md"
                            className="flex-1 flex items-center justify-center"
                            aria-label="ui-approve-free-trial"
                          >
                            <svg
                              className="mr-1 h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                            Approve
                          </FreeTrialButton>
                          <FreeTrialButton
                            onClick={() => openConfirmDialog(trial.id, "reject")}
                            variant="danger"
                            size="md"
                            className="flex-1 flex items-center justify-center"
                            aria-label="ui-reject-free-trial"
                          >
                            <svg
                              className="mr-1 h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                            Delete
                          </FreeTrialButton>
                        </>
                      ) : (
                        <FreeTrialButton
                          onClick={() => openConfirmDialog(trial.id, "reject")}
                          variant="danger"
                          size="sm"
                          className="w-full flex items-center justify-center"
                          aria-label="ui-delete-approved-trial"
                        >
                          <svg
                            className="mr-1 h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                          Delete
                        </FreeTrialButton>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View for lg and above */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-2 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Post Type
                    </th>
                    <th className="px-2 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Platform
                    </th>
                    <th className="px-2 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Link
                    </th>
                    <th className="px-2 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-2 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Membership
                    </th>
                    <th className="px-2 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {freeTrials.map((trial) => (
                    <tr key={trial.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-2 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-800">
                            {trial.user.parent
                              ? `${trial.user.parent.firstName} ${trial.user.parent.lastName}`
                              : trial.user.email}
                          </span>
                          <span className="text-xs text-gray-500">{trial.user.email}</span>
                        </div>
                      </td>
                      <td className="mx-2 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-medium rounded-full bg-blue-50 text-blue-700">
                          {trial.postType === "PRIVATE_GROUP" ? "Private" : "Public"}
                        </span>
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap">
                        {trial.platform ? (
                          <span className="text-gray-700 text-sm font-medium">
                            {trial.platform}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic text-sm font-medium">N/A</span>
                        )}
                      </td>
                      <td className="px-0 py-4 whitespace-nowrap">
                        <a
                          href={
                            trial.link.startsWith("http") ? trial.link : `https://${trial.link}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline flex items-center text-sm"
                        >
                          <span>View Link</span>
                          <svg
                            className="ml-1 h-3 w-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                          </svg>
                        </a>
                      </td>
                      <td className="mx-2 py-4 whitespace-nowrap">
                        {trial.isApproved ? (
                          <span
                            className="px-3 py-1.5 inline-flex text-xs leading-5 font-medium rounded-full 
                          bg-green text-white"
                          >
                            Approved
                          </span>
                        ) : (
                          <span
                            className="px-3 py-1.5 inline-flex text-xs leading-5 font-medium rounded-full
                           bg-yellow-100 text-yellow-700"
                          >
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="mx-2 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {(() => {
                            const membership =
                              trial.user.userMemberships &&
                              trial.user.userMemberships.length > 0 &&
                              trial.user.userMemberships[0].plan
                                ? trial.user.userMemberships[0].plan.level
                                : "FREE";

                            return (
                              <span
                                className={`px-3 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                                  membership === "PREMIUM"
                                    ? "bg-purple-50 text-purple-700"
                                    : "bg-gray-50 text-gray-700"
                                }`}
                              >
                                {membership}
                              </span>
                            );
                          })()}
                          <button
                            onClick={() => {
                              if (!trial.user || !trial.user.id) {
                                console.error("Invalid user data:", trial.user);
                                toast.error("Cannot change membership: Invalid user data");
                                return;
                              }

                              const userId = trial.user.id;
                              const currentMembership =
                                trial.user.userMemberships &&
                                trial.user.userMemberships.length > 0 &&
                                trial.user.userMemberships[0].plan
                                  ? trial.user.userMemberships[0].plan.level
                                  : "FREE";

                              openMembershipDialog(userId, trial.user.email, currentMembership);
                            }}
                            className="ml-3 text-xs text-blue-600 hover:text-blue-800 hover:underline flex items-center"
                            aria-label="ui-change-user-membership"
                          >
                            <svg
                              className="mr-1 h-3 w-3"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                              />
                            </svg>
                            Change
                          </button>
                        </div>
                      </td>
                      <td className="px-0 py-4 whitespace-nowrap text-sm font-medium">
                        {!trial.isApproved ? (
                          <div className="flex space-x-2">
                            <FreeTrialButton
                              onClick={() => openConfirmDialog(trial.id, "approve")}
                              variant="success"
                              size="md"
                              className="flex items-center"
                              aria-label="ui-approve-free-trial"
                            >
                              <svg
                                className="mr-1 h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                              Approve
                            </FreeTrialButton>
                            <FreeTrialButton
                              onClick={() => openConfirmDialog(trial.id, "reject")}
                              variant="danger"
                              size="md"
                              className="flex items-center"
                              aria-label="ui-reject-free-trial"
                            >
                              <svg
                                className="mr-1 h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                              Delete
                            </FreeTrialButton>
                          </div>
                        ) : (
                          <FreeTrialButton
                            onClick={() => openConfirmDialog(trial.id, "reject")}
                            variant="danger"
                            size="md"
                            className="flex items-center"
                            aria-label="ui-delete-approved-trial"
                          >
                            <svg
                              className="mr-1 h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                            Delete
                          </FreeTrialButton>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 0 && (
              <div className="py-4 lg:py-5 bg-gray-50 border-t">
                <ServerPagination
                  currentPage={page}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  onPageChange={(newPage) => setPage(newPage)}
                  onPageSizeChange={(newSize) => {
                    setPageSize(newSize);
                    setPage(1);
                  }}
                />
              </div>
            )}
          </div>
        )
      )}

      {/* Keep existing dialogs with improved styling */}
      <Dialog open={confirmDialog.open} onOpenChange={closeConfirmDialog}>
        <DialogContent className="sm:max-w-md rounded-lg">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-xl font-bold">
              {confirmDialog.action === "approve" ? "Approve" : "Delete"} Free Trial
            </DialogTitle>
            <p className="text-sm text-gray-500 mt-1">Please confirm your action</p>
          </DialogHeader>

          <div className="bg-gray-50 p-5 rounded-lg my-4 border border-gray-100">
            <p className="text-gray-700">
              Are you sure you want to{" "}
              <span className="font-medium">
                {" "}
                {confirmDialog.action === "approve" ? "approve" : "delete"}
              </span>{" "}
              this free trial request?
            </p>
          </div>

          <DialogFooter className="gap-3 pt-2">
            <FreeTrialButton
              onClick={closeConfirmDialog}
              variant="gray"
              className="min-w-24"
              aria-label="ui-cancel-confirmation"
            >
              Cancel
            </FreeTrialButton>
            <FreeTrialButton
              onClick={confirmAction}
              variant={confirmDialog.action === "approve" ? "success" : "danger"}
              className="min-w-24"
              aria-label={
                confirmDialog.action === "approve" ? "ui-confirm-approve" : "ui-confirm-delete"
              }
            >
              {confirmDialog.action === "approve" ? "Approve" : "Delete"}
            </FreeTrialButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={membershipDialog.open} onOpenChange={closeMembershipDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Change Membership</DialogTitle>
          </DialogHeader>
          <div className="mb-6">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Membership Type</label>
              <select
                value={selectedMembership}
                onChange={handleMembershipChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="FREE">Free</option>
                <option value="PREMIUM">Premium</option>
              </select>

              <div className="flex items-center mt-3 text-sm text-gray-600">
                <svg
                  className="h-4 w-4 mr-1 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Current membership:{" "}
                <span className="font-medium ml-1">{membershipDialog.currentMembership}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <FreeTrialButton
              onClick={closeMembershipDialog}
              variant="gray"
              className="mr-2"
              aria-label="ui-cancel-membership-change"
            >
              Cancel
            </FreeTrialButton>
            <FreeTrialButton
              onClick={updateUserMembershipStatus}
              variant="primary"
              disabled={updatingMembership || !membershipDialog.userId}
              title={!membershipDialog.userId ? "Cannot update: Missing user ID" : ""}
              aria-label="ui-update-user-membership"
            >
              {updatingMembership ? "Updating..." : "Update Membership"}
            </FreeTrialButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FreeTrialScreen;

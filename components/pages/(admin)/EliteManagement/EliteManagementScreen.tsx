"use client";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import YesNoSwitch from "@/components/pages/(dashboard)/subscription/ui/yesno-switch";
import {
  getEliteConfig,
  updateEliteConfig,
  getEliteWaitlist,
  deleteEliteWaitlistEntry,
  notifyEliteWaitlistEntry,
} from "@/api/admin";
import {
  FaEye,
  FaLock,
  FaUsers,
  FaMoneyBillWave,
  FaUserPlus,
  FaSpinner,
  FaSave,
  FaEnvelope,
  FaTrash,
  FaSearch,
  FaCalendarAlt,
} from "react-icons/fa";
import ServerPagination from "@/components/Pagination/ServerPagination";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import { format } from "date-fns";

interface EliteConfig {
  id: number;
  isVisible: boolean;
  isOpen: boolean;
  totalSlots: number;
  price: number | null;
  createdAt: string;
  updatedAt: string;
}

interface WaitlistEntry {
  id: number;
  fullName: string;
  email: string;
  agencyName?: string;
  agencyId?: number;
  userId?: number;
  notified: boolean;
  notifiedAt: string | null;
  createdAt: string;
}

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Waitlist Management Content Component
const EliteManagementContent: React.FC = () => {
  // State
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState<boolean>(false);
  const [selectedEntry, setSelectedEntry] = useState<WaitlistEntry | null>(null);

  // Fetch waitlist entries
  const fetchWaitlistEntries = async (page = 1, limit = 10, search = "") => {
    setLoading(true);
    try {
      const params: any = { page, limit };
      if (search) {
        params.search = search;
      }

      const response = await getEliteWaitlist(params);

      if (response.success && response.data) {
        setWaitlistEntries(response.data.entries);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error("Error fetching waitlist entries:", error);
      toast.error("Failed to load waitlist entries");
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchWaitlistEntries(pagination.page, pagination.limit);
  }, [pagination.page, pagination.limit]);

  // Handle page change
  const handlePageChange = (page: number) => {
    fetchWaitlistEntries(page, pagination.limit, searchTerm);
  };

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    fetchWaitlistEntries(1, pagination.limit, searchTerm);
  };

  // Handle delete entry
  const handleDeleteEntry = (entry: WaitlistEntry) => {
    setSelectedEntry(entry);
    setIsDeleteModalOpen(true);
  };

  // Confirm delete entry
  const handleConfirmDelete = async () => {
    if (!selectedEntry) return;

    try {
      const response = await deleteEliteWaitlistEntry(selectedEntry.id);

      if (response.success) {
        toast.success("Waitlist entry deleted successfully");
        fetchWaitlistEntries(pagination.page, pagination.limit, searchTerm);
      }
    } catch (error) {
      console.error("Error deleting waitlist entry:", error);
      toast.error("Failed to delete waitlist entry");
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedEntry(null);
    }
  };

  // Handle notify entry
  const handleNotifyEntry = (entry: WaitlistEntry) => {
    setSelectedEntry(entry);
    setIsNotifyModalOpen(true);
  };

  // Confirm notify entry
  const handleConfirmNotify = async () => {
    if (!selectedEntry) return;

    try {
      const response = await notifyEliteWaitlistEntry(selectedEntry.id);

      if (response.success) {
        toast.success("Notification sent successfully");
        fetchWaitlistEntries(pagination.page, pagination.limit, searchTerm);
      }
    } catch (error) {
      console.error("Error sending notification:", error);
      toast.error("Failed to send notification");
    } finally {
      setIsNotifyModalOpen(false);
      setSelectedEntry(null);
    }
  };

  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return format(new Date(dateString), "MMM d, yyyy h:mm a");
  };

  return (
    <div className="space-y-6">
      {/* Search and filters */}
      <div className="p-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-coral-red focus:border-coral-red"
              placeholder="Search by name or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-coral-red text-white rounded-md hover:bg-coral-red/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-coral-red"
            disabled={isSearching}
          >
            {isSearching ? <FaSpinner className="animate-spin" /> : "Search"}
          </button>
        </form>
      </div>

      {/* Waitlist entries table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-coral-red mb-4"></div>
            <p className="text-gray-500">Loading waitlist entries...</p>
          </div>
        ) : waitlistEntries.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-xl font-medium text-gray-700 mb-3">No waitlist entries found</h3>
            <p className="text-gray-500">
              {searchTerm
                ? "Try a different search term."
                : "There are no agencies on the waitlist."}
            </p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Agency Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Join Date
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Last Notified
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Delete
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {waitlistEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {entry.agencyName || entry.fullName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{entry.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <FaCalendarAlt className="mr-1 text-gray-400" />
                      {formatDate(entry.createdAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {entry.notified ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {formatDate(entry.notifiedAt)}
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          Never
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleNotifyEntry(entry)}
                      className="text-blue-600 hover:text-blue-900 p-1 rounded-full hover:bg-blue-100"
                      title="Send notification"
                    >
                      <FaEnvelope />
                    </button>
                    {/* <div className="flex space-x-2"> */}
                    {/* </div> */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleDeleteEntry(entry)}
                      className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100"
                      title="Delete from waitlist"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && waitlistEntries.length > 0 && (
        <div className="p-4">
          <ServerPagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            pageSize={pagination.limit}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedEntry && (
        <ConfirmationModal
          title="Delete from Waitlist"
          description={`Are you sure you want to remove ${
            selectedEntry.agencyName || selectedEntry.fullName
          } from the waitlist?`}
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* Notify Confirmation Modal */}
      {isNotifyModalOpen && selectedEntry && (
        <ConfirmationModal
          title="Send Notification"
          description={`Are you sure you want to send a notification email to ${
            selectedEntry.agencyName || selectedEntry.fullName
          }?`}
          confirmButtonText="Send Email"
          cancelButtonText="Cancel"
          loadingText="Sending..."
          onConfirm={handleConfirmNotify}
          onCancel={() => setIsNotifyModalOpen(false)}
        />
      )}
    </div>
  );
};

const EliteManagementScreen: React.FC = () => {
  // Tab state
  const [activeTab, setActiveTab] = useState<"CONTROL" | "WAITLIST">("CONTROL");

  // Elite configuration state
  const [eliteConfig, setEliteConfig] = useState<EliteConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // Form state
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [totalSlots, setTotalSlots] = useState<number>(5);
  const [remainingSlots, setRemainingSlots] = useState<number>(5);
  const [activeSubscriptions, setActiveSubscriptions] = useState<number>(0);
  const [price, setPrice] = useState<number>(999);

  // Fetch Elite configuration
  const fetchEliteConfig = async () => {
    setLoading(true);
    try {
      const response = await getEliteConfig();

      if (response.success && response.data) {
        const data = response.data;
        const config = data.eliteConfig;

        setEliteConfig(config);
        setIsVisible(config?.isVisible ?? true);
        setIsOpen(config?.isOpen ?? true);
        setTotalSlots(config?.totalSlots ?? 5);
        setPrice(config?.price ?? 999);

        // Set active subscriptions and calculate remaining slots
        setActiveSubscriptions(data.activeSubscriptions || 0);
        setRemainingSlots(Math.max(0, (config?.totalSlots ?? 5) - (data.activeSubscriptions || 0)));
      }
    } catch (error) {
      console.error("Error fetching Elite configuration:", error);
      toast.error("Failed to load Elite configuration");
    } finally {
      setLoading(false);
    }
  };

  // Update Elite configuration
  const handleUpdateEliteConfig = async () => {
    setSaving(true);
    try {
      const response = await updateEliteConfig({
        isVisible,
        isOpen,
        totalSlots,
        price,
      });

      if (response.success) {
        setEliteConfig(response.data);
        toast.success("Elite configuration updated successfully");
      }
    } catch (error) {
      console.error("Error updating Elite configuration:", error);
      toast.error("Failed to update Elite configuration");
    } finally {
      setSaving(false);
    }
  };

  // Handle remaining slots change
  const handleRemainingSlots = (value: number) => {
    // Ensure value is not negative
    const newRemainingSlots = Math.max(0, value);
    setRemainingSlots(newRemainingSlots);

    // Calculate new total slots based on remaining slots + active subscriptions
    const newTotalSlots = newRemainingSlots + activeSubscriptions;
    setTotalSlots(newTotalSlots);
  };

  // Handle total slots change
  const handleTotalSlots = (value: number) => {
    // Ensure value is not less than active subscriptions
    const newTotalSlots = Math.max(activeSubscriptions, value);
    setTotalSlots(newTotalSlots);

    // Calculate new remaining slots
    setRemainingSlots(Math.max(0, newTotalSlots - activeSubscriptions));
  };

  // Load data on component mount
  useEffect(() => {
    fetchEliteConfig();
  }, []);

  // Handle tab change
  const handleTabChange = (tab: "CONTROL" | "WAITLIST") => {
    if (tab !== activeTab) {
      setActiveTab(tab);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header with gradient background */}
      <div className="p-6">
        <h1 className="text-xl sm:text-3xl font-bold">Elite Plan Management</h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        <button
          className={`flex items-center px-6 py-4 font-medium text-sm transition-all duration-200 ${
            activeTab === "CONTROL"
              ? "border-b-2 border-primary text-primary bg-red-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
          onClick={() => handleTabChange("CONTROL")}
        >
          Control Display & Availability
        </button>
        <button
          className={`flex items-center px-6 py-4 font-medium text-sm transition-all duration-200 ${
            activeTab === "WAITLIST"
              ? "border-b-2 border-primary text-primary bg-red-50"
              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
          }`}
          onClick={() => handleTabChange("WAITLIST")}
        >
          Waitlist Management
        </button>
      </div>

      {/* Content based on active tab */}
      {activeTab === "CONTROL" && (
        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-coral-red mb-4"></div>
              <p className="text-gray-500">Loading configuration...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column */}

                <div className="space-y-8">
                  {/* Subscription Slots */}
                  <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                      <div className="flex items-center">
                        <FaUsers className="text-deep-blue mr-3 text-lg" />
                        <h3 className="text-lg font-semibold text-deep-blue">Subscription Slots</h3>
                      </div>
                    </div>
                    <div className="p-6 space-y-6">
                      <div className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                        <label
                          htmlFor="totalSlots"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Total Elite Slots
                        </label>
                        <input
                          type="number"
                          name="totalSlots"
                          id="totalSlots"
                          className="mt-2 focus:ring-coral-red focus:border-coral-red block py-3 pl-3 w-full sm:text-sm border-gray-300 rounded-md"
                          value={totalSlots}
                          onChange={(e) => handleTotalSlots(Number(e.target.value))}
                          min={activeSubscriptions}
                        />
                        <p className="mt-2 text-sm text-gray-500">
                          Maximum number of Elite subscriptions allowed
                        </p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                        <label
                          htmlFor="remainingSlots"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Remaining Elite Slots
                        </label>
                        <input
                          type="number"
                          name="remainingSlots"
                          id="remainingSlots"
                          className="mt-2 focus:ring-coral-red focus:border-coral-red block  py-3 pl-3 w-full sm:text-sm border-gray-300 rounded-md"
                          value={remainingSlots}
                          onChange={(e) => handleRemainingSlots(Number(e.target.value))}
                          min={0}
                        />
                        <p className="mt-2 text-sm text-gray-500">
                          Number of slots available for new subscriptions
                        </p>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors duration-200">
                        <div className="flex items-center">
                          <div className="bg-deep-blue rounded-full p-2 mr-3">
                            <FaUserPlus className="text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              Active Elite Subscriptions
                            </p>
                            <p className="mt-1 text-3xl font-bold text-deep-blue">
                              {activeSubscriptions}
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                              Current number of active Elite subscriptions
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Right Column */}
                <div className="space-y-8">
                  {/* Visibility Control */}
                  <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                      <div className="flex items-center">
                        <FaEye className="text-deep-blue mr-3 text-lg" />
                        <h3 className="text-lg font-semibold text-deep-blue">Visibility Control</h3>
                      </div>
                    </div>
                    <div className="p-6 space-y-6">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                        <div>
                          <p className="font-medium text-gray-800">Show Elite Plan</p>
                          <p className="text-sm text-gray-500 mt-1">
                            Toggle to show or hide the Elite plan on the frontend
                          </p>
                        </div>
                        <YesNoSwitch value={isVisible} onValueChange={setIsVisible} />
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                        <div>
                          <p className="font-medium text-gray-800">Open for Subscriptions</p>
                          <p className="text-sm text-gray-500 mt-1">
                            Toggle to open or close Elite plan for new subscriptions
                          </p>
                        </div>
                        <YesNoSwitch value={isOpen} onValueChange={setIsOpen} />
                      </div>
                    </div>
                  </div>

                  {/* Price Control */}
                  {/* <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                      <div className="flex items-center">
                        <FaMoneyBillWave className="text-deep-blue mr-3 text-lg" />
                        <h3 className="text-lg font-semibold text-deep-blue">Price Control</h3>
                      </div>
                    </div>
                    <div className="p-6">
                      <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                          Elite Plan Price ($/month)
                        </label>
                        <div className="mt-2 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">$</span>
                          </div>
                          <input
                            type="number"
                            name="price"
                            id="price"
                            className="focus:ring-coral-red focus:border-coral-red block w-full pl-7 pr-12
                            py-3 sm:text-sm border-gray-300 rounded-md"
                            placeholder="0.00"
                            value={price || ""}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            min="0"
                          />
                          <div className="absolute inset-y-0 right-0 pr- flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">/month</span>
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-500">
                          This price will be displayed on the Elite plan section
                        </p>
                      </div>
                    </div>
                  </div> */}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end mt-8">
                <button
                  type="button"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-coral-red hover:bg-coral-red/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-coral-red transition-colors duration-200"
                  onClick={handleUpdateEliteConfig}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <FaSave className="mr-2" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Waitlist Management Tab (Empty for now) */}
      {activeTab === "WAITLIST" && (
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center">
                <FaLock className="text-deep-blue mr-3 text-lg" />
                <h3 className="text-lg font-semibold text-deep-blue">Waitlist Management</h3>
              </div>
            </div>

            <EliteManagementContent />
          </div>
        </div>
      )}
    </div>
  );
};

export default EliteManagementScreen;
"use client";
import React, { useState, useEffect } from "react";
import { FaSearch, FaFilter, FaArchive, FaInbox } from "react-icons/fa";
import ReportsDataTable from "./ReportsDataTable";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import ServerPagination from "@/components/Pagination/ServerPagination";
import { getOpenReports, getArchivedReports, archiveReport, reopenReport, blockReportedUser, deleteReport } from "@/api/admin";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// Types
export interface Report {
  id: number;
  reporterId: number;
  reporterName: string;
  reporterEmail: string;
  reporterRole: string;
  reportedId: number;
  reportedName: string;
  reportedEmail: string;
  reportedRole: string;
  reportedIsBlocked: boolean;
  title: string;
  reason: string;
  status: string;
  createdAt: string;
  resolvedAt: string | null;
}

export default function ReportsScreen({ activeTab = 'OPEN', filters }: { activeTab: string, filters?: any }) {
  const router = useRouter();
  
  // Data management
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  
  // Search and filters
  const [searchQuery, setSearchQuery] = useState(filters?.query || '');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  
  // Action states
  const [reportToArchive, setReportToArchive] = useState<number | null>(null);
  const [reportToReopen, setReportToReopen] = useState<number | null>(null);
  const [reportToBlock, setReportToBlock] = useState<number | null>(null);
  const [reportToDelete, setReportToDelete] = useState<number | null>(null);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isReopenModalOpen, setIsReopenModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Search debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch data when tab, filters, or search changes
  useEffect(() => {
    fetchReports();
  }, [activeTab, debouncedSearchQuery, pagination.page, pagination.limit]);

  // Fetch reports based on active tab
  const fetchReports = async () => {
    setLoading(true);
    try {
      const currentParams = {
        page: pagination.page,
        limit: pagination.limit,
        query: debouncedSearchQuery,
      };

      let response;
      if (activeTab === 'OPEN') {
        response = await getOpenReports(currentParams);
      } else {
        response = await getArchivedReports(currentParams);
      }

      setReports(response.reports);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  // Handle pagination change
  const handlePageChange = (newPage: number) => {
    updateUrlWithParams({ page: newPage.toString() });
    setPagination(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Update URL with search params for bookmarking/sharing
  const updateUrlWithParams = (newParams: Record<string, string>) => {
    const searchParams = new URLSearchParams(window.location.search);
    
    // Update or add each parameter
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) {
        searchParams.set(key, value);
      } else {
        searchParams.delete(key);
      }
    });
    
    // Build the new URL
    const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
    
    // Update the URL without refreshing the page
    window.history.pushState({}, '', newUrl);
  };

  // Handle search input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setSearchQuery(newQuery);
    updateUrlWithParams({ query: newQuery, page: '1' });
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
  };

  // Archive a report
  const handleArchiveClick = (reportId: number) => {
    setReportToArchive(reportId);
    setIsArchiveModalOpen(true);
  };

  const handleConfirmArchive = async () => {
    if (!reportToArchive) return;
    
    try {
      await archiveReport(reportToArchive);
      toast.success("Report archived successfully");
      setIsArchiveModalOpen(false);
      setReportToArchive(null);
      fetchReports();
    } catch (error) {
      console.error("Error archiving report:", error);
      toast.error("Failed to archive report");
    }
  };

  // Reopen an archived report
  const handleReopenClick = (reportId: number) => {
    setReportToReopen(reportId);
    setIsReopenModalOpen(true);
  };

  const handleConfirmReopen = async () => {
    if (!reportToReopen) return;
    
    try {
      await reopenReport(reportToReopen);
      toast.success("Report reopened successfully");
      setIsReopenModalOpen(false);
      setReportToReopen(null);
      fetchReports();
    } catch (error) {
      console.error("Error reopening report:", error);
      toast.error("Failed to reopen report");
    }
  };

  // Block a reported user
  const handleBlockClick = (reportId: number) => {
    setReportToBlock(reportId);
    setIsBlockModalOpen(true);
  };

  const handleConfirmBlock = async () => {
    if (!reportToBlock) return;
    
    try {
      await blockReportedUser(reportToBlock);
      toast.success("User blocked and report archived");
      setIsBlockModalOpen(false);
      setReportToBlock(null);
      fetchReports();
    } catch (error) {
      console.error("Error blocking user:", error);
      toast.error("Failed to block user");
    }
  };

  // Delete a report
  const handleDeleteClick = (reportId: number) => {
    setReportToDelete(reportId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!reportToDelete) return;
    
    try {
      await deleteReport(reportToDelete);
      toast.success("Report deleted successfully");
      setIsDeleteModalOpen(false);
      setReportToDelete(null);
      fetchReports();
    } catch (error) {
      console.error("Error deleting report:", error);
      toast.error("Failed to delete report");
    }
  };

  // Tab navigation
  const handleTabChange = (tab: string) => {
    if (tab === activeTab) return;
    
    // Navigate to the appropriate URL based on the tab
    const basePath = '/admin/reports';
    const newPath = tab === 'OPEN' ? `${basePath}/open` : `${basePath}/archived`;
    router.push(newPath);
  };

  return (
    <div className="flex flex-col space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">
          {activeTab === 'OPEN' ? 'Reported Cases' : 'Archived Reports'}
        </h1>
        
        {/* Search input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Search reports..."
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full"
            value={searchQuery}
            onChange={handleSearchChange}
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>
      </div>

      {/* Tab navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex -mb-px">
          <button
            onClick={() => handleTabChange('OPEN')}
            className={`mr-8 py-4 px-1 font-medium text-sm border-b-2 ${
              activeTab === 'OPEN'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            aria-label="ui-show-open-reports"
          >
            <FaInbox className="inline-block mr-2" />
            Reported Cases
          </button>
          <button
            onClick={() => handleTabChange('ARCHIVED')}
            className={`mr-8 py-4 px-1 font-medium text-sm border-b-2 ${
              activeTab === 'ARCHIVED'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            aria-label="ui-show-archived-reports"
          >
            <FaArchive className="inline-block mr-2" />
            Archived Cases
          </button>
        </nav>
      </div>

      {/* Data Table */}
      <ReportsDataTable
        reports={reports}
        loading={loading}
        activeTab={activeTab}
        onArchive={handleArchiveClick}
        onReopen={handleReopenClick}
        onBlock={handleBlockClick}
        onDelete={handleDeleteClick}
      />

      {/* Pagination */}
      <ServerPagination
        currentPage={pagination.page}
        totalPages={pagination.totalPages}
        pageSize={pagination.limit}
        onPageChange={handlePageChange}
      />

      {/* Archive Confirmation Modal */}
      {isArchiveModalOpen && (
        <ConfirmationModal
          title="Archive Report"
          description="Are you sure you want to archive this report? It will be moved to the archived reports section."
          confirmButtonText="Archive"
          cancelButtonText="Cancel"
          loadingText="Archiving..."
          onConfirm={handleConfirmArchive}
          onCancel={() => setIsArchiveModalOpen(false)}
        />
      )}

      {/* Reopen Confirmation Modal */}
      {isReopenModalOpen && (
        <ConfirmationModal
          title="Reopen Report"
          description="Are you sure you want to reopen this archived report? It will be moved back to the open reports section."
          confirmButtonText="Reopen"
          cancelButtonText="Cancel"
          loadingText="Reopening..."
          onConfirm={handleConfirmReopen}
          onCancel={() => setIsReopenModalOpen(false)}
        />
      )}

      {/* Block User Confirmation Modal */}
      {isBlockModalOpen && (
        <ConfirmationModal
          title="Block User"
          description="Are you sure you want to block this user? They will be unable to access their account, and this report will be archived."
          confirmButtonText="Block User"
          cancelButtonText="Cancel"
          loadingText="Blocking..."
          onConfirm={handleConfirmBlock}
          onCancel={() => setIsBlockModalOpen(false)}
        />
      )}

      {/* Delete Report Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title="Delete Report"
          description="Are you sure you want to permanently delete this report? This action cannot be undone."
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
} 
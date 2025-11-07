'use client';
import React, { useState, useEffect } from 'react';
import { getAllEmailLogs, getEmailStats, bulkDeleteEmailLogs } from '@/api/admin/emailLogs';
import AdminEmailManagementDatatable from './AdminEmailManagementDatatable';
import ConfirmationModal from '@/components/Modals/ConfirmationModal';
import { toast } from 'sonner';
import { FaTrash } from 'react-icons/fa';

// Add export function
const exportToCSV = (emailLogs: any[]) => {
  const headers = ['ID', 'To', 'From', 'Subject', 'Status', 'Sent Date', 'Content'];
  const csvContent = [
    headers.join(','),
    ...emailLogs.map(email => [
      email.id,
      `"${email.to}"`,
      `"${email.from}"`,
      `"${email.subject}"`,
      email.status,
      new Date(email.createdAt).toLocaleString(),
      `"${email.text || email.html?.replace(/<[^>]*>/g, '')}"`
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `email-logs-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
};

const AdminEmailManagementScreen = ({ initialEmailLogs, initialStats }: any) => {
  const [emailLogs, setEmailLogs] = useState(initialEmailLogs?.data || []);
  const [pagination, setPagination] = useState(initialEmailLogs?.pagination || {
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  });
  const [stats, setStats] = useState(initialStats?.data || {
    totalEmails: 0,
    sentEmails: 0,
    failedEmails: 0,
    last7DaysCount: 0,
    last30DaysCount: 0,
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Selection for bulk actions
  const [selectedEmails, setSelectedEmails] = useState([]);

  // Modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchEmailLogs = async (page = 1, query = searchQuery, status = filterStatus) => {
    return fetchEmailLogsWithLimit(page, query, status, pagination.limit);
  };

  const fetchStats = async () => {
    try {
      const response = await getEmailStats();
      setStats(response.data || {
        totalEmails: 0,
        sentEmails: 0,
        failedEmails: 0,
        last7DaysCount: 0,
        last30DaysCount: 0,
      });
    } catch (error) {
      console.error('Error fetching email stats:', error);
    }
  };

  useEffect(() => {
    if (!initialEmailLogs || !initialStats) {
      fetchEmailLogs();
      fetchStats();
    }
  }, [initialEmailLogs, initialStats]);

  // Effect to fetch data when filters change but page doesn't need to reset
  useEffect(() => {
    // Only fetch if we're already on page 1, otherwise the page change effect will handle it
    if (pagination.page === 1) {
      const delayDebounceFn = setTimeout(() => {
        fetchEmailLogs();
      }, 300);

      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchQuery, filterStatus]);

  // Reset selected emails when filters change
  useEffect(() => {
    setSelectedEmails([]);
  }, [searchQuery, filterStatus, pagination.page, pagination.limit]);

  const handlePageChange = (page: number) => {
    fetchEmailLogs(page);
  };

  const handlePageSizeChange = (newSize: number) => {
    // Update pagination state with new limit and reset to page 1
    const newPagination = {
      ...pagination,
      limit: newSize,
      page: 1
    };
    
    // Update state immediately
    setPagination(newPagination);
    
    // Refetch data with new page size - use the new limit directly
    fetchEmailLogsWithLimit(1, searchQuery, filterStatus, newSize);
  };

  // Separate function to fetch with specific limit
  const fetchEmailLogsWithLimit = async (page = 1, query = searchQuery, status = filterStatus, limit = pagination.limit) => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit,
      };

      if (query) {
        if (query.includes('@')) {
          params.recipient = query;
        } else {
          params.subject = query;
        }
      }

      if (status && status !== 'all') {
        params.status = status;
      }

      const response = await getAllEmailLogs(params);
      
      setEmailLogs(response.data || []);
      
      // Update pagination state with response data
      setPagination(response.pagination || {
        total: 0,
        page: page,
        limit: limit,
        pages: 1,
      });
    } catch (error) {
      console.error('Error fetching email logs:', error);
      toast.error('Failed to fetch email logs');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    fetchEmailLogs(1, query);
  };

  const handleStatusFilter = (status: string) => {
    setFilterStatus(status);
    fetchEmailLogs(1, searchQuery, status);
  };

  const handleRefresh = () => {
    fetchEmailLogs();
    fetchStats();
  };

  const handleExport = () => {
    if (emailLogs.length === 0) {
      toast.error('No emails to export');
      return;
    }
    exportToCSV(emailLogs);
    toast.success('Email logs exported successfully');
  };

  // Handle bulk actions
  const handleBulkDelete = async () => {
    try {
      const emailIds = selectedEmails.map((email) => email.id);
      
      await bulkDeleteEmailLogs(emailIds);
      toast.success("Selected email logs have been deleted");
      setIsDeleteModalOpen(false);
      setSelectedEmails([]);
      
      // Refresh both email logs and stats
      fetchEmailLogs();
      fetchStats();
    } catch (error) {
      console.error("Error deleting email logs:", error);
      toast.error("Failed to delete selected email logs");
    }
  };

  // Toggle selection for an email
  const toggleEmailSelection = (email) => {
    if (selectedEmails.some((selected) => selected.id === email.id)) {
      setSelectedEmails(selectedEmails.filter((selected) => selected.id !== email.id));
    } else {
      setSelectedEmails([...selectedEmails, email]);
    }
  };

  // Toggle all emails selection
  const toggleAllSelection = () => {
    if (selectedEmails.length === emailLogs.length) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails([...emailLogs]);
    }
  };

  // Determine if we have any selected emails
  const hasSelectedEmails = selectedEmails.length > 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Email Management</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="pb-2">
            <div className="text-sm font-medium text-gray-500">
              Total Emails
            </div>
          </div>
          <div className="pt-2">
            <div className="text-2xl font-bold">{stats.totalEmails}</div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="pb-2">
            <div className="text-sm font-medium text-gray-500">
              Sent Successfully
            </div>
          </div>
          <div className="pt-2">
            <div className="text-2xl font-bold text-green-600">{stats.sentEmails}</div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="pb-2">
            <div className="pb-2">
              <div className="text-sm font-medium text-gray-500">
                Failed Emails
              </div>
            </div>
            <div className="pt-2">
              <div className="text-2xl font-bold text-red-600">{stats.failedEmails}</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="pb-2">
            <div className="text-sm font-medium text-gray-500">
              Last 7 Days
            </div>
          </div>
          <div className="pt-2">
            <div className="text-2xl font-bold">{stats.last7DaysCount}</div>
          </div>
        </div>
      </div>

      {/* Email Logs Section */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="mb-4 border-b">
          <div className="flex space-x-4">
            <button 
              className={`pb-2 px-1 ${filterStatus === 'all' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
              onClick={() => handleStatusFilter('all')}
              aria-label="ui-filter-all"
            >
              All
            </button>
            <button 
              className={`pb-2 px-1 ${filterStatus === 'sent' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
              onClick={() => handleStatusFilter('sent')}
              aria-label="ui-filter-sent"
            >
              Sent
            </button>
            <button 
              className={`pb-2 px-1 ${filterStatus === 'failed' ? 'border-b-2 border-blue-500 font-medium' : ''}`}
              onClick={() => handleStatusFilter('failed')}
              aria-label="ui-filter-failed"
            >
              Failed
            </button>
          </div>
        </div>
        
        <div className="mt-4">
          {/* Bulk Delete Button - Only show if emails are selected */}
          {hasSelectedEmails && (
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                disabled={!hasSelectedEmails}
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 ${
                  hasSelectedEmails
                    ? "bg-red text-white hover:bg-red/80"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                } rounded text-sm sm:text-base`}
                aria-label={`Delete ${selectedEmails.length} selected email logs`}
              >
                <FaTrash /> Delete Emails
              </button>
            </div>
          )}
          
          <AdminEmailManagementDatatable
            emailLogs={emailLogs}
            pagination={pagination}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSearch={handleSearch}
            onRefresh={handleRefresh}
            onExport={handleExport}
            selectedEmails={selectedEmails}
            toggleEmailSelection={toggleEmailSelection}
            toggleAllSelection={toggleAllSelection}
            hasSelectedEmails={hasSelectedEmails}
          />
        </div>
      </div>

      {/* Bulk Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title="Delete Selected Email Logs"
          description={`Are you sure you want to delete ${selectedEmails.length} selected email log${
            selectedEmails.length > 1 ? "s" : ""
          }? This action cannot be undone.`}
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={handleBulkDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminEmailManagementScreen; 
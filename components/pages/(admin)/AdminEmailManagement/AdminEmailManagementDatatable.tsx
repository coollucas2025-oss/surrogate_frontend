'use client'
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { Search } from 'lucide-react';
import ServerPagination from '@/components/Pagination/ServerPagination';
import { deleteEmailLog } from '@/api/admin/emailLogs';
import AdminEmailDetailsModal from './AdminEmailDetailsModal';

interface EmailLog {
  id: number;
  to: string;
  from: string;
  subject: string;
  html: string;
  text: string;
  status: string;
  errorDetails?: string;
  metadata?: any;
  createdAt: string;
}

interface AdminEmailManagementDatatableProps {
  emailLogs: EmailLog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSearch: (query: string) => void;
  onRefresh: () => void;
  onExport: () => void;
  selectedEmails: EmailLog[];
  toggleEmailSelection: (email: EmailLog) => void;
  toggleAllSelection: () => void;
  hasSelectedEmails: boolean;
}

const AdminEmailManagementDatatable: React.FC<AdminEmailManagementDatatableProps> = ({
  emailLogs,
  pagination,
  onPageChange,
  onPageSizeChange,
  onSearch,
  onRefresh,
  onExport,
  selectedEmails,
  toggleEmailSelection,
  toggleAllSelection,
  hasSelectedEmails,
}) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSearch = () => {
    onSearch(searchQuery);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleViewEmail = (email: EmailLog) => {
    setSelectedEmail(email);
    setIsDialogOpen(true);
  };

  const handleCloseModal = () => {
    setIsDialogOpen(false);
  };

  const handleDeleteEmail = async (id: number) => {
    try {
      await deleteEmailLog(id);
      toast.success('Email log deleted successfully');
      onRefresh();
    } catch (error) {
      toast.error('Failed to delete email log');
      console.error('Error deleting email log:', error);
    }
  };



  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-green/10 text-green';
      case 'failed':
        return 'text-[#ff0033]/10 text-[#ff0033]';
      default:
        return 'bg-gray-700 text-white';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Email Logs</h2>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <input
              placeholder="Search by email or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="min-w-[300px] border border-gray-300 rounded-md px-3 py-2"
            />
            <button
              onClick={handleSearch}
              className="absolute right-0 top-0 h-full px-3 text-gray-500"
              aria-label="ui-search"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={onExport}
            className="bg-green text-white py-2 px-4 rounded-md hover:bg-green-700"
            aria-label="ui-export"
          >
            Export CSV
          </button>
          <button
            onClick={onRefresh}
            className="bg-bright-cyan text-white py-2 px-4 rounded-md hover:bg-bright-cyan/80"
            aria-label="ui-refresh"
          >
            Refresh
          </button>
          

        </div>
      </div>

      <div className="rounded-md border">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={emailLogs.length > 0 && selectedEmails.length === emailLogs.length}
                  onChange={toggleAllSelection}
                  aria-label="Select all email logs for bulk actions"
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {emailLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8">
                  No email logs found
                </td>
              </tr>
            ) : (
              emailLogs.map((email, index) => (
                <tr key={email.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={selectedEmails.includes(email)}
                      onChange={() => toggleEmailSelection(email)}
                      aria-label={`Select email log ${email.id}`}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {(pagination.page - 1) * pagination.limit + index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap max-w-[200px] truncate">{email.to}</td>
                  <td className="px-6 py-4 whitespace-nowrap max-w-[300px] truncate">{email.subject}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1.5 text-lg rounded-md font-medium ${getStatusBadgeClass(
                        email.status
                      )}`}
                    >
                      {email.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {formatDistanceToNow(new Date(email.createdAt), { addSuffix: true })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewEmail(email)}
                        className="border border-bright-turquoise text-bright-turquoise px-3 py-1 rounded-md hover:bg-bright-turquoise hover:text-white"
                        aria-label="ui-view-email"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDeleteEmail(email.id)}
                        className="bg-coral-red text-white px-3 py-1 rounded-md hover:bg-coral-red/80"
                        aria-label="ui-delete-email"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ServerPagination
        currentPage={pagination.page}
        totalPages={pagination.pages}
        onPageChange={onPageChange}
        pageSize={pagination.limit}
        onPageSizeChange={onPageSizeChange}
      />

      {/* Use the new modal component */}
      {selectedEmail && (
        <AdminEmailDetailsModal
          email={selectedEmail}
          isOpen={isDialogOpen}
          onClose={handleCloseModal}
        />
      )}


    </div>
  );
};

export default AdminEmailManagementDatatable;
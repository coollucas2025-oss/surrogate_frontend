'use client';

import { useState, useEffect } from 'react';
import AdminEmailManagement from "@/components/pages/(admin)/AdminEmailManagement/AdminEmailManagementScreen";
import { getAllEmailLogs, getEmailStats } from '@/api/admin/emailLogs';

export default function EmailManagementPage() {
  const [emailLogsData, setEmailLogsData] = useState({ 
    data: [], 
    pagination: { total: 0, page: 1, limit: 10, pages: 1 } 
  });
  const [emailStatsData, setEmailStatsData] = useState({
    data: { totalEmails: 0, sentEmails: 0, failedEmails: 0, last7DaysCount: 0, last30DaysCount: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch email logs
        const logsResponse = await getAllEmailLogs({
          page: 1,
          limit: 10
        });
        setEmailLogsData(logsResponse);

        // Fetch email stats
        const statsResponse = await getEmailStats();
        setEmailStatsData(statsResponse);
      } catch (error) {
        console.error('Error fetching email data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <AdminEmailManagement 
      initialEmailLogs={emailLogsData}
      initialStats={emailStatsData}
    />
  );
}

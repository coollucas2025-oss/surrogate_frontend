"use client";
import React, { useState } from "react";
import {
  FaArchive,
  FaUserSlash,
  FaUndo,
  FaCheck,
  FaUser,
  FaUserCheck,
  FaCalendarAlt,
  FaEye,
} from "react-icons/fa";
import { Report } from "./ReportsScreen";
import ReportsActionMenu from "./ReportsActionMenu";
import ReportDetailModal from "./ReportDetailModal";
import Link from "next/link";

interface ReportsDataTableProps {
  reports: Report[];
  loading: boolean;
  activeTab: string;
  onArchive: (reportId: number) => void;
  onReopen: (reportId: number) => void;
  onBlock: (reportId: number) => void;
  onDelete: (reportId: number) => void;
}

const ReportsDataTable: React.FC<ReportsDataTableProps> = ({
  reports,
  loading,
  activeTab,
  onArchive,
  onReopen,
  onBlock,
  onDelete,
}) => {
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const handleViewDetail = (report: Report) => {
    setSelectedReport(report);
    setIsDetailModalOpen(true);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Not available";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="bg-white shadow-md rounded-md p-6 text-center">
        <p className="text-gray-500">Loading reports...</p>
      </div>
    );
  }

  // Display card view for small screens
  const renderCardView = () => {
    return (
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {reports.length > 0 ? (
          reports.map((report) => (
            <div key={report.id} className="bg-white p-4 rounded-md shadow border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{report.title}</h3>
                  <div className="flex items-center text-sm text-gray-600">
                    <FaCalendarAlt className="mr-1" />
                    {formatDate(report.createdAt)}
                  </div>
                </div>
                <div className="flex items-center">
                  <button
                    onClick={() => handleViewDetail(report)}
                    className="mr-2 p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                    title="View Details"
                    aria-label="ui-view-report-details"
                  >
                    <FaEye />
                  </button>
                  <ReportsActionMenu
                    report={report}
                    activeTab={activeTab}
                    onArchive={onArchive}
                    onReopen={onReopen}
                    onBlock={onBlock}
                    onDelete={onDelete}
                    onViewDetail={handleViewDetail}
                  />
                </div>
              </div>

              <div className="space-y-2 text-sm mb-3">
                <div>
                  <span className="font-medium">Reporter:</span> {report.reporterName} (
                  {report.reporterRole})
                </div>
                <div>
                  <span className="font-medium">Reported:</span> {report.reportedName} (
                  {report.reportedRole})
                </div>
                <div>
                  <span className="font-medium">Reason:</span> {report.reason}
                </div>

                {report.resolvedAt && (
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Resolved:</span>
                    <span className="text-green-600">{formatDate(report.resolvedAt)}</span>
                  </div>
                )}

                {report.reportedIsBlocked && (
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Status:</span>
                    <span className="text-red-600 flex items-center">
                      <FaUserSlash className="mr-1" /> User Blocked
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-6 rounded-md shadow text-center">
            <p className="text-gray-500">No reports found.</p>
          </div>
        )}
      </div>
    );
  };

  // Table view for larger screens
  const renderTableView = () => {
    return (
      <div className="hidden sm:block bg-white shadow-md rounded-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-background text-black">
              <tr>
                <th className="px-4 py-4">Reporter</th>
                <th className="px-4 py-4">Reported User</th>
                <th className="px-4 py-4">Title</th>
                <th className="px-4 py-4">Reason</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.length > 0 ? (
                reports.map((report) => (
                  <tr key={report.id} className="border-b border-lineColor">
                    <td className="px-4 py-5">
                      <div className="flex flex-col">
                        <Link
                          href={
                            report.reporterRole === "PARENT"
                              ? `/parents/${report.reporterId}`
                              : report.reporterRole === "AGENCY"
                              ? `/agencies/${report.reporterId}`
                              : report.reporterRole === "SURROGATE"
                              ? `/surrogates/${report.reporterId}`
                              : "#"
                          }
                        >
                          <span className="font-medium">{report.reporterName}</span>
                        </Link>
                        <span className="text-sm text-gray-600">{report.reporterEmail}</span>
                        <span className="text-xs text-gray-500">{report.reporterRole}</span>
                      </div>
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex flex-col">
                        <Link
                          href={
                            report.reportedRole === "PARENT"
                              ? `/parents/${report.reportedId}`
                              : report.reportedRole === "AGENCY"
                              ? `/agencies/${report.reportedId}`
                              : report.reporterRole === "SURROGATE"
                              ? `/surrogates/${report.reporterId}`
                              : "#"
                          }
                        >
                          <span className="font-medium">{report.reportedName}</span>
                        </Link>

                        <span className="text-sm text-gray-600">{report.reportedEmail}</span>
                        <span className="text-xs text-gray-500">{report.reportedRole}</span>
                      </div>
                    </td>
                    <td className="px-4 py-5 font-medium">{report.title}</td>
                    <td className="px-4 py-5">
                      <div className="max-w-xs truncate">{report.reason}</div>
                    </td>
                    <td className="px-4 py-5">{formatDate(report.createdAt)}</td>
                    <td className="px-4 py-5">
                      {report.status === "OPEN" ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Open
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Archived
                        </span>
                      )}
                      {report.reportedIsBlocked && (
                        <span className="ml-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          User Blocked
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex items-center">
                        <button
                          onClick={() => handleViewDetail(report)}
                          className="mr-2 p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="View Details"
                          aria-label="ui-view-report-details"
                        >
                          <FaEye />
                        </button>
                        <ReportsActionMenu
                          report={report}
                          activeTab={activeTab}
                          onArchive={onArchive}
                          onReopen={onReopen}
                          onBlock={onBlock}
                          onDelete={onDelete}
                          onViewDetail={handleViewDetail}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-4 text-center">
                    No reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderCardView()}
      {renderTableView()}

      {/* Report Detail Modal */}
      <ReportDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        report={selectedReport}
      />
    </>
  );
};

export default ReportsDataTable;

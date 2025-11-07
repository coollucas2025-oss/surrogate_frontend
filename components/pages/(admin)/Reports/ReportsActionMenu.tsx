'use client'
import React, { useState } from 'react'
import { FaArchive, FaUserSlash, FaUndo, FaEllipsisV, FaTimes, FaEye, FaTrash } from 'react-icons/fa'
import { Report } from './ReportsScreen'

interface ReportsActionMenuProps {
  report: Report
  activeTab: string
  onArchive: (reportId: number) => void
  onReopen: (reportId: number) => void
  onBlock: (reportId: number) => void
  onDelete: (reportId: number) => void
  onViewDetail: (report: Report) => void
}

const ReportsActionMenu: React.FC<ReportsActionMenuProps> = ({ 
  report, 
  activeTab, 
  onArchive, 
  onReopen, 
  onBlock,
  onDelete,
  onViewDetail
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleMenuToggle = (e) => {
    e.stopPropagation()
    setIsModalOpen(!isModalOpen)
  }

  const handleAction = (action, e) => {
    e.stopPropagation()
    action()
    setIsModalOpen(false)
  }

  // Stop propagation of clicks inside modal to prevent closing
  const handleModalClick = (e) => {
    e.stopPropagation()
  }

  return (
    <>
      <button
        onClick={handleMenuToggle}
        className="p-2 rounded-full hover:bg-gray-100"
        title="Actions"
        aria-label="ui-open-report-actions"
      >
        <FaEllipsisV className="text-gray-600" />
      </button>
      
      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-72 max-w-md" 
            onClick={handleModalClick}
          >
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="font-medium text-lg">Report Actions</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="ui-close-report-actions"
              >
                <FaTimes />
              </button>
            </div>
            
            <ul className="py-2">
              {/* View details action - available for all tabs */}
              <li>
                <button
                  onClick={(e) => handleAction(() => onViewDetail(report), e)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  aria-label="ui-view-report-details"
                >
                  <FaEye className="mr-3 text-blue-600" /> View Report Details
                </button>
              </li>
              
              {/* Tab-specific actions */}
              {activeTab === 'OPEN' && (
                <>
                  <li>
                    <button
                      onClick={(e) => handleAction(() => onArchive(report.id), e)}
                      className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      aria-label="ui-archive-report"
                    >
                      <FaArchive className="mr-3 text-yellow-600" /> Archive Report
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={(e) => handleAction(() => onBlock(report.id), e)}
                      className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      aria-label="ui-block-reported-user"
                    >
                      <FaUserSlash className="mr-3 text-red-600" /> Block User
                    </button>
                  </li>
                </>
              )}
              
              {activeTab === 'ARCHIVED' && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onReopen(report.id), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label="ui-reopen-report"
                  >
                    <FaUndo className="mr-3 text-blue-600" /> Reopen Report
                  </button>
                </li>
              )}
              
              {/* Show block user action in archived tab only if user is not already blocked */}
              {activeTab === 'ARCHIVED' && !report.reportedIsBlocked && (
                <li>
                  <button
                    onClick={(e) => handleAction(() => onBlock(report.id), e)}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    aria-label="ui-block-reported-user"
                  >
                    <FaUserSlash className="mr-3 text-red-600" /> Block User
                  </button>
                </li>
              )}
              
              {/* Delete action - available for both tabs */}
              <li className="border-t pt-2">
                <button
                  onClick={(e) => handleAction(() => onDelete(report.id), e)}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center"
                  aria-label="ui-delete-report"
                >
                  <FaTrash className="mr-3 text-red-600" /> Delete Report
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default ReportsActionMenu; 
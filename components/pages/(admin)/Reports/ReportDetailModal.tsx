'use client'
import React from 'react'
import { Dialog, DialogPanel } from '@headlessui/react'
import { IoCloseSharp } from 'react-icons/io5'
import { FaCalendarAlt, FaUser, FaEnvelope, FaUserTag, FaFlag, FaUserSlash, FaCheck, FaEye } from 'react-icons/fa'
import { Report } from './ReportsScreen'

interface ReportDetailModalProps {
  isOpen: boolean
  onClose: () => void
  report: Report | null
}

const ReportDetailModal: React.FC<ReportDetailModalProps> = ({ isOpen, onClose, report }) => {
  if (!report) return null

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Not available'
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <Dialog
      open={isOpen}
      as="div"
      className="relative z-30 focus:outline-none"
      onClose={onClose}
    >
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto bg-black/80">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-full max-w-3xl rounded-lg bg-white p-6 md:p-8 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-2xl text-gray-500 hover:text-gray-700"
              aria-label="ui-close-report-details"
            >
              <IoCloseSharp />
            </button>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-1 flex items-center">
                <FaFlag className="mr-2 text-red-500" />
                Report Details
              </h2>
              <div className="flex items-center text-sm text-gray-500">
                <FaCalendarAlt className="mr-1" />
                <span>Reported on {formatDate(report.createdAt)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Reporter Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 border-b pb-2">Reporter Information</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <FaUser className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium">Name</p>
                      <p className="text-gray-600">{report.reporterName}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaEnvelope className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-gray-600">{report.reporterEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaUserTag className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium">Role</p>
                      <p className="text-gray-600">{report.reporterRole}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reported User Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 border-b pb-2">Reported User</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <FaUser className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium">Name</p>
                      <p className="text-gray-600">{report.reportedName}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaEnvelope className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-gray-600">{report.reportedEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaUserTag className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium">Role</p>
                      <p className="text-gray-600">{report.reportedRole}</p>
                    </div>
                  </div>
                  {report.reportedIsBlocked && (
                    <div className="flex items-center mt-2 bg-red-100 text-red-700 py-1 px-2 rounded">
                      <FaUserSlash className="mr-1" /> User is blocked
                    </div>
                  )}
                </div>
              </div>

              {/* Report Content */}
              <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 border-b pb-2">Report Information</h3>
                <div className="space-y-4">
                  <div>
                    <p className="font-medium">Report Title</p>
                    <p className="text-gray-600 bg-white p-2 rounded border">{report.title}</p>
                  </div>
                  <div>
                    <p className="font-medium">Report Reason</p>
                    <div className="bg-white p-3 rounded border text-gray-600 whitespace-pre-wrap">
                      {report.reason}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">Status:</p>
                    {report.status === 'OPEN' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Open
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <FaCheck className="mr-1" /> Archived
                      </span>
                    )}
                    {report.resolvedAt && (
                      <span className="text-sm text-gray-500">
                        (Resolved on {formatDate(report.resolvedAt)})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}

export default ReportDetailModal 
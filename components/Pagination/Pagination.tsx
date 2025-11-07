'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { createURLStringFromFilters } from '@/lib/helpers'

interface PaginationProps {
  currentPage: number
  totalPages: number
  pageSize: number
  filters: Record<string, string | number>
  baseUrl: string
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  filters,
  baseUrl
}) => {
  const router = useRouter()

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return

    const updatedFilters = { ...filters, page: newPage, pageSize }
    const queryString = createURLStringFromFilters(updatedFilters)
    router.push(`${baseUrl}${queryString}`)
  }

  const generatePageNumbers = () => {
    if (totalPages <= 1) {
      return [1] // Always show page 1 when only one page exists
    }

    const pages: (number | string)[] = []
    const maxDisplayedPages = 3

    // Always show first page
    pages.push(1)

    if (currentPage > 3) {
      pages.push('...')
    }

    let startPage = Math.max(2, currentPage - 1)
    let endPage = Math.min(totalPages - 1, currentPage + 1)

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    if (currentPage < totalPages - 2) {
      pages.push('...')
    }

    // Always show last page
    pages.push(totalPages)

    return pages
  }

  const pages = generatePageNumbers()

  return (
    <div className="flex justify-center items-center space-x-2 mt-4 custom-sm:mt-6 sm:mt-8">
      {/* Previous Button */}
      <button
      aria-label="Previous page"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`w-8 h-8 rounded-full flex items-center justify-center border 
          ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-secondary'} 
          border-gray-300 `}
      >
        &lt;
      </button>

      {/* Page Numbers */}
      {pages.map((page, index) =>
        typeof page === 'number' ? (
          <button
          aria-label={`Page ${page}`}
            key={index}
            onClick={() => handlePageChange(page)}
            className={`w-8 h-8 rounded-full flex items-center justify-center border 
              ${currentPage === page ? 'bg-primary text-white' : 'text-secondary'} 
              border-gray-300 `}
          >
            {page}
          </button>
        ) : (
          <span key={index} className="text-secondary px-2">
            {page}
          </span>
        )
      )}

      {/* Next Button */}
      <button
      aria-label="Next page"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`w-8 h-8 rounded-full flex items-center justify-center border 
          ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-secondary'} 
          border-gray-300 `}
      >
        &gt;
      </button>
    </div>
  )
}

export default Pagination

"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";

interface ServerPaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  baseUrl?: string;
  filters?: Record<string, any>;
  preserveParams?: boolean;
}

const ServerPagination: React.FC<ServerPaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  baseUrl,
  filters = {},
  preserveParams = true,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  // Create URL with query parameters
  const createUrl = (page: number) => {
    // Start with current URL if preserveParams is true
    const currentUrl = new URL(window.location.href);
    const searchParams = preserveParams
      ? new URLSearchParams(currentUrl.search)
      : new URLSearchParams();

    // Set page parameter
    searchParams.set("page", page.toString());

    // Set pageSize parameter if not default
    if (pageSize !== 10) {
      searchParams.set("pageSize", pageSize.toString());
    }

    // Add any additional filters
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value && key !== "page" && key !== "pageSize") {
          searchParams.set(key, value.toString());
        }
      });
    }

    // Build final URL
    const url = `${baseUrl || pathname}${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;
    return url;
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;

    if (onPageChange) {
      onPageChange(page);
    } else if (baseUrl || pathname) {
      router.push(createUrl(page));
    }
  };

  // Generate page numbers to display
  const generatePageNumbers = () => {
    if (totalPages <= 1) {
      return [1];
    }

    const pages: (number | string)[] = [];
    const maxDisplayedPages = 5;

    // Always show first page
    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    // Calculate start and end pages to show
    let startPage = Math.max(2, currentPage - 1);
    let endPage = Math.min(totalPages - 1, currentPage + 1);

    // Adjust the range if needed
    if (endPage - startPage < 2 && totalPages > 4) {
      if (currentPage < totalPages / 2) {
        endPage = Math.min(totalPages - 1, startPage + 2);
      } else {
        startPage = Math.max(2, endPage - 2);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    // Always show last page if there's more than one page
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  const pages = generatePageNumbers();

  if (totalPages <= 0) return null;

  return (
    <div className="flex justify-center items-center space-x-2 mt-6">
      {/* Previous Button */}
      <div className="flex justify-between w-full">
        <div className="flex gap-5">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`w-8 h-8 rounded-full flex items-center justify-center border
          ${
            currentPage === 1
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:bg-gray-100"
          }
          border-gray-300`}
            aria-label="Previous page"
          >
            &lt;
          </button>

          {/* Page Numbers */}
          {pages.map((page, index) =>
            typeof page === "number" ? (
              <button
                key={index}
                onClick={() => handlePageChange(page)}
                className={`w-8 h-8 rounded-full flex items-center justify-center border
              ${
                currentPage === page
                  ? "bg-primary text-white border-primary"
                  : "text-gray-700 border-gray-300 hover:bg-gray-100"
              }
            `}
                aria-label={`Page ${page}`}
                aria-current={currentPage === page ? "page" : undefined}
              >
                {page}
              </button>
            ) : (
              <span key={index} className="text-gray-500 px-1">
                {page}
              </span>
            )
          )}

          {/* Next Button */}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`w-8 h-8 rounded-full flex items-center justify-center border
          ${
            currentPage === totalPages
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:bg-gray-100"
          }
          border-gray-300`}
            aria-label="Next page"
          >
            &gt;
          </button>
        </div>

        {/* Page size selector */}
        <div className="ml-4 flex items-center">
          <span className="text-sm text-gray-500 mr-2">Show:</span>
          <select
            className="border border-gray-300 rounded px-2 py-1 text-sm"
            value={pageSize}
            onChange={(e) => {
              const newSize = Number(e.target.value);
              if (onPageSizeChange) {
                onPageSizeChange(newSize);
              } else if (onPageChange) {
                // Reset to page 1 when changing page size
                onPageChange(1);

                // Handle page size change (should be implemented by parent component)
                if (filters) {
                  filters.pageSize = newSize;
                  filters.page = 1;
                }
              } else {
                // Create URL with new page size
                const currentUrl = new URL(window.location.href);
                const searchParams = new URLSearchParams(currentUrl.search);
                searchParams.set("pageSize", newSize.toString());
                searchParams.set("page", "1");
                const url = `${baseUrl || pathname}?${searchParams.toString()}`;
                router.push(url);
              }
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
          {/* Page info */}
          <div className="ml-4 text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerPagination;

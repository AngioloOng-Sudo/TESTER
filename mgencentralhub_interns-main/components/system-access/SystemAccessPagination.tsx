"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

// --- DOTTED PAGINATION (Mobile Grid View) ---
interface DottedPaginationControlsProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}

export function DottedPaginationControls({
  page,
  totalPages,
  onPrev,
  onNext,
}: DottedPaginationControlsProps) {
  if (totalPages <= 1) return null;

  // --- SLIDING WINDOW LOGIC ---
  // We want to show a maximum of 5 dots at any time
  const MAX_VISIBLE_DOTS = 5;
  
  let startPage = Math.max(1, page - Math.floor(MAX_VISIBLE_DOTS / 2));
  let endPage = startPage + MAX_VISIBLE_DOTS - 1;

  // Adjust if we are near the end
  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(1, endPage - MAX_VISIBLE_DOTS + 1);
  }

  const visiblePages = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  );

  return (
    <div className="flex items-center justify-center gap-4 pt-4 pb-2 md:hidden">
      {/* Previous Button */}
      <button
        onClick={onPrev}
        disabled={page === 1}
        className="flex items-center justify-center w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-30 transition-colors"
      >
        <ChevronLeft size={18} />
      </button>

      {/* Dots Container */}
      <div className="flex items-center gap-1.5">
        {/* Left Ellipsis: Show if the first dot isn't Page 1 */}
        {startPage > 1 && (
          <span className="text-gray-400 text-[10px] font-bold">-</span>
        )}

        {visiblePages.map((p) => (
          <div
            key={p}
            className={`transition-all duration-300 rounded-full ${
              p === page
                ? "w-4 h-1.5 bg-blue-600" // Active "pill" shape
                : "w-1.5 h-1.5 bg-gray-300 dark:bg-gray-600" // Inactive dot
            }`}
          />
        ))}

        {/* Right Ellipsis: Show if the last dot isn't the TotalPages */}
        {endPage < totalPages && (
          <span className="text-gray-400 text-[10px] font-bold">-</span>
        )}
      </div>

      {/* Next Button */}
      <button
        onClick={onNext}
        disabled={page === totalPages}
        className="flex items-center justify-center w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-30 transition-colors"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

// --- STANDARD PAGINATION (Desktop & List View) ---
interface PaginationControlsProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  totalItems: number;
  pageSize: number;
}

export function PaginationControls({
  page,
  totalPages,
  onPrev,
  onNext,
  totalItems,
  pageSize,
}: PaginationControlsProps) {
  if (totalPages <= 1 && totalItems <= pageSize) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  // Range of page numbers to show (e.g., 1, 2, 3...)
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 gap-4">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Showing <span className="font-medium text-gray-900 dark:text-gray-100">{startItem}</span> to{" "}
        <span className="font-medium text-gray-900 dark:text-gray-100">{endItem}</span> of{" "}
        <span className="font-medium text-gray-900 dark:text-gray-100">{totalItems}</span> results
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={page === 1}
          className="flex items-center justify-center w-8 h-8 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((p) => (
            <button
              key={p}
              onClick={() => {
                if (p > page) for (let i = 0; i < p - page; i++) onNext();
                if (p < page) for (let i = 0; i < page - p; i++) onPrev();
              }}
              className={`w-8 h-8 rounded-md text-xs font-medium transition-colors ${
                p === page
                  ? "bg-blue-600 text-white border-blue-600"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          onClick={onNext}
          disabled={page === totalPages}
          className="flex items-center justify-center w-8 h-8 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

// --- PAGINATION HOOK ---
export function usePagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1);

  // Reset to page 1 if items change or pageSize changes
  useEffect(() => {
    setPage(1);
  }, [items.length, pageSize]);

  const totalPages = Math.ceil(items.length / pageSize);
  const paginatedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return {
    page,
    setPage,
    totalPages,
    paginatedItems,
  };
}
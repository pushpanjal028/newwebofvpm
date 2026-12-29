"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { getPaginationWindow } from "@/lib/utils/pagination";

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  handlePageChange: (page: number) => void;
  handlePageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  pageSizeLabel?: string;
  disabled?: boolean;
  className?: string;
}

export default function Pagination({
  page,
  pageSize,
  totalPages,
  totalItems,
  handlePageChange,
  handlePageSizeChange,
  pageSizeOptions = [8, 10, 25, 50],
  pageSizeLabel = "Rows:",
  disabled = false,
  className,
}: PaginationProps) {
  if (totalItems <= 0) {
    return null;
  }

  const safeTotalPages = Math.max(1, totalPages);
  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);
  const visiblePages = getPaginationWindow(page, safeTotalPages, 5);

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
        <span>
          Showing{" "}
          <strong className="font-bold text-slate-800">
            {startItem}–{endItem}
          </strong>{" "}
          of <strong className="font-bold text-slate-800">{totalItems}</strong>
        </span>

        {handlePageSizeChange && (
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400">{pageSizeLabel}</span>
            <select
              aria-label="Rows per page"
              disabled={disabled}
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50"
            >
              {pageSizeOptions.map((sizeOption) => (
                <option key={sizeOption} value={sizeOption}>
                  {sizeOption}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center justify-end gap-1.5"
      >
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => handlePageChange(page - 1)}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        {visiblePages.map((pageItem, index) =>
          pageItem === -1 ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1.5 text-xs font-bold text-slate-400 select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={pageItem}
              type="button"
              disabled={disabled}
              onClick={() => handlePageChange(pageItem)}
              aria-current={pageItem === page ? "page" : undefined}
              className={cn(
                "min-w-[30px] rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors disabled:pointer-events-none disabled:opacity-50",
                pageItem === page
                  ? "border-amber-500 bg-amber-500 text-slate-950 shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {pageItem}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={disabled || page >= safeTotalPages}
          onClick={() => handlePageChange(page + 1)}
          aria-label="Next page"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  );
}

import type { PaginatedResponse } from "@/types/pagination";

export interface IFacetPage<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Normalizes a raw MongoDB $facet aggregation page into PaginatedResponse<T>. */
export function normalizeFacetPage<T>(
  result: IFacetPage<T>,
): PaginatedResponse<T> {
  const { items, total, page, pageSize } = result;
  const safePageSize = pageSize > 0 ? pageSize : 1;
  const totalPages = Math.ceil(total / safePageSize);

  return {
    data: items,
    pagination: {
      currentPage: page,
      pageSize: safePageSize,
      totalCount: total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      previousPage: page > 1 ? page - 1 : null,
    },
  };
}

/**
 * Generates only the visible window of page numbers (with ellipses markers `-1`),
 * avoiding O(totalPages) array allocation on large datasets.
 */
export function getPaginationWindow(
  currentPage: number,
  totalPages: number,
  maxVisible = 5,
): number[] {
  if (totalPages <= 0) return [];
  if (totalPages <= maxVisible + 2) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const half = Math.floor(maxVisible / 2);
  let start = Math.max(2, currentPage - half);
  let end = Math.min(totalPages - 1, currentPage + half);

  if (currentPage - 1 <= half) {
    start = 2;
    end = Math.min(totalPages - 1, maxVisible);
  } else if (totalPages - currentPage <= half) {
    end = totalPages - 1;
    start = Math.max(2, totalPages - maxVisible + 1);
  }

  const windowPages: number[] = [1];
  if (start > 2) {
    windowPages.push(-1);
  }
  for (let p = start; p <= end; p += 1) {
    windowPages.push(p);
  }
  if (end < totalPages - 1) {
    windowPages.push(-1);
  }
  if (totalPages > 1) {
    windowPages.push(totalPages);
  }

  return windowPages;
}

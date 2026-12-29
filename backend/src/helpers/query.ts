import type { PipelineStage } from "mongoose";

export interface ParsedPagination {
  page: number;
  pageSize: number;
  skips: number;
}

export interface FacetPageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 25,
  MAX_PAGE_SIZE: 100,
} as const;

/** Parse and clamp positive integer pagination parameters. */
export function parsePaginationParams(
  rawPage: unknown,
  rawPageSize: unknown,
  defaultPageSize: number = PAGINATION_CONFIG.DEFAULT_PAGE_SIZE,
  maxPageSize: number = PAGINATION_CONFIG.MAX_PAGE_SIZE,
): ParsedPagination {
  const parsedPage = Number.parseInt(String(rawPage ?? ""), 10);
  const parsedSize = Number.parseInt(String(rawPageSize ?? ""), 10);

  const page =
    Number.isFinite(parsedPage) && parsedPage > 0
      ? parsedPage
      : PAGINATION_CONFIG.DEFAULT_PAGE;
  const normalizedDefault =
    Number.isFinite(defaultPageSize) && defaultPageSize > 0
      ? defaultPageSize
      : PAGINATION_CONFIG.DEFAULT_PAGE_SIZE;
  const rawValidSize =
    Number.isFinite(parsedSize) && parsedSize > 0
      ? parsedSize
      : normalizedDefault;
  const pageSize = Math.min(rawValidSize, maxPageSize);
  const skips = (page - 1) * pageSize;

  return { page, pageSize, skips };
}

/** Build reusable MongoDB $facet stages returning { items, total, page, pageSize }. */
export function createFacetPipeline(
  page: number,
  skips: number,
  pageSize: number,
): PipelineStage[] {
  return [
    {
      $facet: {
        items: [{ $skip: skips }, { $limit: pageSize }],
        totalCount: [{ $count: "count" }],
      },
    },
    {
      $addFields: {
        total: {
          $ifNull: [{ $arrayElemAt: ["$totalCount.count", 0] }, 0],
        },
        page,
        pageSize,
      },
    },
    {
      $project: {
        items: 1,
        total: 1,
        page: 1,
        pageSize: 1,
      },
    },
  ];
}

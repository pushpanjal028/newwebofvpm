export const ADMIN_TABS = [
  "analytics",
  "members",
  "logs",
  "gallery",
  "cashbacks",
  "admins",
] as const;

export type TAdminTab = (typeof ADMIN_TABS)[number];

export const ADMIN_PAGE_SIZE_OPTIONS = [8, 10, 25, 50] as const;

export interface AdminPagingState {
  tab: TAdminTab;
  page: number;
  pageSize: number;
  search: string;
  paymentStatus: string;
  approvalStatus: string;
  logPage: number;
  logPageSize: number;
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function parseAdminPaging(searchParams: URLSearchParams): AdminPagingState {
  const rawTab = searchParams.get("tab");
  const tab: TAdminTab = ADMIN_TABS.includes(rawTab as TAdminTab)
    ? (rawTab as TAdminTab)
    : "analytics";

  return {
    tab,
    page: parsePositiveInt(searchParams.get("page"), 1),
    pageSize: parsePositiveInt(searchParams.get("pageSize"), 8),
    search: searchParams.get("search") ?? "",
    paymentStatus: searchParams.get("paymentStatus") ?? "",
    approvalStatus: searchParams.get("approvalStatus") ?? "",
    logPage: parsePositiveInt(searchParams.get("logPage"), 1),
    logPageSize: parsePositiveInt(searchParams.get("logPageSize"), 10),
  };
}

export function buildAdminQueryString(state: AdminPagingState): string {
  const params = new URLSearchParams();
  if (state.tab !== "analytics") params.set("tab", state.tab);
  if (state.page > 1) params.set("page", String(state.page));
  if (state.pageSize !== 8) params.set("pageSize", String(state.pageSize));
  if (state.search.trim()) params.set("search", state.search.trim());
  if (state.paymentStatus) params.set("paymentStatus", state.paymentStatus);
  if (state.approvalStatus) params.set("approvalStatus", state.approvalStatus);
  if (state.logPage > 1) params.set("logPage", String(state.logPage));
  if (state.logPageSize !== 10) params.set("logPageSize", String(state.logPageSize));
  return params.toString();
}

export const MEMBERS_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
export const DEFAULT_MEMBERS_PAGE_SIZE = 10;

export const API_MEMBERS_URL = "/members";
export const API_MEMBER_VERIFY_URL = (membershipId: string) =>
  `${API_MEMBERS_URL}/verify/${encodeURIComponent(membershipId)}`;
export const API_MEMBER_STATUS_URL = (emailOrPhone: string) =>
  `${API_MEMBERS_URL}/status/${encodeURIComponent(emailOrPhone)}`;
export const API_COORDINATOR_DASHBOARD_URL = `${API_MEMBERS_URL}/coordinator`;

export const PUBLIC_MEMBERS_QUERY_KEY = ["members", "public"] as const;
export const MEMBER_VERIFY_QUERY_KEY = (membershipId: string) =>
  ["members", "verify", membershipId] as const;
export const MEMBER_STATUS_QUERY_KEY = (emailOrPhone: string) =>
  ["members", "status", emailOrPhone] as const;
export const COORDINATOR_DASHBOARD_QUERY_KEY = [
  "members",
  "coordinator",
] as const;

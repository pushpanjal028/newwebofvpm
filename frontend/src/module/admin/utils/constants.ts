export const API_ADMIN_URL = "/admin";
export const API_ADMIN_STATS_URL = `${API_ADMIN_URL}/stats`;
export const API_ADMIN_MEMBERS_URL = `${API_ADMIN_URL}/members`;
export const API_ADMIN_AUDIT_LOGS_URL = `${API_ADMIN_URL}/audit-logs`;
export const API_ADMIN_ANALYTICS_URL = `${API_ADMIN_URL}/analytics`;
export const API_ADMIN_CASHBACKS_URL = `${API_ADMIN_URL}/cashbacks`;
export const API_ADMIN_BULK_PRINT_URL = `${API_ADMIN_URL}/bulk-print`;
export const API_ADMIN_ADMINS_URL = `${API_ADMIN_URL}/admins`;

export const ADMIN_STATS_QUERY_KEY = ["admin", "stats"] as const;
export const ADMIN_MEMBERS_QUERY_KEY = ["admin", "members"] as const;
export const ADMIN_LOGS_QUERY_KEY = ["admin", "audit-logs"] as const;
export const ADMIN_ANALYTICS_QUERY_KEY = ["admin", "analytics"] as const;
export const ADMIN_CASHBACKS_QUERY_KEY = ["admin", "cashbacks"] as const;
export const ADMIN_ADMINS_QUERY_KEY = ["admin", "admins"] as const;

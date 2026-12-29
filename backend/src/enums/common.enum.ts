export const SERVER_ENV = {
  PRODUCTION: "production",
  DEVELOPMENT: "development",
  STAGING: "staging",
  TEST: "test",
} as const;

export type ServerEnv = (typeof SERVER_ENV)[keyof typeof SERVER_ENV];

export const AUTH_PROVIDER = {
  LOCAL: "local",
  GOOGLE: "google",
  BOTH: "both",
} as const;

export type AuthProvider = (typeof AUTH_PROVIDER)[keyof typeof AUTH_PROVIDER];

export const PAYMENT_STATUS = {
  PENDING: "pending",
  VERIFICATION_PENDING: "verification_pending",
  PAID: "paid",
  REJECTED: "rejected",
} as const;

export type PaymentStatus =
  (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const APPROVAL_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export type ApprovalStatus =
  (typeof APPROVAL_STATUS)[keyof typeof APPROVAL_STATUS];

export const ADMIN_ROLE = {
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
  VERIFICATION_ADMIN: "verification_admin",
  CONTENT_ADMIN: "content_admin",
  SUPPORT_ADMIN: "support_admin",
  READ_ONLY_ADMIN: "read_only_admin",
} as const;

export type AdminRole = (typeof ADMIN_ROLE)[keyof typeof ADMIN_ROLE];

export const ACCOUNT_STATUS = {
  ACTIVE: "active",
  DEACTIVATED: "deactivated",
  BLOCKED: "blocked",
} as const;

export type AccountStatus =
  (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS];

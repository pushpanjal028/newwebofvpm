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

export const USER_TYPE = {
  ADMIN: "admin",
  MEMBER: "member",
} as const;

export type UserType = (typeof USER_TYPE)[keyof typeof USER_TYPE];

export const ACCOUNT_STATUS = {
  ACTIVE: "active",
  DEACTIVATED: "deactivated",
  BLOCKED: "blocked",
} as const;

export type AccountStatus =
  (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS];

export const MEMBER_CARD_STATUS = {
  ACTIVE: "active",
  REVOKED: "revoked",
  EXPIRED: "expired",
} as const;

export type MemberCardStatus =
  (typeof MEMBER_CARD_STATUS)[keyof typeof MEMBER_CARD_STATUS];

export const MEMBER_CARD_EMAIL_STATUS = {
  PENDING: "pending",
  SENT: "sent",
  FAILED: "failed",
} as const;

export type MemberCardEmailStatus =
  (typeof MEMBER_CARD_EMAIL_STATUS)[keyof typeof MEMBER_CARD_EMAIL_STATUS];

export const REFERRAL_STATUS = {
  PENDING: "pending",
  ELIGIBLE: "eligible",
  REJECTED: "rejected",
} as const;

export type ReferralStatus =
  (typeof REFERRAL_STATUS)[keyof typeof REFERRAL_STATUS];

export const REFERRAL_SOURCE = {
  CURRENT_SYSTEM: "current_system",
  HISTORICAL_DATABASE: "historical_database",
  HISTORICAL_REGISTRATION: "historical_registration",
  HISTORICAL_REFERRAL_CODE: "historical_referral_code",
  ADMIN_VERIFIED: "admin_verified",
  MANUAL_CORRECTION: "manual_correction",
} as const;

export type ReferralSource =
  (typeof REFERRAL_SOURCE)[keyof typeof REFERRAL_SOURCE];

export const PAYMENT_DETAILS_VERIFICATION_STATUS = {
  NOT_ADDED: "not_added",
  ADDED: "added",
  VERIFIED: "verified",
  NEEDS_UPDATE: "needs_update",
} as const;

export type PaymentDetailsVerificationStatus =
  (typeof PAYMENT_DETAILS_VERIFICATION_STATUS)[keyof typeof PAYMENT_DETAILS_VERIFICATION_STATUS];

export const CASHBACK_STATUS = {
  PENDING: "pending",
  ELIGIBLE: "eligible",
  PROCESSING: "processing",
  PAID: "paid",
  REJECTED: "rejected",
} as const;

export type CashbackStatus =
  (typeof CASHBACK_STATUS)[keyof typeof CASHBACK_STATUS];

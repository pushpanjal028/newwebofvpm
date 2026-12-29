import {
  CASHBACK_STATUS,
  type CashbackStatus,
} from "@/modules/admin/utils/admin.enum";

export const ADMIN_RESPONSE_MESSAGES = {
  STATS_FETCHED: "Admin stats fetched successfully.",
  ANALYTICS_FETCHED: "Admin analytics fetched successfully.",
  MEMBERS_FETCHED: "Members fetched successfully.",
  AUDIT_LOGS_FETCHED: "Audit logs fetched successfully.",
  MEMBER_UPDATED: "Member details updated successfully",
  MEMBER_DELETED: "Member application deleted successfully",
  CASHBACKS_FETCHED: "Cashbacks fetched successfully.",
  PASSWORD_RESET_SUCCESS: "Password reset successfully and email sent.",
  EMAIL_VERIFICATION_RESET: "Member email verification status reset.",
  ADMINS_FETCHED: "Admins fetched successfully.",
  ADMIN_CREATED: "Admin created successfully",
  ADMIN_ROLE_UPDATED: "Admin role updated successfully",
  ADMIN_DELETED: "Admin deleted successfully",

  // Dynamic formatters
  PAYMENT_VERIFIED: (status: string) => `Payment verified as: ${status}`,
  MEMBERSHIP_VERIFIED: (status: string) =>
    `Membership status verified as: ${status}`,
  CASHBACK_STATUS_UPDATED: (status: string) =>
    `Cashback status updated to ${status}`,
  ACCOUNT_STATUS_UPDATED: (status: string) =>
    `Account status updated to ${status}`,
  INVALID_CASHBACK_TRANSITION: (from: string, to: string) =>
    `Invalid status transition from ${from} to ${to}`,

  // Error messages
  UNAUTHORIZED_ADMIN: "Access denied: Administrator permissions required",
  USER_NOT_FOUND: "User not found",
  INVALID_USER_ID: "Invalid user ID.",
  INVALID_CASHBACK_ID: "Invalid cashback ID.",
  INVALID_ADMIN_ID: "Invalid admin ID.",
  ADMIN_NOT_FOUND: "Admin not found",
  CASHBACK_NOT_FOUND: "Cashback record not found",
  ADMIN_ALREADY_EXISTS: "User with this email already exists",
  INVALID_PAYMENT_STATUS:
    "Invalid payment status. Must be 'paid' or 'rejected'.",
  PAYMENT_PROOF_REQUIRED:
    "Payment reference ID and payment screenshot are required before approving payment.",
  PAYMENT_REJECTION_REASON_REQUIRED:
    "Rejection reason is required when rejecting a payment.",
  INVALID_APPROVAL_STATUS:
    "Invalid approval status. Must be 'approved' or 'rejected'.",
  PAYMENT_NOT_PAID:
    "Payment must be verified as paid before approving membership.",
  MEMBER_DOCUMENTS_REQUIRED:
    "Profile photo and ID/document proof are required before approving membership.",
  MEMBERSHIP_REJECTION_REASON_REQUIRED:
    "Rejection reason is required when rejecting membership.",
  CASHBACK_REJECTION_REASON_REQUIRED:
    "Rejection reason is required when rejecting cashback",
  CASHBACK_PAYMENT_DETAILS_REQUIRED:
    "Payment method and transaction ID are required when marking as paid",
  INVALID_ACCOUNT_STATUS: "Invalid account status",
  INVALID_USER_IDS: "Invalid user IDs provided.",
} as const;

export const VALID_CASHBACK_TRANSITIONS: Record<
  CashbackStatus,
  readonly CashbackStatus[]
> = {
  [CASHBACK_STATUS.PENDING]: [],
  [CASHBACK_STATUS.ELIGIBLE]: [
    CASHBACK_STATUS.PROCESSING,
    CASHBACK_STATUS.REJECTED,
    CASHBACK_STATUS.PAID,
  ],
  [CASHBACK_STATUS.PROCESSING]: [
    CASHBACK_STATUS.PAID,
    CASHBACK_STATUS.REJECTED,
  ],
  [CASHBACK_STATUS.PAID]: [],
  [CASHBACK_STATUS.REJECTED]: [],
};

export const ADMIN_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MEMBERSHIP_ID_PREFIX: "vpmh-",
  MEMBERSHIP_ID_START_SEQUENCE: 1001,
  MEMBERSHIP_VALIDITY_YEARS: 1,
  DEFAULT_REQUIRED_REFERRALS: 10,
  DEFAULT_GROSS_CASHBACK: 200,
  DEFAULT_PROCESSING_FEE: 0,
  TEMP_PASSWORD_BYTES: 6,
  BCRYPT_SALT_ROUNDS: 10,
  ANALYTICS_MONTHS_WINDOW: 5,
  ANALYTICS_MONTH_NAMES: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  DEFAULT_API_URL: "http://localhost:5000",
} as const;

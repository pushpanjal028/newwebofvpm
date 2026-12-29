export {
  ACCOUNT_STATUS,
  ADMIN_ROLE,
  APPROVAL_STATUS,
  CASHBACK_STATUS,
  MEMBER_CARD_EMAIL_STATUS,
  PAYMENT_STATUS,
  REFERRAL_STATUS,
  type AccountStatus,
  type AdminRole,
  type ApprovalStatus,
  type CashbackStatus,
  type MemberCardEmailStatus,
  type PaymentStatus,
  type ReferralStatus,
} from "@/enums/common.enum";

export const ADMIN_REFERRAL_EMAIL_TYPE = {
  CASHBACK_EARNED: "CASHBACK_EARNED",
  REFERRAL_COUNTED: "REFERRAL_COUNTED",
} as const;

export type AdminReferralEmailType =
  (typeof ADMIN_REFERRAL_EMAIL_TYPE)[keyof typeof ADMIN_REFERRAL_EMAIL_TYPE];

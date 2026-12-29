export const MEMBER_RESPONSE_MESSAGES = {
  PUBLIC_MEMBERS_FETCHED: "Public members fetched successfully.",
  MEMBERSHIP_VERIFIED: "Membership verified successfully.",
  MEMBER_STATUS_FETCHED: "Member registration status fetched successfully.",
  COORDINATOR_DASHBOARD_FETCHED: "Coordinator dashboard fetched successfully.",

  // Error messages
  VERIFICATION_FAILED:
    "Verification lookup failed: Member not found or unapproved.",
  REGISTRATION_PROFILE_NOT_FOUND: "Registration profile not found.",
  COORDINATOR_NOT_FOUND: "Coordinator not found.",
  UNAUTHORIZED_USER: "Unauthorized access",
} as const;

export const MEMBER_CONFIG = {
  COORDINATOR_CODE_PREFIX: "VPMH-",
  COORDINATOR_CODE_BYTES: 3,
  COORDINATOR_CODE_MAX_ATTEMPTS: 5,
  DEFAULT_REQUIRED_REFERRALS: 10,
  DEFAULT_GROSS_CASHBACK: 200,
  DEFAULT_PROCESSING_FEE: 0,
  DEFAULT_FROM_EMAIL: "info.vpm2006@gmail.com",
  CARD_PDF_DIMENSIONS: {
    width: "550px",
    height: "1050px",
  },
} as const;

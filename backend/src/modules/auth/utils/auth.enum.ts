export const AUTH_TOKEN_TYPE = {
  ACCESS: "access",
  GOOGLE_REGISTRATION: "google_registration",
} as const;

export type AuthTokenType =
  (typeof AUTH_TOKEN_TYPE)[keyof typeof AUTH_TOKEN_TYPE];

export const AUTH_OTP_PURPOSE = {
  REGISTRATION: "registration",
  PASSWORD_RESET: "password_reset",
} as const;

export type AuthOtpPurpose =
  (typeof AUTH_OTP_PURPOSE)[keyof typeof AUTH_OTP_PURPOSE];

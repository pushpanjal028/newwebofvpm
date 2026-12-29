export const AUTH_RESPONSE_MESSAGES = {
  OTP_SENT: "Verification OTP code sent to your email successfully.",
  USER_REGISTERED: "User registered successfully.",
  PHASE3_REGISTERED:
    "Account created successfully. We've sent a verification link to your email.",
  EMAIL_VERIFIED: "Email verified successfully.",
  VERIFICATION_RESENT: "Verification link resent successfully.",
  LOGIN_SUCCESS: "Login successful",
  GOOGLE_LOGIN_SUCCESS: "Google Login successful",
  GOOGLE_NEW_USER: "Google authentication verified for new registration.",
  REFRESH_SUCCESS: "Session refreshed successfully",
  LOGOUT_SUCCESS: "Logged out successfully",
  SESSION_REFRESH_FAILED:
    "Session expired or invalid. Please sign in again.",
  CONTACT_SENT: "Message sent successfully!",
  PROFILE_FETCHED: "Profile fetched successfully.",
  PROFILE_UPDATED: "Profile updated successfully",
  PASSWORD_UPDATED: "Password updated successfully",
  PROFILE_DELETED: "User account and profile deleted successfully",
  FORGOT_PASSWORD_OTP_SENT:
    "Password reset verification code sent to your email.",
  PASSWORD_RESET_SUCCESS:
    "Password reset successfully. You can now log in with your new password.",

  // Error messages
  EMAIL_ALREADY_REGISTERED: "A member is already registered with this email.",
  USER_ALREADY_EXISTS: "User already exists with this email.",
  INVALID_OTP: "Invalid or expired email verification code (OTP).",
  INVALID_PASSWORD_RESET_OTP:
    "Invalid or expired password reset verification code (OTP).",
  INVALID_CREDENTIALS: "Invalid credentials",
  USER_NOT_FOUND: "User not found",
  USER_NOT_FOUND_FOR_RESET:
    "No registered member account found with this email address.",
  USER_ACCOUNT_NOT_FOUND: "User account not found.",
  PROFILE_NOT_FOUND: "User profile not found or already deleted",
  INCORRECT_OLD_PASSWORD: "Incorrect old password",
  INVALID_VERIFICATION_TOKEN: "Verification link is invalid or has expired.",
  TOKEN_REQUIRED: "Invalid token.",
  EMAIL_ALREADY_VERIFIED: "Email is already verified.",
  GOOGLE_TOKEN_REQUIRED: "Google token is required",
  GOOGLE_AUTH_FAILED: "Google authentication failed. Please try again.",
  GOOGLE_SESSION_EXPIRED:
    "Registration session expired or invalid. Please authenticate with Google again.",
  PASSWORD_REQUIRED: "Password is required.",
  REGISTRATION_ATTEMPT_EXPIRED: "Registration attempt expired or invalid.",
  INVALID_UPLOADED_DOCUMENTS:
    "Uploaded documents are invalid or do not belong to this registration session.",
  INVALID_COORDINATOR_CODE: "Invalid Coordinator Code.",
  DUPLICATE_PAYMENT_REFERENCE:
    "This Transaction ID has already been submitted by another user.",
  UNAUTHORIZED_USER: "Unauthorized access",
  ADMIN_EMAIL_NOT_CONFIGURED: "Admin email is not configured.",
  TOO_MANY_REGISTRATIONS:
    "Too many registrations from this IP, please try again after 15 minutes.",
  TOO_MANY_VERIFICATIONS:
    "Too many verification requests from this IP. Please try again after 5 minutes.",
  TOO_MANY_LOGINS:
    "Too many login attempts, please try again after 15 minutes.",
  TOO_MANY_CONTACTS:
    "Too many contact messages sent, please try again after 15 minutes.",
} as const;

export const AUTH_CONFIG = {
  JWT_EXPIRES_IN: "15m",
  REFRESH_TOKEN_EXPIRES_DAYS: 7,
  REFRESH_TOKEN_BYTES: 40,
  GOOGLE_REGISTRATION_EXPIRES_IN: "15m",
  EMAIL_VERIFICATION_TTL_MS: 24 * 60 * 60 * 1000,
  BCRYPT_SALT_ROUNDS: 10,
  COORDINATOR_CODE_PREFIX: "VPMH-",
  COORDINATOR_CODE_BYTES: 3,
  VERIFICATION_TOKEN_BYTES: 32,
  OTP_MIN: 100000,
  OTP_RANGE: 900000,
  RATE_LIMITS: {
    REGISTER: { windowMs: 15 * 60 * 1000, max: 10 },
    OTP: { windowMs: 5 * 60 * 1000, max: 3 },
    LOGIN: { windowMs: 15 * 60 * 1000, max: 20 },
    CONTACT: { windowMs: 15 * 60 * 1000, max: 5 },
  },
} as const;

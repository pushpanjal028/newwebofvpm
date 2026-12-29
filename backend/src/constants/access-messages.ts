export const ACCESS_MESSAGES = {
  SIGN_IN_REQUIRED: "No token provided, authorization denied",
  INVALID_TOKEN: "Token validation failed, authorization denied",
  ACCOUNT_DISABLED: "Account is deactivated or blocked",
  ADMIN_REQUIRED: "Access denied: Administrator permissions required",
  ROLE_NOT_ALLOWED: "Access denied: Insufficient role permissions",
} as const;

export const AUTH_PROVIDER_MESSAGES = {
  WEBHOOK_SIGNATURE_INVALID: "Invalid WorkOS webhook signature.",
  WORKOS_NOT_CONFIGURED:
    "WorkOS credentials are not configured (WORKOS_API_KEY and WORKOS_CLIENT_ID are required).",
  UNSUPPORTED_AUTH_OPERATION:
    "This operation is not supported by the active auth provider.",
  AUTH_FAILED: "Authentication provider request failed.",
} as const;

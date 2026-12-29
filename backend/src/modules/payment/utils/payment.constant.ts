export const PAYMENT_RESPONSE_MESSAGES = {
  RECEIPT_SUBMITTED:
    "Payment receipt submitted successfully. Verification pending.",

  // Error messages
  ATTEMPT_EXPIRED_OR_INVALID: "Payment attempt expired or invalid.",
  INVALID_SCREENSHOT_SESSION:
    "Uploaded payment screenshot is invalid or does not belong to this session.",
  USER_NOT_FOUND: "No registered member found with this Email or Phone.",
  DUPLICATE_TRANSACTION_ID:
    "This Transaction ID has already been submitted by another user.",
} as const;

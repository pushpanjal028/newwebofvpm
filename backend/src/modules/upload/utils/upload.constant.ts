export const UPLOAD_RESPONSE_MESSAGES = {
  REGISTRATION_INITIALIZED: "Registration upload session initialized.",
  PAYMENT_INITIALIZED: "Payment upload session initialized.",
  PRESIGNED_URL_GENERATED: "Presigned upload URL generated successfully.",
  CLEANUP_SUCCESS: "Cleanup successful.",
  DOCUMENT_URL_GENERATED: "Document URL generated successfully.",

  // Error messages
  INVALID_REGISTRATION_ATTEMPT: "Invalid or expired registration attempt.",
  INVALID_PAYMENT_ATTEMPT: "Invalid or expired payment attempt.",
  ATTEMPT_NOT_FOUND: "Attempt not found or already cleaned up.",
  DOCUMENT_KEY_REQUIRED: "Document key is required.",
  INVALID_DOCUMENT_NAMESPACE: "Invalid document namespace.",
  DOCUMENT_ACCESS_FORBIDDEN:
    "Forbidden: You do not have access to this document.",
  DOCUMENT_OWNER_NOT_FOUND:
    "Forbidden: Document does not belong to any valid user.",
  UNAUTHORIZED: "Unauthorized",
  FORBIDDEN: "Forbidden",
  OBJECT_KEY_REQUIRED: "S3 object key is required.",
  FILE_NOT_FOUND: "Image not found or access expired.",
} as const;

export const UPLOAD_CONFIG = {
  DOCUMENT_URL_EXPIRES_IN_SECONDS: 300,
  RANDOM_SUFFIX_MAX: 1e9,
} as const;

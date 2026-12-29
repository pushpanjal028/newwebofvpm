export const UPLOAD_NAMESPACE = {
  TEMP: "temp/",
  UPLOADS: "uploads/",
  TEMP_REGISTRATION: "temp/registration/",
  TEMP_PAYMENT: "temp/payment/",
} as const;

export type UploadNamespace =
  (typeof UPLOAD_NAMESPACE)[keyof typeof UPLOAD_NAMESPACE];

export const UPLOAD_VIEW_TARGET_TYPE = {
  LOCAL: "local",
  REDIRECT: "redirect",
} as const;

export type UploadViewTargetType =
  (typeof UPLOAD_VIEW_TARGET_TYPE)[keyof typeof UPLOAD_VIEW_TARGET_TYPE];

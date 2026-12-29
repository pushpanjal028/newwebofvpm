export const AUTH_STORAGE_KEYS = {
  TOKEN: "vpm_token",
  USER: "vpm_user",
  GOOGLE_REGISTRATION: "vpmh_google_registration",
  REGISTRATION_DRAFT: "vpmh_registration_draft",
  PAYMENT_DRAFT: "vpmh_payment_draft",
} as const;

export const AUTH_EVENTS = {
  STORAGE: "storage",
} as const;

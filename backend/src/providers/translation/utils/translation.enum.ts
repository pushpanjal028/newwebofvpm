export const TRANSLATION_PROVIDER_TYPE = {
  GOOGLE: "google",
} as const;

export type TranslationProviderType =
  (typeof TRANSLATION_PROVIDER_TYPE)[keyof typeof TRANSLATION_PROVIDER_TYPE];

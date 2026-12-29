export const PDF_PROVIDER_TYPE = {
  PUPPETEER: "puppeteer",
} as const;

export type PdfProviderType =
  (typeof PDF_PROVIDER_TYPE)[keyof typeof PDF_PROVIDER_TYPE];

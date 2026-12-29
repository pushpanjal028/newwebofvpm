export const EMAIL_PROVIDER = {
  NODEMAILER: "nodemailer",
  AWS: "aws",
} as const;

export type EmailProviderType =
  (typeof EMAIL_PROVIDER)[keyof typeof EMAIL_PROVIDER];

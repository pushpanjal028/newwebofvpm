import type {
  CleanupDTO,
  DocumentUrlDTO,
  InitPaymentDTO,
  InitRegistrationDTO,
  PresignedUrlDTO,
} from "@/modules/upload/utils/upload.types";

export const toInitRegistrationDTO = (
  attemptId: string,
): InitRegistrationDTO => ({
  attemptId,
});

export const toInitPaymentDTO = (paymentAttemptId: string): InitPaymentDTO => ({
  paymentAttemptId,
});

export const toPresignedUrlDTO = (
  result: PresignedUrlDTO,
): PresignedUrlDTO => ({
  uploadUrl: result.uploadUrl,
  key: result.key,
  publicUrl: result.publicUrl,
});

export const toCleanupDTO = (deletedCount: number): CleanupDTO => ({
  deletedCount,
});

export const toDocumentUrlDTO = (signedUrl: string): DocumentUrlDTO => ({
  signedUrl,
});

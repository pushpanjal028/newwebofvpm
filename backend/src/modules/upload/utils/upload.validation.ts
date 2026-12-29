import { z } from "zod";
import { validateBody, validateQuery } from "@/middleware/validate";

export const presignedUrlSchema = z.object({
  filename: z.string().trim().min(1, "Filename and fileType are required."),
  fileType: z.string().trim().min(1, "Filename and fileType are required."),
  attemptId: z.string().trim().optional(),
  paymentAttemptId: z.string().trim().optional(),
});

export const cleanupRegistrationSchema = z.object({
  attemptId: z.string().trim().min(1, "attemptId is required."),
});

export const cleanupPaymentSchema = z.object({
  paymentAttemptId: z.string().trim().min(1, "paymentAttemptId is required."),
});

export const documentUrlQuerySchema = z.object({
  key: z.string().trim().min(1, "Document key is required."),
});

export const uploadValidators = {
  presignedUrl: validateBody(presignedUrlSchema),
  cleanupRegistration: validateBody(cleanupRegistrationSchema),
  cleanupPayment: validateBody(cleanupPaymentSchema),
  documentUrlQuery: validateQuery(documentUrlQuerySchema),
};

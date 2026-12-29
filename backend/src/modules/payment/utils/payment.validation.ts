import { z } from "zod";
import { validateBody } from "@/middleware/validate";

export const submitPaymentReceiptSchema = z.object({
  emailOrPhone: z
    .string()
    .trim()
    .min(1, "Email or Phone and Transaction/Reference ID are required."),
  transactionId: z
    .string()
    .trim()
    .min(1, "Email or Phone and Transaction/Reference ID are required."),
  paymentScreenshot: z
    .string()
    .trim()
    .min(1, "Payment screenshot is required."),
  paymentAttemptId: z
    .string()
    .trim()
    .min(1, "Payment attempt ID is required for security verification."),
});

export const paymentValidators = {
  submitReceipt: validateBody(submitPaymentReceiptSchema),
};

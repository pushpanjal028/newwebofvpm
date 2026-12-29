import { z } from "zod";
import { validateBody } from "@/middleware/validate";

export const updatePaymentDetailsSchema = z.object({
  accountHolderName: z.string().trim().optional(),
  bankName: z.string().trim().optional(),
  accountNumber: z.string().trim().optional(),
  IFSC: z.string().trim().optional(),
  UPI: z.string().trim().optional(),
  qrCodeReference: z.string().trim().optional(),
});

export const paymentDetailsValidators = {
  updatePaymentDetails: validateBody(updatePaymentDetailsSchema),
};

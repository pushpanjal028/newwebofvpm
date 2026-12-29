import type { ApiResponse } from "@/types/api-response";

export interface ISubmitPaymentRequest {
  emailOrPhone: string;
  transactionId: string;
  paymentScreenshot: string;
  paymentAttemptId: string;
}

export type TSubmitPaymentResponse = ApiResponse<unknown>;

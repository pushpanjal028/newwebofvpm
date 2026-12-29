import type { ApiResponse } from "@/types/api-response";

export interface IPaymentDetailsDTO {
  accountHolderName?: string;
  bankName?: string;
  accountNumber?: string;
  IFSC?: string;
  UPI?: string;
  qrCodeReference?: string;
  verificationStatus?: string;
}

export interface IUpdatePaymentDetailsRequest {
  accountHolderName: string;
  bankName?: string;
  accountNumber?: string;
  IFSC?: string;
  UPI?: string;
  qrCodeReference?: string;
}

export type TPaymentDetailsResponse = ApiResponse<IPaymentDetailsDTO | null>;
export type TUpdatePaymentDetailsResponse = ApiResponse<IPaymentDetailsDTO>;

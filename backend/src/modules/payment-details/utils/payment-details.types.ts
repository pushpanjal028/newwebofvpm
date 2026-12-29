import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { PaymentDetailsVerificationStatus } from "@/enums/common.enum";

export interface UpdatePaymentDetailsBody {
  accountHolderName?: string;
  bankName?: string;
  accountNumber?: string;
  IFSC?: string;
  UPI?: string;
  qrCodeReference?: string;
}

export interface PaymentDetailsDTO {
  id: string;
  _id: string;
  userId: string;
  accountHolderName?: string;
  bankName?: string;
  accountNumber?: string;
  IFSC?: string;
  UPI?: string;
  qrCodeReference?: string;
  verificationStatus: PaymentDetailsVerificationStatus;
  verifiedBy?: string;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

type TypedHandler<TBody = unknown> = RequestHandler<
  ParamsDictionary,
  unknown,
  TBody
>;

export interface TPaymentDetailsController {
  getPaymentDetails: RequestHandler;
  updatePaymentDetails: TypedHandler<UpdatePaymentDetailsBody>;
}

import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { PaymentStatus } from "@/enums/common.enum";

export interface SubmitPaymentReceiptBody {
  emailOrPhone: string;
  transactionId: string;
  paymentScreenshot: string;
  paymentAttemptId: string;
}

export interface PaymentReceiptDTO {
  userId: string;
  paymentReferenceId: string;
  paymentScreenshot: string;
  paymentStatus: PaymentStatus;
}

type TypedHandler<TBody = unknown> = RequestHandler<
  ParamsDictionary,
  unknown,
  TBody
>;

export interface TPaymentController {
  submitPaymentReceipt: TypedHandler<SubmitPaymentReceiptBody>;
}

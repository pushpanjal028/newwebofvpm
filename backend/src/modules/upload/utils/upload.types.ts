import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";

export interface PresignedUrlBody {
  filename: string;
  fileType: string;
  attemptId?: string;
  paymentAttemptId?: string;
}

export interface CleanupRegistrationBody {
  attemptId: string;
}

export interface CleanupPaymentBody {
  paymentAttemptId: string;
}

export interface InitRegistrationDTO {
  attemptId: string;
}

export interface InitPaymentDTO {
  paymentAttemptId: string;
}

export interface PresignedUrlDTO {
  uploadUrl: string;
  key: string;
  publicUrl: string;
}

export interface CleanupDTO {
  deletedCount: number;
}

export interface DocumentUrlDTO {
  signedUrl: string;
}

export type ViewFileResult =
  | {
      type: "local";
      filePath: string;
    }
  | {
      type: "redirect";
      url: string;
    };

type TypedHandler<TBody = unknown> = RequestHandler<
  ParamsDictionary,
  unknown,
  TBody
>;

export interface TUploadController {
  initRegistration: RequestHandler;
  initPayment: RequestHandler;
  generatePresignedUrl: TypedHandler<PresignedUrlBody>;
  cleanupRegistration: TypedHandler<CleanupRegistrationBody>;
  cleanupPayment: TypedHandler<CleanupPaymentBody>;
  getDocumentUrl: RequestHandler;
  viewFile: RequestHandler;
}

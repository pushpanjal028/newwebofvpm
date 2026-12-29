import type { Request } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import type { IUserDocument } from "@/db/models/user";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { uploadHelper } from "@/modules/upload/helpers/upload.helper";
import { UPLOAD_RESPONSE_MESSAGES } from "@/modules/upload/utils/upload.constant";
import {
  toCleanupDTO,
  toDocumentUrlDTO,
  toInitPaymentDTO,
  toInitRegistrationDTO,
  toPresignedUrlDTO,
} from "@/modules/upload/utils/upload.dto";
import { UPLOAD_VIEW_TARGET_TYPE } from "@/modules/upload/utils/upload.enum";
import type { TUploadController } from "@/modules/upload/utils/upload.types";

function getAuthenticatedUser(req: Request): IUserDocument {
  if (!req.user) {
    throw new AppError(
      UPLOAD_RESPONSE_MESSAGES.UNAUTHORIZED,
      httpStatus.UNAUTHORIZED,
      ERROR_CODES.UNAUTHORIZED,
    );
  }
  return req.user;
}

export class UploadController {
  public initRegistration: TUploadController["initRegistration"] = async (
    _req,
    res,
  ) => {
    const attemptId = await uploadHelper.initRegistration();

    return SuccessResponse(res, httpStatus.OK, {
      message: UPLOAD_RESPONSE_MESSAGES.REGISTRATION_INITIALIZED,
      data: toInitRegistrationDTO(attemptId),
    });
  };

  public initPayment: TUploadController["initPayment"] = async (_req, res) => {
    const paymentAttemptId = await uploadHelper.initPayment();

    return SuccessResponse(res, httpStatus.OK, {
      message: UPLOAD_RESPONSE_MESSAGES.PAYMENT_INITIALIZED,
      data: toInitPaymentDTO(paymentAttemptId),
    });
  };

  public generatePresignedUrl: TUploadController["generatePresignedUrl"] =
    async (req, res) => {
      const result = await uploadHelper.generatePresignedUrl(req.body);

      return SuccessResponse(res, httpStatus.OK, {
        message: UPLOAD_RESPONSE_MESSAGES.PRESIGNED_URL_GENERATED,
        data: toPresignedUrlDTO(result),
      });
    };

  public cleanupRegistration: TUploadController["cleanupRegistration"] = async (
    req,
    res,
  ) => {
    const deletedCount = await uploadHelper.cleanupRegistrationAttempt(
      req.body.attemptId,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: UPLOAD_RESPONSE_MESSAGES.CLEANUP_SUCCESS,
      data: toCleanupDTO(deletedCount),
    });
  };

  public cleanupPayment: TUploadController["cleanupPayment"] = async (
    req,
    res,
  ) => {
    const deletedCount = await uploadHelper.cleanupPaymentAttempt(
      req.body.paymentAttemptId,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: UPLOAD_RESPONSE_MESSAGES.CLEANUP_SUCCESS,
      data: toCleanupDTO(deletedCount),
    });
  };

  public getDocumentUrl: TUploadController["getDocumentUrl"] = async (
    req,
    res,
  ) => {
    const user = getAuthenticatedUser(req);
    const key = String(req.query.key ?? "").trim();
    const signedUrl = await uploadHelper.getDocumentSignedUrl(key, user);

    return SuccessResponse(res, httpStatus.OK, {
      message: UPLOAD_RESPONSE_MESSAGES.DOCUMENT_URL_GENERATED,
      data: toDocumentUrlDTO(signedUrl),
    });
  };

  public viewFile: TUploadController["viewFile"] = async (req, res) => {
    const key = typeof req.params[0] === "string" ? req.params[0] : "";
    const target = await uploadHelper.resolveViewTarget(key, req.user);

    if (target.type === UPLOAD_VIEW_TARGET_TYPE.LOCAL) {
      return res.sendFile(target.filePath);
    }

    return res.redirect(httpStatus.FOUND, target.url);
  };
}

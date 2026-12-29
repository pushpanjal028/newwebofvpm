import type { NextFunction, Request, Response } from "express";
import status from "http-status";
import { ZodError } from "zod";
import { APPLICATION_MESSAGES } from "@/constants/common";
import { ERROR_CODES } from "@/constants/error-codes";
import { ErrorResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";

type LegacyHttpError = Error & { status?: number; statusCode?: number };

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response => {
  if (err instanceof AppError) {
    return ErrorResponse(res, err.statusCode, {
      message: err.message,
      errors: err.errors,
      messageCode: err.messageCode,
    });
  }

  if (err instanceof ZodError) {
    return ErrorResponse(res, status.BAD_REQUEST, {
      message: APPLICATION_MESSAGES.VALIDATION_ERROR,
      messageCode: ERROR_CODES.VALIDATION_ERROR,
      errors: err.flatten().fieldErrors as Record<string, unknown>,
    });
  }

  const fallbackErr = err as LegacyHttpError;
  const statusCode =
    fallbackErr?.statusCode ??
    fallbackErr?.status ??
    status.INTERNAL_SERVER_ERROR;

  console.error("❌ Uncaught application error:", err);

  return ErrorResponse(res, statusCode, {
    message: fallbackErr?.message || APPLICATION_MESSAGES.INTERNAL_SERVER_ERROR,
    messageCode: ERROR_CODES.INTERNAL_ERROR,
  });
};

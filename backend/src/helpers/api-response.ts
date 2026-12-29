import type { Response } from "express";
import status from "http-status";

export interface ApiResponsePayload<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, unknown>;
  messageCode?: string;
}

interface SuccessResponseOptions<T> {
  message?: string;
  data?: T;
  messageCode?: string;
}

interface ErrorResponseOptions {
  message?: string;
  errors?: Record<string, unknown>;
  messageCode?: string;
}

export const SuccessResponse = <T = unknown>(
  res: Response,
  statusCode: number = status.OK,
  options: SuccessResponseOptions<T> = {},
): Response => {
  const { message = "Success", data, messageCode } = options;

  const payload: ApiResponsePayload<T> = {
    success: true,
    message,
    ...(data !== undefined ? { data } : {}),
    ...(messageCode !== undefined ? { messageCode } : {}),
  };

  return res.status(statusCode).json(payload);
};

export const ErrorResponse = (
  res: Response,
  statusCode: number = status.INTERNAL_SERVER_ERROR,
  options: ErrorResponseOptions = {},
): Response => {
  const { message = "Internal Server Error", errors, messageCode } = options;

  const payload: ApiResponsePayload = {
    success: false,
    message,
    ...(errors !== undefined ? { errors } : {}),
    ...(messageCode !== undefined ? { messageCode } : {}),
  };

  return res.status(statusCode).json(payload);
};

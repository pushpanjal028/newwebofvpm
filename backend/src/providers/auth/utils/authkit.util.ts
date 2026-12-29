import status from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { AppError } from "@/helpers/app-error";
import { AUTH_PROVIDER_MESSAGES } from "@/providers/auth/utils/auth.constant";

type WorkOSLikeError = Error & {
  status?: number;
  code?: string;
  rawData?: { message?: string; code?: string };
};

export const toAuthError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  const err = error as WorkOSLikeError | undefined;
  const statusCode =
    typeof err?.status === "number" ? err.status : status.BAD_REQUEST;
  const message =
    err?.rawData?.message ?? err?.message ?? AUTH_PROVIDER_MESSAGES.AUTH_FAILED;

  return new AppError(message, statusCode, { cause: error });
};

export const toUnsupportedAuthOperationError = (operation: string): AppError =>
  new AppError(
    `${AUTH_PROVIDER_MESSAGES.UNSUPPORTED_AUTH_OPERATION} (${operation})`,
    status.NOT_IMPLEMENTED,
    ERROR_CODES.INTERNAL_ERROR,
  );

import status from "http-status";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly messageCode?: string;
  public readonly errors?: Record<string, unknown>;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = status.INTERNAL_SERVER_ERROR,
    messageCode?: string,
    errors?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.messageCode = messageCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

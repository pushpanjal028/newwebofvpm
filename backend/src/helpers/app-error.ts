import status from "http-status";

type AppErrorOptions = {
  messageCode?: string;
  cause?: unknown;
};

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly messageCode?: string;
  public readonly errors?: Record<string, unknown>;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = status.INTERNAL_SERVER_ERROR,
    messageCodeOrOptions?: string | AppErrorOptions,
    errors?: Record<string, unknown>,
  ) {
    const options =
      typeof messageCodeOrOptions === "object" && messageCodeOrOptions !== null
        ? messageCodeOrOptions
        : undefined;
    super(
      message,
      options?.cause !== undefined ? { cause: options.cause } : undefined,
    );

    this.name = "AppError";
    this.statusCode = statusCode;
    this.messageCode =
      typeof messageCodeOrOptions === "string"
        ? messageCodeOrOptions
        : options?.messageCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

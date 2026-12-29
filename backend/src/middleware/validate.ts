import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";

/**
 * Validates `req.body` against a Zod schema and replaces it with the parsed result.
 * Any `ZodError` propagates to `globalErrorHandler`.
 */
export const validateBody = <T>(schema: ZodType<T>): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
};

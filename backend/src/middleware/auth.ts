import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { ACCESS_MESSAGES } from "@/constants/access-messages";
import { ERROR_CODES } from "@/constants/error-codes";
import { DISABLED_STATUSES } from "@/constants/user-status";
import { User } from "@/db/models/user";
import { ADMIN_ROLE, type AdminRole } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { ObjectId } from "@/helpers/common";
import { jwtHelper } from "@/helpers/jwt";

function skipRefreshRoutes(req: Request): boolean {
  const ignoredPaths = ["/auth/refresh-token", "/auth/logout"];
  return ignoredPaths.some((path) => req.path.includes(path));
}

function extractToken(req: Request): string | undefined {
  const requestWithCookies = req as Request & {
    cookies?: { token?: string };
  };
  if (requestWithCookies.cookies?.token) {
    return requestWithCookies.cookies.token;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.split(" ")[1];
    if (bearerToken) {
      return bearerToken;
    }
  }

  return undefined;
}

export class Middleware {
  public authMiddleware = (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
    // req.user is populated by jwtDecoder after verifying the auth token
    if (!req.user) {
      throw new AppError(
        ACCESS_MESSAGES.SIGN_IN_REQUIRED,
        httpStatus.UNAUTHORIZED,
        { messageCode: ERROR_CODES.SESSION_EXPIRED },
      );
    }

    next();
  };

  public adminMiddleware = (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      throw new AppError(
        ACCESS_MESSAGES.SIGN_IN_REQUIRED,
        httpStatus.UNAUTHORIZED,
        { messageCode: ERROR_CODES.SESSION_EXPIRED },
      );
    }

    if (!req.user.isAdmin) {
      throw new AppError(ACCESS_MESSAGES.ADMIN_REQUIRED, httpStatus.FORBIDDEN, {
        messageCode: ERROR_CODES.FORBIDDEN,
      });
    }

    next();
  };

  public jwtDecoder = async (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const token = extractToken(req);

    if (!token || skipRefreshRoutes(req)) {
      return next();
    }

    let userId;
    try {
      const decoded = jwtHelper.verifyToken(token);
      const rawId = decoded.id ?? decoded._id;
      if (!rawId) {
        throw new Error("Missing user identifier in JWT payload");
      }
      userId = ObjectId(rawId);
    } catch (error) {
      throw new AppError(
        ACCESS_MESSAGES.INVALID_TOKEN,
        httpStatus.UNAUTHORIZED,
        { messageCode: ERROR_CODES.SESSION_EXPIRED, cause: error },
      );
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      throw new AppError(
        ACCESS_MESSAGES.SIGN_IN_REQUIRED,
        httpStatus.UNAUTHORIZED,
        { messageCode: ERROR_CODES.SESSION_EXPIRED },
      );
    }

    if (DISABLED_STATUSES.includes(user.accountStatus)) {
      throw new AppError(
        ACCESS_MESSAGES.ACCOUNT_DISABLED,
        httpStatus.UNAUTHORIZED,
        { messageCode: ERROR_CODES.SESSION_EXPIRED },
      );
    }

    req.user = user;
    next();
  };

  /** Allow only signed-in admin users whose role is in `roles` (or `super_admin`). */
  public requireRole = (...roles: AdminRole[]) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
      if (!req.user) {
        throw new AppError(
          ACCESS_MESSAGES.SIGN_IN_REQUIRED,
          httpStatus.UNAUTHORIZED,
          { messageCode: ERROR_CODES.SESSION_EXPIRED },
        );
      }

      if (!req.user.isAdmin) {
        throw new AppError(
          ACCESS_MESSAGES.ADMIN_REQUIRED,
          httpStatus.FORBIDDEN,
          { messageCode: ERROR_CODES.FORBIDDEN },
        );
      }

      if (
        req.user.adminRole !== ADMIN_ROLE.SUPER_ADMIN &&
        (!req.user.adminRole || !roles.includes(req.user.adminRole))
      ) {
        throw new AppError(
          ACCESS_MESSAGES.ROLE_NOT_ALLOWED,
          httpStatus.FORBIDDEN,
          { messageCode: ERROR_CODES.FORBIDDEN },
        );
      }

      next();
    };
  };
}

export const middleware = new Middleware();
export const { authMiddleware, adminMiddleware, jwtDecoder, requireRole } =
  middleware;

export default middleware.authMiddleware;

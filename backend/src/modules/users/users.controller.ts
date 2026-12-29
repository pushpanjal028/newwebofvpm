import type { Request, Response } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { cookieHelper } from "@/helpers/cookie";
import { AUTH_RESPONSE_MESSAGES } from "@/modules/auth/utils/auth.constant";
import { toUpdatedProfileUserDTO } from "@/modules/auth/utils/auth.dto";
import type {
  ChangePasswordBody,
  UpdateProfileBody,
} from "@/modules/auth/utils/auth.types";
import { usersHelper } from "@/modules/users/helpers/users.helper";

function getAuthenticatedUserId(req: Request): string {
  const userId = req.user?._id?.toString();
  if (!userId) {
    throw new AppError(
      AUTH_RESPONSE_MESSAGES.UNAUTHORIZED_USER,
      httpStatus.UNAUTHORIZED,
      ERROR_CODES.UNAUTHORIZED,
    );
  }
  return userId;
}

export class UsersController {
  public me = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const profile = await usersHelper.getProfile(userId);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_FETCHED,
      data: profile,
    });
  };

  public getProfile = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const profile = await usersHelper.getProfile(userId);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_FETCHED,
      data: profile,
    });
  };

  public updateProfile = async (
    req: Request<Record<string, string>, unknown, UpdateProfileBody>,
    res: Response,
  ) => {
    const userId = getAuthenticatedUserId(req);
    const updatedUser = await usersHelper.updateProfile(userId, req.body);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_UPDATED,
      data: {
        user: toUpdatedProfileUserDTO(updatedUser),
      },
    });
  };

  public changePassword = async (
    req: Request<Record<string, string>, unknown, ChangePasswordBody>,
    res: Response,
  ) => {
    const userId = getAuthenticatedUserId(req);
    const session = await usersHelper.changePassword(userId, req.body);
    cookieHelper.setAuthCookies(res, session);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PASSWORD_UPDATED,
    });
  };

  public deleteProfile = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    await usersHelper.deleteProfile(userId);
    cookieHelper.clearAuthCookies(res);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_DELETED,
    });
  };
}

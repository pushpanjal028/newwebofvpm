import httpStatus from "http-status";
import { ACCESS_MESSAGES } from "@/constants/access-messages";
import { ERROR_CODES } from "@/constants/error-codes";
import { DISABLED_STATUSES } from "@/constants/user-status";
import { RefreshToken } from "@/db/models/refresh-token";
import { User, type IUserDocument } from "@/db/models/user";
import { USER_TYPE } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { ObjectId } from "@/helpers/common";
import { tokenHelper } from "@/modules/auth/helpers/token.helper";
import { AUTH_RESPONSE_MESSAGES } from "@/modules/auth/utils/auth.constant";
import type { LoginResult } from "@/modules/auth/utils/auth.types";

export const sessionHelper = {
  async createSession(user: IUserDocument): Promise<LoginResult> {
    if (DISABLED_STATUSES.includes(user.accountStatus)) {
      throw new AppError(
        ACCESS_MESSAGES.ACCOUNT_DISABLED,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    const userId = user._id.toString();
    const role = user.isAdmin ? USER_TYPE.ADMIN : USER_TYPE.MEMBER;

    const token = tokenHelper.signAuthToken({
      id: userId,
      _id: userId,
      email: user.email,
      isAdmin: user.isAdmin,
      role,
    });

    const refreshToken = await tokenHelper.createRefreshToken(
      userId,
      user.passwordVersion ?? 0,
    );

    return {
      token,
      refreshToken,
      user,
    };
  },

  async refreshSession(refreshToken?: string): Promise<LoginResult> {
    if (!refreshToken) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.SESSION_REFRESH_FAILED,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    const record = await RefreshToken.findOne({ token: refreshToken });
    if (!record) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.SESSION_REFRESH_FAILED,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    if (record.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: record._id });
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.SESSION_REFRESH_FAILED,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    const user = await User.findById(record.userId);
    if (!user || DISABLED_STATUSES.includes(user.accountStatus)) {
      await RefreshToken.deleteOne({ _id: record._id });
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.SESSION_REFRESH_FAILED,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    if ((user.passwordVersion ?? 0) !== record.passwordVersion) {
      await RefreshToken.deleteOne({ _id: record._id });
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.SESSION_REFRESH_FAILED,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    await RefreshToken.deleteOne({ _id: record._id });

    return this.createSession(user);
  },

  async logoutSession(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    await RefreshToken.deleteOne({ token: refreshToken });
  },

  async revokeUserSessions(userId: string): Promise<void> {
    await RefreshToken.deleteMany({ userId: ObjectId(userId) });
  },
};

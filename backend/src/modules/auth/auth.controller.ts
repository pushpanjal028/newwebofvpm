import type { Request } from "express";
import httpStatus from "http-status";
import { COOKIE_NAME } from "@/constants/cookies";
import { ERROR_CODES } from "@/constants/error-codes";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { cookieHelper } from "@/helpers/cookie";
import { authHelper } from "@/modules/auth/helpers/auth.helper";
import { AUTH_RESPONSE_MESSAGES } from "@/modules/auth/utils/auth.constant";
import {
  toAuthUserDTO,
  toUpdatedProfileUserDTO,
} from "@/modules/auth/utils/auth.dto";
import type { TAuthController } from "@/modules/auth/utils/auth.types";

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

export class AuthController {
  // ===========================================================================
  // Registration & Email Verification
  // ===========================================================================

  public sendOtp: TAuthController["sendOtp"] = async (req, res) => {
    const { email } = req.body;

    await authHelper.sendOtp(email);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.OTP_SENT,
    });
  };

  public registerUser: TAuthController["registerUser"] = async (req, res) => {
    await authHelper.registerUser(req.body);

    return SuccessResponse(res, httpStatus.CREATED, {
      message: AUTH_RESPONSE_MESSAGES.USER_REGISTERED,
    });
  };

  public registerPhase3: TAuthController["registerPhase3"] = async (
    req,
    res,
  ) => {
    await authHelper.registerPhase3(req.body);

    return SuccessResponse(res, httpStatus.CREATED, {
      message: AUTH_RESPONSE_MESSAGES.PHASE3_REGISTERED,
    });
  };

  public verifyEmailToken: TAuthController["verifyEmailToken"] = async (
    req,
    res,
  ) => {
    await authHelper.verifyEmailToken(req.body.token);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.EMAIL_VERIFIED,
    });
  };

  public resendVerificationEmail: TAuthController["resendVerificationEmail"] =
    async (req, res) => {
      await authHelper.resendVerificationEmail(req.body.email);

      return SuccessResponse(res, httpStatus.OK, {
        message: AUTH_RESPONSE_MESSAGES.VERIFICATION_RESENT,
      });
    };

  // ===========================================================================
  // Login & OAuth
  // ===========================================================================

  public login: TAuthController["login"] = async (req, res) => {
    const { email, password } = req.body;

    const session = await authHelper.login({ email, password });
    cookieHelper.setAuthCookies(res, session);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.LOGIN_SUCCESS,
      data: {
        user: toAuthUserDTO(session.user),
      },
    });
  };

  public googleAuth: TAuthController["googleAuth"] = async (req, res) => {
    const result = await authHelper.googleAuth(req.body.token);

    if (result.isNewUser) {
      return SuccessResponse(res, httpStatus.OK, {
        message: AUTH_RESPONSE_MESSAGES.GOOGLE_NEW_USER,
        data: {
          isNewUser: true,
          registrationToken: result.registrationToken,
          googleData: result.googleData,
        },
      });
    }

    cookieHelper.setAuthCookies(res, {
      token: result.token,
      refreshToken: result.refreshToken,
      user: result.user,
    });

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.GOOGLE_LOGIN_SUCCESS,
      data: {
        isNewUser: false,
        user: toAuthUserDTO(result.user, { includePhoto: true }),
      },
    });
  };

  public refreshToken: TAuthController["refreshToken"] = async (req, res) => {
    const requestWithCookies = req as Request & {
      cookies?: Record<string, string | undefined>;
    };
    const token = requestWithCookies.cookies?.[COOKIE_NAME.REFRESH_TOKEN];

    try {
      const session = await authHelper.refreshSession(token);
      cookieHelper.setAuthCookies(res, session);

      return SuccessResponse(res, httpStatus.OK, {
        message: AUTH_RESPONSE_MESSAGES.REFRESH_SUCCESS,
        data: {
          user: toAuthUserDTO(session.user),
        },
      });
    } catch (error) {
      cookieHelper.clearAuthCookies(res);
      throw error;
    }
  };

  public logout: TAuthController["logout"] = async (req, res) => {
    const requestWithCookies = req as Request & {
      cookies?: Record<string, string | undefined>;
    };
    const refreshToken =
      requestWithCookies.cookies?.[COOKIE_NAME.REFRESH_TOKEN];

    await authHelper.logoutSession(refreshToken);
    cookieHelper.clearAuthCookies(res);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.LOGOUT_SUCCESS,
    });
  };

  // ===========================================================================
  // Password Recovery & Change
  // ===========================================================================

  public forgotPasswordSendOtp: TAuthController["forgotPasswordSendOtp"] =
    async (req, res) => {
      await authHelper.forgotPasswordSendOtp(req.body.email);

      return SuccessResponse(res, httpStatus.OK, {
        message: AUTH_RESPONSE_MESSAGES.FORGOT_PASSWORD_OTP_SENT,
      });
    };

  public resetPasswordWithOtp: TAuthController["resetPasswordWithOtp"] = async (
    req,
    res,
  ) => {
    await authHelper.resetPasswordWithOtp(req.body);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PASSWORD_RESET_SUCCESS,
    });
  };

  public changePassword: TAuthController["changePassword"] = async (
    req,
    res,
  ) => {
    const userId = getAuthenticatedUserId(req);

    const session = await authHelper.changePassword(userId, req.body);
    cookieHelper.setAuthCookies(res, session);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PASSWORD_UPDATED,
    });
  };

  // ===========================================================================
  // Account Profile & Contact
  // ===========================================================================

  public getCurrentProfile: TAuthController["getCurrentProfile"] = async (
    req,
    res,
  ) => {
    const userId = getAuthenticatedUserId(req);

    const profile = await authHelper.getCurrentProfile(userId);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_FETCHED,
      data: profile,
    });
  };

  public updateProfile: TAuthController["updateProfile"] = async (req, res) => {
    const userId = getAuthenticatedUserId(req);

    const updatedUser = await authHelper.updateProfile(userId, req.body);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_UPDATED,
      data: {
        user: toUpdatedProfileUserDTO(updatedUser),
      },
    });
  };

  public deleteProfile: TAuthController["deleteProfile"] = async (req, res) => {
    const userId = getAuthenticatedUserId(req);

    await authHelper.deleteProfile(userId);
    cookieHelper.clearAuthCookies(res);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.PROFILE_DELETED,
    });
  };

  public submitContactForm: TAuthController["submitContactForm"] = async (
    req,
    res,
  ) => {
    await authHelper.submitContactForm(req.body);

    return SuccessResponse(res, httpStatus.OK, {
      message: AUTH_RESPONSE_MESSAGES.CONTACT_SENT,
    });
  };
}

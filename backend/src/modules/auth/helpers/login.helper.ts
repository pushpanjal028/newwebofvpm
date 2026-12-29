import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { User } from "@/db/models/user";
import { AUTH_PROVIDER } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { sessionHelper } from "@/modules/auth/helpers/session.helper";
import { tokenHelper } from "@/modules/auth/helpers/token.helper";
import { AUTH_RESPONSE_MESSAGES } from "@/modules/auth/utils/auth.constant";
import { toGoogleProfileDTO } from "@/modules/auth/utils/auth.dto";
import type {
  GoogleAuthResult,
  LoginBody,
  LoginResult,
} from "@/modules/auth/utils/auth.types";
import { oauthProvider } from "@/providers/auth";
import type { VerifiedGoogleProfile } from "@/providers/auth";

export const loginHelper = {
  async loginWithPassword({
    email,
    password,
  }: LoginBody): Promise<LoginResult> {
    const user = await User.findOne({ email });
    if (!user || !user.password) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INVALID_CREDENTIALS,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INVALID_CREDENTIALS,
        httpStatus.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    return sessionHelper.createSession(user);
  },

  async authenticateWithGoogle(token: string): Promise<GoogleAuthResult> {
    if (!token) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.GOOGLE_TOKEN_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    let payload: VerifiedGoogleProfile;
    try {
      payload = await oauthProvider.verifyGoogleIdToken(token);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        AUTH_RESPONSE_MESSAGES.GOOGLE_AUTH_FAILED,
        httpStatus.UNAUTHORIZED,
        { cause: error },
      );
    }

    const { googleId, email, name, picture, emailVerified } = payload;

    let user = await User.findOne({ googleId });

    if (!user && email) {
      user = await User.findOne({ email });

      if (user) {
        user.googleId = googleId;
        if (user.authProvider === AUTH_PROVIDER.LOCAL) {
          user.authProvider = AUTH_PROVIDER.BOTH;
        }
        if (!user.photo && picture) {
          user.photo = picture;
        }
        await user.save();
      }
    }

    if (!user) {
      const registrationToken = tokenHelper.signGoogleRegistrationToken({
        googleId,
        email,
        name,
        picture,
        email_verified: emailVerified,
      });

      return {
        isNewUser: true,
        registrationToken,
        googleData: toGoogleProfileDTO({ name, email, picture }),
      };
    }

    const session = await sessionHelper.createSession(user);

    return {
      isNewUser: false,
      token: session.token,
      refreshToken: session.refreshToken,
      user: session.user,
    };
  },
};

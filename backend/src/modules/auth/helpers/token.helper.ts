import crypto from "node:crypto";
import httpStatus from "http-status";
import { RefreshToken } from "@/db/models/refresh-token";
import { AppError } from "@/helpers/app-error";
import { ObjectId } from "@/helpers/common";
import { jwtHelper } from "@/helpers/jwt";
import {
  AUTH_CONFIG,
  AUTH_RESPONSE_MESSAGES,
} from "@/modules/auth/utils/auth.constant";
import { AUTH_TOKEN_TYPE } from "@/modules/auth/utils/auth.enum";
import type {
  AuthTokenPayload,
  GoogleRegistrationTokenPayload,
} from "@/modules/auth/utils/auth.types";

export const tokenHelper = {
  signAuthToken(payload: AuthTokenPayload): string {
    return jwtHelper.signToken(payload, AUTH_CONFIG.JWT_EXPIRES_IN);
  },

  async createRefreshToken(
    userId: string,
    passwordVersion: number,
    expiresInDays: number = AUTH_CONFIG.REFRESH_TOKEN_EXPIRES_DAYS,
  ): Promise<string> {
    const token = crypto
      .randomBytes(AUTH_CONFIG.REFRESH_TOKEN_BYTES)
      .toString("hex");

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    await RefreshToken.create({
      userId: ObjectId(userId),
      token,
      expiresAt,
      passwordVersion,
    });

    return token;
  },

  signGoogleRegistrationToken(
    payload: Omit<GoogleRegistrationTokenPayload, "type">,
  ): string {
    return jwtHelper.signToken(
      { ...payload, type: AUTH_TOKEN_TYPE.GOOGLE_REGISTRATION },
      AUTH_CONFIG.GOOGLE_REGISTRATION_EXPIRES_IN,
    );
  },

  verifyGoogleRegistrationToken(
    token: string,
    expectedEmail: string,
  ): GoogleRegistrationTokenPayload {
    try {
      const decoded = jwtHelper.verifyToken<
        GoogleRegistrationTokenPayload & { [key: string]: unknown }
      >(token);

      if (
        decoded.type !== AUTH_TOKEN_TYPE.GOOGLE_REGISTRATION ||
        decoded.email !== expectedEmail
      ) {
        throw new AppError(
          AUTH_RESPONSE_MESSAGES.GOOGLE_SESSION_EXPIRED,
          httpStatus.UNAUTHORIZED,
        );
      }

      return decoded;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        AUTH_RESPONSE_MESSAGES.GOOGLE_SESSION_EXPIRED,
        httpStatus.UNAUTHORIZED,
        { cause: error },
      );
    }
  },

  hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  },

  generateEmailVerificationToken(): {
    rawToken: string;
    tokenHash: string;
    expiresAt: Date;
  } {
    const rawToken = crypto
      .randomBytes(AUTH_CONFIG.VERIFICATION_TOKEN_BYTES)
      .toString("hex");
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(
      Date.now() + AUTH_CONFIG.EMAIL_VERIFICATION_TTL_MS,
    );

    return { rawToken, tokenHash, expiresAt };
  },

  generateNumericOtp(): string {
    return Math.floor(
      AUTH_CONFIG.OTP_MIN + Math.random() * AUTH_CONFIG.OTP_RANGE,
    ).toString();
  },

  generateCoordinatorCode(): string {
    const suffix = crypto
      .randomBytes(AUTH_CONFIG.COORDINATOR_CODE_BYTES)
      .toString("hex")
      .toUpperCase();
    return `${AUTH_CONFIG.COORDINATOR_CODE_PREFIX}${suffix}`;
  },
};

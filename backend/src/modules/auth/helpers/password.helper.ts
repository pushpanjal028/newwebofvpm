import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import { envConfig } from "@/config/env";
import { ERROR_CODES } from "@/constants/error-codes";
import { OTP } from "@/db/models/otp";
import { User } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import { sessionHelper } from "@/modules/auth/helpers/session.helper";
import { tokenHelper } from "@/modules/auth/helpers/token.helper";
import {
  AUTH_CONFIG,
  AUTH_RESPONSE_MESSAGES,
} from "@/modules/auth/utils/auth.constant";
import {
  buildPasswordResetOtpEmail,
  buildPasswordResetSuccessEmail,
} from "@/modules/auth/utils/auth.template";
import type {
  ChangePasswordBody,
  LoginResult,
  ResetPasswordWithOtpBody,
} from "@/modules/auth/utils/auth.types";
import { emailProvider } from "@/providers/email";

export const passwordHelper = {
  async changePassword(
    userId: string,
    { oldPassword, newPassword }: ChangePasswordBody,
  ): Promise<LoginResult> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    if (!user.password) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INCORRECT_OLD_PASSWORD,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INCORRECT_OLD_PASSWORD,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    user.password = await bcrypt.hash(
      newPassword,
      AUTH_CONFIG.BCRYPT_SALT_ROUNDS,
    );
    user.passwordVersion = (user.passwordVersion ?? 0) + 1;
    await user.save();

    await sessionHelper.revokeUserSessions(userId);
    return sessionHelper.createSession(user);
  },

  async sendForgotPasswordOtp(email: string): Promise<void> {
    const existing = await User.findOne({ email });
    if (!existing) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_NOT_FOUND_FOR_RESET,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const otp = tokenHelper.generateNumericOtp();

    await OTP.deleteMany({ email });
    await OTP.create({ email, otp });

    await emailProvider.sendEmail({
      from: envConfig.FROM_EMAIL,
      to: email,
      ...buildPasswordResetOtpEmail({ name: existing.name, otp }),
    });
  },

  async resetPasswordWithOtp({
    email,
    otp,
    newPassword,
  }: ResetPasswordWithOtpBody): Promise<void> {
    const otpRecord = await OTP.findOne({ email, otp });
    if (!otpRecord) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INVALID_PASSWORD_RESET_OTP,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_ACCOUNT_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    user.password = await bcrypt.hash(
      newPassword,
      AUTH_CONFIG.BCRYPT_SALT_ROUNDS,
    );
    user.passwordVersion = (user.passwordVersion ?? 0) + 1;
    await user.save();

    await sessionHelper.revokeUserSessions(user._id.toString());
    await OTP.deleteMany({ email });

    try {
      await emailProvider.sendEmail({
        from: envConfig.FROM_EMAIL,
        to: email,
        ...buildPasswordResetSuccessEmail(user.name),
      });
    } catch (mailErr) {
      console.error("❌ Password reset confirmation email error:", mailErr);
    }
  },
};

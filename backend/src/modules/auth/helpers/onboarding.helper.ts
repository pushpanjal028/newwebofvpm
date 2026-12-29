import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import { envConfig } from "@/config/env";
import { ERROR_CODES } from "@/constants/error-codes";
import { OTP } from "@/db/models/otp";
import { Referral } from "@/db/models/referral";
import { RegistrationAttempt } from "@/db/models/registration-attempt";
import { User, type IUserDocument } from "@/db/models/user";
import { runInTransaction } from "@/db/transaction";
import {
  APPROVAL_STATUS,
  AUTH_PROVIDER,
  PAYMENT_STATUS,
  REFERRAL_STATUS,
} from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { tokenHelper } from "@/modules/auth/helpers/token.helper";
import {
  AUTH_CONFIG,
  AUTH_RESPONSE_MESSAGES,
} from "@/modules/auth/utils/auth.constant";
import {
  buildAdminNewMemberEmail,
  buildRegistrationOtpEmail,
  buildVerificationEmail,
  buildWelcomeEmail,
} from "@/modules/auth/utils/auth.template";
import type {
  GoogleRegistrationTokenPayload,
  RegisterPhase3Body,
  RegisterUserBody,
} from "@/modules/auth/utils/auth.types";
import { emailProvider } from "@/providers/email";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const onboardingHelper = {
  async sendRegistrationOtp(email: string): Promise<void> {
    const existing = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegExp(email)}$`, "i") },
    });
    if (existing) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.EMAIL_ALREADY_REGISTERED,
        httpStatus.CONFLICT,
        ERROR_CODES.CONFLICT,
      );
    }

    const otp = tokenHelper.generateNumericOtp();

    await OTP.deleteMany({ email });
    await OTP.create({ email, otp });

    const emailContent = buildRegistrationOtpEmail(otp);
    await emailProvider.sendEmail({
      from: envConfig.FROM_EMAIL,
      to: email,
      ...emailContent,
    });
  },

  async registerWithOtp(input: RegisterUserBody): Promise<void> {
    const {
      name,
      email,
      password,
      phone,
      organization,
      state,
      city,
      designation,
      otp,
      photo,
      documentProof,
      documentProofBack,
    } = input;

    const otpRecord = await OTP.findOne({ email, otp });
    if (!otpRecord) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INVALID_OTP,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_ALREADY_EXISTS,
        httpStatus.CONFLICT,
        ERROR_CODES.CONFLICT,
      );
    }

    await OTP.deleteMany({ email });

    const hashedPassword = await bcrypt.hash(
      password,
      AUTH_CONFIG.BCRYPT_SALT_ROUNDS,
    );

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      organization: organization || "",
      state,
      city,
      designation,
      photo: photo || "",
      documentProof: documentProof || "",
      documentProofBack: documentProofBack || "",
      paymentStatus: PAYMENT_STATUS.PENDING,
      approvalStatus: APPROVAL_STATUS.PENDING,
    });

    await newUser.save();

    try {
      await emailProvider.sendEmail({
        from: envConfig.FROM_EMAIL,
        to: email,
        ...buildWelcomeEmail({ name, designation, state, city }),
      });

      if (envConfig.ADMIN_EMAIL) {
        await emailProvider.sendEmail({
          from: envConfig.FROM_EMAIL,
          to: envConfig.ADMIN_EMAIL,
          ...buildAdminNewMemberEmail({ name, email, phone, organization }),
        });
      }
    } catch (mailErr) {
      console.error("❌ Email send error during registration:", mailErr);
    }
  },

  async sendVerificationEmail(user: IUserDocument): Promise<void> {
    const { rawToken, tokenHash, expiresAt } =
      tokenHelper.generateEmailVerificationToken();

    user.emailVerificationTokenHash = tokenHash;
    user.emailVerificationExpires = expiresAt;
    await user.save();

    const verifyUrl = `${envConfig.FRONTEND_URL ?? ""}/verify-email?token=${rawToken}`;

    try {
      await emailProvider.sendEmail({
        from: envConfig.FROM_EMAIL,
        to: user.email,
        ...buildVerificationEmail({ name: user.name, verifyUrl }),
      });
    } catch (err) {
      console.error("❌ Email sending failed, but user was created.", err);
    }
  },

  async registerPhase3(input: RegisterPhase3Body): Promise<void> {
    const {
      name,
      email,
      password,
      phone,
      organization,
      state,
      city,
      designation,
      photo,
      documentProof,
      documentProofBack,
      coordinatorCode,
      attemptId,
      registrationToken,
    } = input;

    let googleData: GoogleRegistrationTokenPayload | null = null;
    if (registrationToken) {
      googleData = tokenHelper.verifyGoogleRegistrationToken(
        registrationToken,
        email,
      );
    }

    if (!googleData && !password) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.PASSWORD_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const attempt = await RegistrationAttempt.findOne({ attemptId });
    if (!attempt) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.REGISTRATION_ATTEMPT_EXPIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const isValidPhoto = attempt.keys.some((key) => photo.endsWith(key));
    const isValidDocument = attempt.keys.some((key) =>
      documentProof.endsWith(key),
    );
    const isValidDocumentBack = attempt.keys.some((key) =>
      documentProofBack.endsWith(key),
    );

    if (!isValidPhoto || !isValidDocument || !isValidDocumentBack) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INVALID_UPLOADED_DOCUMENTS,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_ALREADY_EXISTS,
        httpStatus.CONFLICT,
        ERROR_CODES.CONFLICT,
      );
    }

    let referredByUserId = undefined;
    let validCoordinatorCodeUsed: string | undefined = undefined;

    if (coordinatorCode) {
      const coordinator = await User.findOne({ coordinatorCode });
      if (!coordinator) {
        throw new AppError(
          AUTH_RESPONSE_MESSAGES.INVALID_COORDINATOR_CODE,
          httpStatus.BAD_REQUEST,
          ERROR_CODES.VALIDATION_ERROR,
        );
      }
      referredByUserId = coordinator._id;
      validCoordinatorCodeUsed = coordinatorCode;
    }

    const hashedPassword =
      !googleData && password
        ? await bcrypt.hash(password, AUTH_CONFIG.BCRYPT_SALT_ROUNDS)
        : undefined;

    const newCoordinatorCode = tokenHelper.generateCoordinatorCode();

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      organization: organization || "",
      state: state || "",
      city: city || "",
      designation: designation || "",
      photo: photo || "",
      documentProof: documentProof || "",
      documentProofBack: documentProofBack || "",
      coordinatorCode: newCoordinatorCode,
      referredBy: referredByUserId,
      isEmailVerified: Boolean(googleData),
      googleId: googleData ? googleData.googleId : undefined,
      authProvider: googleData ? AUTH_PROVIDER.GOOGLE : AUTH_PROVIDER.LOCAL,
      paymentStatus: PAYMENT_STATUS.PENDING,
      approvalStatus: APPROVAL_STATUS.PENDING,
    });

    try {
      await runInTransaction(async (session) => {
        await newUser.save({ session });

        if (referredByUserId && validCoordinatorCodeUsed) {
          const referral = new Referral({
            coordinatorId: referredByUserId,
            referredUserId: newUser._id,
            coordinatorCodeUsed: validCoordinatorCodeUsed,
            status: REFERRAL_STATUS.PENDING,
            paymentStatus: PAYMENT_STATUS.PENDING,
          });
          await referral.save({ session });
        }

        await RegistrationAttempt.deleteOne({ attemptId }, { session });
      });
    } catch (err) {
      console.error("❌ Registration transaction aborted due to error:", err);
      throw err;
    }

    if (!googleData) {
      await this.sendVerificationEmail(newUser);
    }
  },

  async verifyEmailToken(token: string): Promise<void> {
    if (!token) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.TOKEN_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const tokenHash = tokenHelper.hashToken(token);
    const user = await User.findOne({
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.INVALID_VERIFICATION_TOKEN,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
  },

  async resendVerificationEmail(email: string): Promise<void> {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    if (user.isEmailVerified) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.EMAIL_ALREADY_VERIFIED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    await this.sendVerificationEmail(user);
  },
};

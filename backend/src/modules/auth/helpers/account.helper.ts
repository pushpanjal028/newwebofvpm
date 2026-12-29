import httpStatus from "http-status";
import { envConfig } from "@/config/env";
import { ERROR_CODES } from "@/constants/error-codes";
import { MemberCard } from "@/db/models/member-card";
import { User, type IUserDocument } from "@/db/models/user";
import { PAYMENT_STATUS } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { sessionHelper } from "@/modules/auth/helpers/session.helper";
import { AUTH_RESPONSE_MESSAGES } from "@/modules/auth/utils/auth.constant";
import { toProfileDTO } from "@/modules/auth/utils/auth.dto";
import { buildContactFormEmail } from "@/modules/auth/utils/auth.template";
import type {
  ContactBody,
  UpdateProfileBody,
} from "@/modules/auth/utils/auth.types";
import { emailProvider } from "@/providers/email";

export const accountHelper = {
  async getCurrentProfile(userId: string) {
    const user = await User.findById(userId).select("-password").lean();
    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const memberCard = await MemberCard.findOne({ userId }).lean();
    return toProfileDTO(user, memberCard);
  },

  async updateProfile(
    userId: string,
    input: UpdateProfileBody,
  ): Promise<IUserDocument> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const {
      name,
      phone,
      organization,
      state,
      city,
      designation,
      photo,
      documentProof,
      documentProofBack,
      paymentScreenshot,
      paymentReferenceId,
    } = input;

    if (paymentReferenceId !== undefined && paymentReferenceId.trim() !== "") {
      const trimmedRef = paymentReferenceId.trim();
      const duplicateTxn = await User.findOne({
        paymentReferenceId: trimmedRef,
        _id: { $ne: user._id },
      });

      if (duplicateTxn) {
        throw new AppError(
          AUTH_RESPONSE_MESSAGES.DUPLICATE_PAYMENT_REFERENCE,
          httpStatus.CONFLICT,
          ERROR_CODES.CONFLICT,
        );
      }

      user.paymentReferenceId = trimmedRef;
      if (paymentScreenshot !== undefined) {
        user.paymentScreenshot = paymentScreenshot;
      }
      user.paymentStatus = PAYMENT_STATUS.VERIFICATION_PENDING;
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (organization !== undefined) user.organization = organization;
    if (state !== undefined) user.state = state;
    if (city !== undefined) user.city = city;
    if (designation !== undefined) user.designation = designation;
    if (photo !== undefined) user.photo = photo;
    if (documentProof !== undefined) user.documentProof = documentProof;
    if (documentProofBack !== undefined) {
      user.documentProofBack = documentProofBack;
    }

    await user.save();
    return user;
  },

  async deleteProfile(userId: string): Promise<void> {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.PROFILE_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    await sessionHelper.revokeUserSessions(userId);
  },

  async submitContactForm({
    from_name,
    from_email,
    message,
  }: ContactBody): Promise<void> {
    if (!envConfig.ADMIN_EMAIL) {
      throw new AppError(
        AUTH_RESPONSE_MESSAGES.ADMIN_EMAIL_NOT_CONFIGURED,
        httpStatus.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR,
      );
    }

    await emailProvider.sendEmail({
      from: envConfig.FROM_EMAIL,
      to: envConfig.ADMIN_EMAIL,
      replyTo: from_email,
      ...buildContactFormEmail({
        fromName: from_name,
        fromEmail: from_email,
        message,
      }),
    });
  },
};

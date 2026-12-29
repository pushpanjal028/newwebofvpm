import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import mongoose from "mongoose";
import { envConfig } from "@/config/env";
import { ERROR_CODES } from "@/constants/error-codes";
import { MemberCard } from "@/db/models/member-card";
import { User, type IUserDocument } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import { escapeRegExp } from "@/helpers/common";
import { buildPaginatedResponse } from "@/helpers/pagination";
import {
  createFacetPipeline,
  type FacetPageResult,
} from "@/helpers/query";
import { auditHelper } from "@/modules/admin/helpers/audit.helper";
import { cardStorageHelper } from "@/modules/admin/helpers/card-storage.helper";
import { processReferralEligibilityHook } from "@/modules/admin/helpers/referral-hook.helper";
import { sessionHelper } from "@/modules/auth/helpers/session.helper";
import {
  ADMIN_CONFIG,
  ADMIN_RESPONSE_MESSAGES,
} from "@/modules/admin/utils/admin.constant";
import { toSanitizedUserDTO } from "@/modules/admin/utils/admin.dto";
import {
  ACCOUNT_STATUS,
  APPROVAL_STATUS,
  MEMBER_CARD_EMAIL_STATUS,
  PAYMENT_STATUS,
  type AccountStatus,
} from "@/modules/admin/utils/admin.enum";
import { buildAdminPasswordResetEmail } from "@/modules/admin/utils/admin.template";
import type {
  AdminMembersPageDTO,
  GetAdminMembersQuery,
  SanitizedUserDTO,
  UpdateMemberDetailsBody,
  VerifyMembershipBody,
  VerifyPaymentBody,
} from "@/modules/admin/utils/admin.types";
import { sendCardEmail } from "@/modules/member/helpers/card-email.helper";
import { emailProvider } from "@/providers/email";

function assertValidObjectId(id: string): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(
      ADMIN_RESPONSE_MESSAGES.INVALID_USER_ID,
      httpStatus.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
    );
  }
}

export const memberAdminHelper = {
  async getMembers(
    queryParams: GetAdminMembersQuery,
  ): Promise<AdminMembersPageDTO> {
    const { page, pageSize, skips, search, paymentStatus, approvalStatus } =
      queryParams;
    const query: Record<string, unknown> = { isAdmin: false };

    if (search) {
      const safeSearch = escapeRegExp(search);
      query.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { phone: { $regex: safeSearch, $options: "i" } },
        { organization: { $regex: safeSearch, $options: "i" } },
        { state: { $regex: safeSearch, $options: "i" } },
        { city: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    if (approvalStatus) {
      query.approvalStatus = approvalStatus;
    }

    const facetResult = await User.aggregate<
      FacetPageResult<Omit<IUserDocument, "password">>
    >([
      { $match: query },
      { $sort: { createdAt: -1, _id: -1 } },
      { $project: { password: 0 } },
      ...createFacetPipeline(page, skips, pageSize),
    ]);

    const firstPage = facetResult[0];
    const items = firstPage?.items ?? [];
    const total = firstPage?.total ?? 0;

    const memberIds = items.map((m) => m._id);
    const memberCards =
      memberIds.length > 0
        ? await MemberCard.find({ userId: { $in: memberIds } }).lean()
        : [];

    const membersWithCards: SanitizedUserDTO[] = items.map((member) => {
      const card =
        memberCards.find(
          (c) => c.userId.toString() === member._id.toString(),
        ) ?? null;
      return toSanitizedUserDTO(member, card);
    });

    return buildPaginatedResponse(membersWithCards, total, page, pageSize);
  },

  async updateMemberDetails(
    adminUser: IUserDocument,
    id: string,
    input: UpdateMemberDetailsBody,
  ): Promise<SanitizedUserDTO> {
    assertValidObjectId(id);

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const oldData = {
      name: user.name,
      phone: user.phone,
      organization: user.organization,
      state: user.state,
      city: user.city,
      designation: user.designation,
      photo: user.photo,
      documentProof: user.documentProof,
      documentProofBack: user.documentProofBack,
      paymentScreenshot: user.paymentScreenshot,
      paymentReferenceId: user.paymentReferenceId,
      paymentStatus: user.paymentStatus,
    };

    if (input.name !== undefined) user.name = input.name;
    if (input.phone !== undefined) user.phone = input.phone;
    if (input.organization !== undefined)
      user.organization = input.organization;
    if (input.state !== undefined) user.state = input.state;
    if (input.city !== undefined) user.city = input.city;
    if (input.designation !== undefined) user.designation = input.designation;
    if (input.photo !== undefined) user.photo = input.photo;
    if (input.documentProof !== undefined) {
      user.documentProof = input.documentProof;
    }
    if (input.documentProofBack !== undefined) {
      user.documentProofBack = input.documentProofBack;
    }
    if (input.paymentScreenshot !== undefined) {
      user.paymentScreenshot = input.paymentScreenshot;
    }
    if (input.paymentReferenceId !== undefined) {
      user.paymentReferenceId = input.paymentReferenceId;
    }
    if (input.paymentStatus !== undefined) {
      user.paymentStatus = input.paymentStatus;
    }

    const newValue = {
      name: user.name,
      phone: user.phone,
      organization: user.organization,
      state: user.state,
      city: user.city,
      designation: user.designation,
      photo: user.photo,
      documentProof: user.documentProof,
      paymentScreenshot: user.paymentScreenshot,
      paymentReferenceId: user.paymentReferenceId,
      paymentStatus: user.paymentStatus,
    };

    await user.save();

    if (
      user.approvalStatus === APPROVAL_STATUS.APPROVED &&
      user.membershipId &&
      user.issueDate &&
      user.expiryDate
    ) {
      try {
        await cardStorageHelper.generateAndStoreMemberCard(user, {
          matchCardNumber: true,
        });
      } catch (cardErr) {
        console.error(
          "❌ Failed to generate/regenerate I-Card during profile update:",
          cardErr,
        );
      }
    }

    await auditHelper.logAdminAction(
      adminUser,
      "MEMBER_EDITED",
      user._id,
      { field: "profile" },
      oldData,
      newValue,
    );

    return toSanitizedUserDTO(user);
  },

  async deleteMemberApplication(
    adminUser: IUserDocument,
    id: string,
  ): Promise<void> {
    assertValidObjectId(id);

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    await User.findByIdAndDelete(id);

    await auditHelper.logAdminAction(adminUser, "MEMBER_DELETED", user._id, {
      name: user.name,
      email: user.email,
    });
  },

  async verifyPayment(
    adminUser: IUserDocument,
    id: string,
    input: VerifyPaymentBody,
  ): Promise<SanitizedUserDTO> {
    assertValidObjectId(id);
    const { status, rejectionReason, notes } = input;

    if (status !== PAYMENT_STATUS.PAID && status !== PAYMENT_STATUS.REJECTED) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_PAYMENT_STATUS,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    if (
      status === PAYMENT_STATUS.PAID &&
      (!user.paymentReferenceId || !user.paymentScreenshot)
    ) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.PAYMENT_PROOF_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    if (status === PAYMENT_STATUS.REJECTED && !rejectionReason) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.PAYMENT_REJECTION_REASON_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const oldValue = {
      paymentStatus: user.paymentStatus,
      paymentRejectionReason: user.paymentRejectionReason,
      paymentNotes: user.paymentNotes,
    };

    user.paymentStatus = status;
    user.paymentVerifiedAt = new Date();
    user.verifiedBy = adminUser._id;

    if (status === PAYMENT_STATUS.REJECTED) {
      user.paymentRejectionReason = rejectionReason;
    }
    if (notes !== undefined) {
      user.paymentNotes = notes;
    }

    const newValue = {
      paymentStatus: user.paymentStatus,
      paymentRejectionReason: user.paymentRejectionReason,
      paymentNotes: user.paymentNotes,
    };

    await user.save();

    await auditHelper.logAdminAction(
      adminUser,
      `PAYMENT_${status.toUpperCase()}`,
      user._id,
      { referenceId: user.paymentReferenceId },
      oldValue,
      newValue,
    );

    if (status === PAYMENT_STATUS.PAID) {
      processReferralEligibilityHook(user._id).catch((err) => {
        console.error(
          "❌ Referral/Cashback hook failed (Payment already saved successfully):",
          err,
        );
      });
    }

    return toSanitizedUserDTO(user);
  },

  async verifyMembership(
    adminUser: IUserDocument,
    id: string,
    input: VerifyMembershipBody,
  ): Promise<SanitizedUserDTO> {
    assertValidObjectId(id);
    const { status, rejectionReason } = input;

    if (
      status !== APPROVAL_STATUS.APPROVED &&
      status !== APPROVAL_STATUS.REJECTED
    ) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_APPROVAL_STATUS,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    if (status === APPROVAL_STATUS.APPROVED) {
      if (user.paymentStatus !== PAYMENT_STATUS.PAID) {
        throw new AppError(
          ADMIN_RESPONSE_MESSAGES.PAYMENT_NOT_PAID,
          httpStatus.BAD_REQUEST,
          ERROR_CODES.VALIDATION_ERROR,
        );
      }

      if (!user.photo || !user.documentProof) {
        throw new AppError(
          ADMIN_RESPONSE_MESSAGES.MEMBER_DOCUMENTS_REQUIRED,
          httpStatus.BAD_REQUEST,
          ERROR_CODES.VALIDATION_ERROR,
        );
      }
    }

    if (status === APPROVAL_STATUS.REJECTED && !rejectionReason) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.MEMBERSHIP_REJECTION_REASON_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const oldValue = {
      approvalStatus: user.approvalStatus,
      membershipRejectionReason: user.membershipRejectionReason,
    };

    user.approvalStatus = status;

    if (status === APPROVAL_STATUS.REJECTED) {
      user.membershipRejectionReason = rejectionReason;
    }

    if (status === APPROVAL_STATUS.APPROVED) {
      if (!user.membershipId) {
        let sequence: number = ADMIN_CONFIG.MEMBERSHIP_ID_START_SEQUENCE;
        const lastUser = await User.findOne({
          membershipId: { $regex: /^vpmh-\d{4}-\d+$/i },
        }).sort({ membershipId: -1 });

        if (lastUser?.membershipId) {
          const parts = lastUser.membershipId.split("-");
          const lastSeq = Number.parseInt(parts[parts.length - 1] ?? "", 10);
          if (!Number.isNaN(lastSeq)) {
            sequence = lastSeq + 1;
          }
        }

        const year = new Date().getFullYear();
        user.membershipId = `${ADMIN_CONFIG.MEMBERSHIP_ID_PREFIX}${year}-${sequence}`;
      }

      user.issueDate = new Date();
      const expiry = new Date();
      expiry.setFullYear(
        expiry.getFullYear() + ADMIN_CONFIG.MEMBERSHIP_VALIDITY_YEARS,
      );
      user.expiryDate = expiry;
    }

    await user.save();

    if (status === APPROVAL_STATUS.APPROVED) {
      try {
        const { memberCard, pdfBuffer } =
          await cardStorageHelper.generateAndStoreMemberCard(user);

        try {
          await sendCardEmail(user.email, user.name, pdfBuffer);
          memberCard.emailSendStatus = MEMBER_CARD_EMAIL_STATUS.SENT;
          memberCard.emailSentAt = new Date();
          await memberCard.save();
        } catch (emailErr: unknown) {
          memberCard.emailSendStatus = MEMBER_CARD_EMAIL_STATUS.FAILED;
          memberCard.emailLastError = (emailErr as Error).message;
          await memberCard.save();
          console.error(
            "❌ Email failed during I-Card generation, but DB state is safe:",
            emailErr,
          );
        }
      } catch (cardErr) {
        console.error(
          "❌ I-Card generation failed, but member approval is safe:",
          cardErr,
        );
      }
    }

    const newValue = {
      approvalStatus: user.approvalStatus,
      membershipRejectionReason: user.membershipRejectionReason,
    };

    await auditHelper.logAdminAction(
      adminUser,
      `MEMBERSHIP_${status.toUpperCase()}`,
      user._id,
      {
        membershipId: user.membershipId,
        expiryDate: user.expiryDate,
      },
      oldValue,
      newValue,
    );

    if (status === APPROVAL_STATUS.APPROVED) {
      const memberCard = await MemberCard.findOne({ userId: user._id }).lean();
      return toSanitizedUserDTO(user, memberCard ?? undefined);
    }

    return toSanitizedUserDTO(user);
  },

  async resetMemberPassword(
    adminUser: IUserDocument,
    id: string,
  ): Promise<void> {
    assertValidObjectId(id);

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const newPassword = crypto
      .randomBytes(ADMIN_CONFIG.TEMP_PASSWORD_BYTES)
      .toString("hex");
    const salt = await bcrypt.genSalt(ADMIN_CONFIG.BCRYPT_SALT_ROUNDS);
    user.password = await bcrypt.hash(newPassword, salt);
    user.passwordVersion = (user.passwordVersion ?? 0) + 1;
    await user.save();

    await sessionHelper.revokeUserSessions(id);

    await auditHelper.logAdminAction(adminUser, "PASSWORD_RESET", user._id, {});

    try {
      await emailProvider.sendMail({
        from: envConfig.FROM_EMAIL,
        to: user.email,
        ...buildAdminPasswordResetEmail({ name: user.name, newPassword }),
      });
    } catch (err) {
      console.error("❌ Email failed during password reset:", err);
    }
  },

  async forceEmailVerification(
    adminUser: IUserDocument,
    id: string,
  ): Promise<void> {
    assertValidObjectId(id);

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const oldValue = { isEmailVerified: user.isEmailVerified };
    user.isEmailVerified = false;
    const newValue = { isEmailVerified: user.isEmailVerified };

    await user.save();
    await auditHelper.logAdminAction(
      adminUser,
      "FORCE_EMAIL_VERIFICATION",
      user._id,
      {},
      oldValue,
      newValue,
    );
  },

  async updateAccountStatus(
    adminUser: IUserDocument,
    id: string,
    status: AccountStatus,
  ): Promise<SanitizedUserDTO> {
    assertValidObjectId(id);

    if (
      status !== ACCOUNT_STATUS.ACTIVE &&
      status !== ACCOUNT_STATUS.DEACTIVATED &&
      status !== ACCOUNT_STATUS.BLOCKED
    ) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_ACCOUNT_STATUS,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const oldValue = { accountStatus: user.accountStatus };
    user.accountStatus = status;
    const newValue = { accountStatus: user.accountStatus };

    await user.save();
    if (status !== ACCOUNT_STATUS.ACTIVE) {
      await sessionHelper.revokeUserSessions(id);
    }
    await auditHelper.logAdminAction(
      adminUser,
      `ACCOUNT_STATUS_${status.toUpperCase()}`,
      user._id,
      {},
      oldValue,
      newValue,
    );

    return toSanitizedUserDTO(user);
  },
};

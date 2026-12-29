import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { MemberCard } from "@/db/models/member-card";
import { User, type IUserDocument } from "@/db/models/user";
import { APPROVAL_STATUS, PAYMENT_STATUS } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { escapeRegExp } from "@/helpers/common";
import { sendCardEmail } from "@/modules/member/helpers/card-email.helper";
import { generateCardPDF } from "@/modules/member/helpers/card-generator.helper";
import { coordinatorHelper } from "@/modules/member/helpers/coordinator.helper";
import { MEMBER_RESPONSE_MESSAGES } from "@/modules/member/utils/member.constant";
import { toVerifiedMemberDTO } from "@/modules/member/utils/member.dto";
import type { VerifiedMemberDTO } from "@/modules/member/utils/member.types";

/**
 * Member module front-door helper.
 * Controllers must import only `memberHelper` from `helpers/member.helper`.
 */
export const memberHelper = {
  async getPublicMembers(): Promise<IUserDocument[]> {
    return User.find({
      paymentStatus: PAYMENT_STATUS.PAID,
      approvalStatus: APPROVAL_STATUS.APPROVED,
    }).select(
      "name photo organization state city membershipId approvalStatus designation",
    );
  },

  async verifyMembershipId(membershipId: string): Promise<VerifiedMemberDTO> {
    const member = await User.findOne({
      membershipId,
      approvalStatus: APPROVAL_STATUS.APPROVED,
    })
      .select(
        "name photo organization state city membershipId approvalStatus designation issueDate expiryDate",
      )
      .lean();

    if (!member) {
      throw new AppError(
        MEMBER_RESPONSE_MESSAGES.VERIFICATION_FAILED,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const memberCard = await MemberCard.findOne({ userId: member._id }).lean();
    return toVerifiedMemberDTO(member, memberCard);
  },

  async getMemberStatus(emailOrPhone: string): Promise<IUserDocument> {
    const cleanInput = emailOrPhone.trim();
    const user = await User.findOne({
      $or: [
        { email: { $regex: new RegExp(`^${escapeRegExp(cleanInput)}$`, "i") } },
        { phone: cleanInput },
      ],
    }).select(
      "name photo organization state city designation paymentStatus approvalStatus membershipId issueDate expiryDate",
    );

    if (!user) {
      throw new AppError(
        MEMBER_RESPONSE_MESSAGES.REGISTRATION_PROFILE_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    return user;
  },

  getCoordinatorDashboard:
    coordinatorHelper.getDashboard.bind(coordinatorHelper),
  generateCardPDF,
  sendCardEmail,
};

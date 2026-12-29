import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { MemberCard } from "@/db/models/member-card";
import { User, type IUserDocument } from "@/db/models/user";
import { APPROVAL_STATUS, PAYMENT_STATUS } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { escapeRegExp } from "@/helpers/common";
import {
  buildPaginatedResponse,
  type PaginatedResponseData,
} from "@/helpers/pagination";
import {
  createFacetPipeline,
  type FacetPageResult,
} from "@/helpers/query";
import { sendCardEmail } from "@/modules/member/helpers/card-email.helper";
import { generateCardPDF } from "@/modules/member/helpers/card-generator.helper";
import { coordinatorHelper } from "@/modules/member/helpers/coordinator.helper";
import { MEMBER_RESPONSE_MESSAGES } from "@/modules/member/utils/member.constant";
import {
  toPublicMemberListDTO,
  toVerifiedMemberDTO,
} from "@/modules/member/utils/member.dto";
import type {
  GetPublicMembersQuery,
  PublicMemberDTO,
  VerifiedMemberDTO,
} from "@/modules/member/utils/member.types";

/**
 * Member module front-door helper.
 * Controllers must import only `memberHelper` from `helpers/member.helper`.
 */
export const memberHelper = {
  async getPublicMembers(
    queryParams: GetPublicMembersQuery,
  ): Promise<PaginatedResponseData<PublicMemberDTO>> {
    const { page, pageSize, skips, search, org, state, city } = queryParams;

    const match: Record<string, unknown> = {
      paymentStatus: PAYMENT_STATUS.PAID,
      approvalStatus: APPROVAL_STATUS.APPROVED,
    };

    if (search) {
      const safe = escapeRegExp(search.trim());
      if (safe) {
        match.name = { $regex: safe, $options: "i" };
      }
    }
    if (org) {
      const safe = escapeRegExp(org.trim());
      if (safe) {
        match.organization = { $regex: safe, $options: "i" };
      }
    }
    if (state) {
      const safe = escapeRegExp(state.trim());
      if (safe) {
        match.state = { $regex: safe, $options: "i" };
      }
    }
    if (city) {
      const safe = escapeRegExp(city.trim());
      if (safe) {
        match.city = { $regex: safe, $options: "i" };
      }
    }

    const facetResult = await User.aggregate<FacetPageResult<IUserDocument>>([
      { $match: match },
      { $sort: { createdAt: -1, _id: -1 } },
      {
        $project: {
          name: 1,
          photo: 1,
          organization: 1,
          state: 1,
          city: 1,
          membershipId: 1,
          approvalStatus: 1,
          designation: 1,
        },
      },
      ...createFacetPipeline(page, skips, pageSize),
    ]);

    const firstPage = facetResult[0];
    const items = firstPage?.items ?? [];
    const total = firstPage?.total ?? 0;

    return buildPaginatedResponse(
      toPublicMemberListDTO(items),
      total,
      page,
      pageSize,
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

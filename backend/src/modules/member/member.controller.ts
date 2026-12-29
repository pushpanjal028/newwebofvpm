import type { Request } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { memberHelper } from "@/modules/member/helpers/member.helper";
import { MEMBER_RESPONSE_MESSAGES } from "@/modules/member/utils/member.constant";
import {
  toCoordinatorDashboardDTO,
  toMemberStatusDTO,
  toPublicMemberListDTO,
} from "@/modules/member/utils/member.dto";
import type { TMemberController } from "@/modules/member/utils/member.types";

function getAuthenticatedUserId(req: Request): string {
  const userId = req.user?._id?.toString();
  if (!userId) {
    throw new AppError(
      MEMBER_RESPONSE_MESSAGES.UNAUTHORIZED_USER,
      httpStatus.UNAUTHORIZED,
      ERROR_CODES.UNAUTHORIZED,
    );
  }
  return userId;
}

export class MemberController {
  public getPublicMembers: TMemberController["getPublicMembers"] = async (
    _req,
    res,
  ) => {
    const members = await memberHelper.getPublicMembers();

    return SuccessResponse(res, httpStatus.OK, {
      message: MEMBER_RESPONSE_MESSAGES.PUBLIC_MEMBERS_FETCHED,
      data: toPublicMemberListDTO(members),
    });
  };

  public verifyMembershipId: TMemberController["verifyMembershipId"] = async (
    req,
    res,
  ) => {
    const member = await memberHelper.verifyMembershipId(
      req.params.membershipId,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: MEMBER_RESPONSE_MESSAGES.MEMBERSHIP_VERIFIED,
      data: member,
    });
  };

  public getMemberStatus: TMemberController["getMemberStatus"] = async (
    req,
    res,
  ) => {
    const user = await memberHelper.getMemberStatus(req.params.emailOrPhone);

    return SuccessResponse(res, httpStatus.OK, {
      message: MEMBER_RESPONSE_MESSAGES.MEMBER_STATUS_FETCHED,
      data: toMemberStatusDTO(user),
    });
  };

  public getCoordinatorDashboard: TMemberController["getCoordinatorDashboard"] =
    async (req, res) => {
      const coordinatorId = getAuthenticatedUserId(req);
      const dashboard =
        await memberHelper.getCoordinatorDashboard(coordinatorId);

      return SuccessResponse(res, httpStatus.OK, {
        message: MEMBER_RESPONSE_MESSAGES.COORDINATOR_DASHBOARD_FETCHED,
        data: toCoordinatorDashboardDTO(dashboard),
      });
    };
}

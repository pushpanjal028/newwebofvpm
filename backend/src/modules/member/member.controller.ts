import type { Request } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { parsePaginationParams } from "@/helpers/query";
import { memberHelper } from "@/modules/member/helpers/member.helper";
import { MEMBER_RESPONSE_MESSAGES } from "@/modules/member/utils/member.constant";
import {
  toCoordinatorDashboardDTO,
  toMemberStatusDTO,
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
    req,
    res,
  ) => {
    const { page, pageSize, skips } = parsePaginationParams(
      req.query.page,
      req.query.pageSize ?? req.query.limit,
    );
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const org = typeof req.query.org === "string" ? req.query.org : undefined;
    const state =
      typeof req.query.state === "string" ? req.query.state : undefined;
    const city =
      typeof req.query.city === "string" ? req.query.city : undefined;

    const result = await memberHelper.getPublicMembers({
      page,
      pageSize,
      skips,
      search,
      org,
      state,
      city,
    });

    return SuccessResponse(res, httpStatus.OK, {
      message: MEMBER_RESPONSE_MESSAGES.PUBLIC_MEMBERS_FETCHED,
      data: result,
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

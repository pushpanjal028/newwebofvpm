import type { Request } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import type { IUserDocument } from "@/db/models/user";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { parsePaginationParams } from "@/helpers/query";
import { adminHelper } from "@/modules/admin/helpers/admin.helper";
import {
  ADMIN_CONFIG,
  ADMIN_RESPONSE_MESSAGES,
} from "@/modules/admin/utils/admin.constant";
import type { TAdminController } from "@/modules/admin/utils/admin.types";

function getAuthenticatedAdmin(req: Request): IUserDocument {
  if (!req.user || !req.user.isAdmin) {
    throw new AppError(
      ADMIN_RESPONSE_MESSAGES.UNAUTHORIZED_ADMIN,
      httpStatus.FORBIDDEN,
      ERROR_CODES.FORBIDDEN,
    );
  }
  return req.user;
}

export class AdminController {
  // ===========================================================================
  // Dashboard & Analytics
  // ===========================================================================

  public getAdminStats: TAdminController["getAdminStats"] = async (
    _req,
    res,
  ) => {
    const stats = await adminHelper.getAdminStats();

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.STATS_FETCHED,
      data: stats,
    });
  };

  public getAnalytics: TAdminController["getAnalytics"] = async (_req, res) => {
    const analytics = await adminHelper.getAnalytics();

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.ANALYTICS_FETCHED,
      data: analytics,
    });
  };

  public getMembers: TAdminController["getMembers"] = async (req, res) => {
    const { page, pageSize, skips } = parsePaginationParams(
      req.query.page,
      req.query.pageSize ?? req.query.limit,
      ADMIN_CONFIG.DEFAULT_LIMIT,
    );
    const search = typeof req.query.search === "string" ? req.query.search : "";
    const paymentStatus =
      typeof req.query.paymentStatus === "string"
        ? req.query.paymentStatus
        : "";
    const approvalStatus =
      typeof req.query.approvalStatus === "string"
        ? req.query.approvalStatus
        : "";

    const result = await adminHelper.getMembers({
      page,
      pageSize,
      skips,
      search,
      paymentStatus,
      approvalStatus,
    });

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.MEMBERS_FETCHED,
      data: result,
    });
  };

  public getAuditLogs: TAdminController["getAuditLogs"] = async (req, res) => {
    const { page, pageSize, skips } = parsePaginationParams(
      req.query.page,
      req.query.pageSize ?? req.query.limit,
      ADMIN_CONFIG.DEFAULT_LIMIT,
    );

    const result = await adminHelper.getAuditLogs({ page, pageSize, skips });

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.AUDIT_LOGS_FETCHED,
      data: result,
    });
  };

  public bulkPrintCards: TAdminController["bulkPrintCards"] = async (
    req,
    res,
  ) => {
    const pdfBuffer = await adminHelper.bulkPrintCards(req.body.userIds);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=bulk_id_cards.pdf",
    );
    return res.send(pdfBuffer);
  };

  // ===========================================================================
  // Admin Management
  // ===========================================================================

  public getAdmins: TAdminController["getAdmins"] = async (_req, res) => {
    const admins = await adminHelper.getAdmins();

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.ADMINS_FETCHED,
      data: admins,
    });
  };

  public createAdmin: TAdminController["createAdmin"] = async (req, res) => {
    const adminUser = getAuthenticatedAdmin(req);
    const admin = await adminHelper.createAdmin(adminUser, req.body);

    return SuccessResponse(res, httpStatus.CREATED, {
      message: ADMIN_RESPONSE_MESSAGES.ADMIN_CREATED,
      data: { admin },
    });
  };

  public updateAdminRole: TAdminController["updateAdminRole"] = async (
    req,
    res,
  ) => {
    const adminUser = getAuthenticatedAdmin(req);
    await adminHelper.updateAdminRole(adminUser, req.params.id, req.body.role);

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.ADMIN_ROLE_UPDATED,
    });
  };

  public deleteAdmin: TAdminController["deleteAdmin"] = async (req, res) => {
    const adminUser = getAuthenticatedAdmin(req);
    await adminHelper.deleteAdmin(adminUser, req.params.id);

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.ADMIN_DELETED,
    });
  };

  // ===========================================================================
  // Member Actions & Account Controls
  // ===========================================================================

  public updateMemberDetails: TAdminController["updateMemberDetails"] = async (
    req,
    res,
  ) => {
    const adminUser = getAuthenticatedAdmin(req);
    const user = await adminHelper.updateMemberDetails(
      adminUser,
      req.params.id,
      req.body,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.MEMBER_UPDATED,
      data: { user },
    });
  };

  public deleteMemberApplication: TAdminController["deleteMemberApplication"] =
    async (req, res) => {
      const adminUser = getAuthenticatedAdmin(req);
      await adminHelper.deleteMemberApplication(adminUser, req.params.id);

      return SuccessResponse(res, httpStatus.OK, {
        message: ADMIN_RESPONSE_MESSAGES.MEMBER_DELETED,
      });
    };

  public verifyPayment: TAdminController["verifyPayment"] = async (
    req,
    res,
  ) => {
    const adminUser = getAuthenticatedAdmin(req);
    const user = await adminHelper.verifyPayment(
      adminUser,
      req.params.id,
      req.body,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.PAYMENT_VERIFIED(req.body.status),
      data: { user },
    });
  };

  public verifyMembership: TAdminController["verifyMembership"] = async (
    req,
    res,
  ) => {
    const adminUser = getAuthenticatedAdmin(req);
    const user = await adminHelper.verifyMembership(
      adminUser,
      req.params.id,
      req.body,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.MEMBERSHIP_VERIFIED(req.body.status),
      data: { user },
    });
  };

  public resetMemberPassword: TAdminController["resetMemberPassword"] = async (
    req,
    res,
  ) => {
    const adminUser = getAuthenticatedAdmin(req);
    await adminHelper.resetMemberPassword(adminUser, req.params.id);

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.PASSWORD_RESET_SUCCESS,
    });
  };

  public forceEmailVerification: TAdminController["forceEmailVerification"] =
    async (req, res) => {
      const adminUser = getAuthenticatedAdmin(req);
      await adminHelper.forceEmailVerification(adminUser, req.params.id);

      return SuccessResponse(res, httpStatus.OK, {
        message: ADMIN_RESPONSE_MESSAGES.EMAIL_VERIFICATION_RESET,
      });
    };

  public updateAccountStatus: TAdminController["updateAccountStatus"] = async (
    req,
    res,
  ) => {
    const adminUser = getAuthenticatedAdmin(req);
    const user = await adminHelper.updateAccountStatus(
      adminUser,
      req.params.id,
      req.body.status,
    );

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.ACCOUNT_STATUS_UPDATED(req.body.status),
      data: { user },
    });
  };

  // ===========================================================================
  // Cashbacks
  // ===========================================================================

  public getCashbacks: TAdminController["getCashbacks"] = async (req, res) => {
    const { page, pageSize, skips } = parsePaginationParams(
      req.query.page,
      req.query.pageSize ?? req.query.limit,
    );
    const status =
      typeof req.query.status === "string" ? req.query.status.trim() : "";

    const cashbacks = await adminHelper.getCashbacks({
      page,
      pageSize,
      skips,
      ...(status ? { status } : {}),
    });

    return SuccessResponse(res, httpStatus.OK, {
      message: ADMIN_RESPONSE_MESSAGES.CASHBACKS_FETCHED,
      data: cashbacks,
    });
  };

  public updateCashbackStatus: TAdminController["updateCashbackStatus"] =
    async (req, res) => {
      const adminUser = getAuthenticatedAdmin(req);
      const cashback = await adminHelper.updateCashbackStatus(
        adminUser,
        req.params.id,
        req.body,
      );

      return SuccessResponse(res, httpStatus.OK, {
        message: ADMIN_RESPONSE_MESSAGES.CASHBACK_STATUS_UPDATED(
          req.body.status,
        ),
        data: { cashback },
      });
    };
}

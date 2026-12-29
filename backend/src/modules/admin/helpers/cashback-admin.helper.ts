import httpStatus from "http-status";
import mongoose from "mongoose";
import { ERROR_CODES } from "@/constants/error-codes";
import { Cashback, type ICashbackDocument } from "@/db/models/cashback";
import { PaymentDetails } from "@/db/models/payment-details";
import { Referral } from "@/db/models/referral";
import type { IUserDocument } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import { buildPaginatedResponse } from "@/helpers/pagination";
import {
  createFacetPipeline,
  type FacetPageResult,
} from "@/helpers/query";
import { auditHelper } from "@/modules/admin/helpers/audit.helper";
import {
  ADMIN_RESPONSE_MESSAGES,
  VALID_CASHBACK_TRANSITIONS,
} from "@/modules/admin/utils/admin.constant";
import {
  CASHBACK_STATUS,
  REFERRAL_STATUS,
  type ApprovalStatus,
} from "@/modules/admin/utils/admin.enum";
import type {
  AdminCashbacksPageDTO,
  AdminCashbackWithDetailsDTO,
  CashbackReferredMemberDTO,
  GetAdminCashbacksQuery,
  UpdateCashbackStatusBody,
} from "@/modules/admin/utils/admin.types";

interface PopulatedCoordinator {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  coordinatorCode?: string;
}

interface PopulatedReferredUser {
  _id: mongoose.Types.ObjectId;
  name?: string;
  email?: string;
  phone?: string;
  membershipId?: string;
  approvalStatus?: ApprovalStatus;
}

export const cashbackAdminHelper = {
  async getCashbacks(
    params: GetAdminCashbacksQuery,
  ): Promise<AdminCashbacksPageDTO> {
    const { page, pageSize, skips, status } = params;
    const matchStage = status ? [{ $match: { status } }] : [];

    const facetResult = await Cashback.aggregate<
      FacetPageResult<ICashbackDocument>
    >([
      ...matchStage,
      { $sort: { createdAt: -1, _id: -1 } },
      ...createFacetPipeline(page, skips, pageSize),
    ]);

    const firstPage = facetResult[0];
    const rawItems = firstPage?.items ?? [];
    const total = firstPage?.total ?? 0;

    const populatedCashbacks =
      rawItems.length > 0
        ? await Cashback.populate<{
            coordinatorId: PopulatedCoordinator | null;
          }>(rawItems, {
            path: "coordinatorId",
            select: "name email phone coordinatorCode",
          })
        : [];

    const enrichedCashbacks: AdminCashbackWithDetailsDTO[] = await Promise.all(
      populatedCashbacks.map(async (cashback) => {
        let paymentDetails = null;
        let referredMembers: CashbackReferredMemberDTO[] = [];

        if (cashback.coordinatorId?._id) {
          const [details, referrals] = await Promise.all([
            PaymentDetails.findOne({
              userId: cashback.coordinatorId._id,
            }).lean(),
            Referral.find({
              coordinatorId: cashback.coordinatorId._id,
              status: REFERRAL_STATUS.ELIGIBLE,
              createdAt: { $lte: cashback.createdAt },
            })
              .populate<{
                referredUserId: PopulatedReferredUser | null;
              }>(
                "referredUserId",
                "name email phone membershipId approvalStatus",
              )
              .sort({ createdAt: -1 })
              .limit(cashback.threshold)
              .lean(),
          ]);

          paymentDetails = details;
          referredMembers = referrals.map((ref) => ({
            _id: ref.referredUserId?._id,
            name: ref.referredUserId?.name,
            email: ref.referredUserId?.email,
            phone: ref.referredUserId?.phone,
            membershipId: ref.referredUserId?.membershipId,
            approvalStatus: ref.referredUserId?.approvalStatus,
            date: ref.createdAt,
          }));
        }

        return {
          ...cashback,
          paymentDetails,
          referredMembers,
        };
      }),
    );

    return buildPaginatedResponse(enrichedCashbacks, total, page, pageSize);
  },

  async updateCashbackStatus(
    adminUser: IUserDocument,
    id: string,
    input: UpdateCashbackStatusBody,
  ): Promise<ICashbackDocument> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_CASHBACK_ID,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const {
      status,
      rejectionReason,
      paymentMethod,
      transactionId,
      adminNotes,
    } = input;

    const cashback = await Cashback.findById(id);
    if (!cashback) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.CASHBACK_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const allowedNext = VALID_CASHBACK_TRANSITIONS[cashback.status] ?? [];
    if (!allowedNext.includes(status)) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_CASHBACK_TRANSITION(
          cashback.status,
          status,
        ),
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    if (status === CASHBACK_STATUS.REJECTED && !rejectionReason) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.CASHBACK_REJECTION_REASON_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    if (status === CASHBACK_STATUS.PAID && (!paymentMethod || !transactionId)) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.CASHBACK_PAYMENT_DETAILS_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    cashback.status = status;

    if (status === CASHBACK_STATUS.PROCESSING) {
      cashback.approvedBy = adminUser._id;
      cashback.approvedAt = new Date();
    } else if (status === CASHBACK_STATUS.PAID) {
      cashback.paidAt = new Date();
      cashback.processedAt = new Date();
      cashback.paymentMethod = paymentMethod;
      cashback.transactionId = transactionId;
      if (!cashback.approvedBy) {
        cashback.approvedBy = adminUser._id;
        cashback.approvedAt = new Date();
      }
    } else if (status === CASHBACK_STATUS.REJECTED) {
      cashback.rejectedBy = adminUser._id;
      cashback.rejectedAt = new Date();
      cashback.rejectionReason = rejectionReason;
    }

    if (adminNotes) {
      cashback.adminNotes = adminNotes;
    }

    await cashback.save();

    await auditHelper.logAdminAction(
      adminUser,
      `CASHBACK_${status.toUpperCase()}`,
      cashback.coordinatorId,
      {
        cashbackId: cashback._id,
        amount: cashback.grossAmount,
        netAmount: cashback.netAmount,
      },
    );

    return cashback;
  },
};

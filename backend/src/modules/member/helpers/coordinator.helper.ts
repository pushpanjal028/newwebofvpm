import crypto from "node:crypto";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { Cashback } from "@/db/models/cashback";
import { Referral } from "@/db/models/referral";
import { RewardConfig } from "@/db/models/reward-config";
import { User } from "@/db/models/user";
import { REFERRAL_STATUS } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import {
  MEMBER_CONFIG,
  MEMBER_RESPONSE_MESSAGES,
} from "@/modules/member/utils/member.constant";
import type {
  CoordinatorDashboardData,
  ReferralHistoryItemDTO,
} from "@/modules/member/utils/member.types";

async function ensureCoordinatorCode(
  coordinatorId: string,
  existingCode?: string,
): Promise<string | undefined> {
  if (existingCode) {
    return existingCode;
  }

  let attempts = 0;
  while (attempts < MEMBER_CONFIG.COORDINATOR_CODE_MAX_ATTEMPTS) {
    attempts++;
    const newCode = `${MEMBER_CONFIG.COORDINATOR_CODE_PREFIX}${crypto
      .randomBytes(MEMBER_CONFIG.COORDINATOR_CODE_BYTES)
      .toString("hex")
      .toUpperCase()}`;

    try {
      const result = await User.updateOne(
        {
          _id: coordinatorId,
          $or: [
            { coordinatorCode: { $exists: false } },
            { coordinatorCode: null },
            { coordinatorCode: "" },
          ],
        },
        { $set: { coordinatorCode: newCode } },
      );

      if (result.modifiedCount > 0) {
        return newCode;
      }

      const refreshed =
        await User.findById(coordinatorId).select("coordinatorCode");
      return refreshed?.coordinatorCode;
    } catch (error: unknown) {
      const mongoErr = error as { code?: number };
      if (mongoErr?.code !== 11000) {
        throw error;
      }
    }
  }

  return existingCode;
}

export const coordinatorHelper = {
  async getDashboard(coordinatorId: string): Promise<CoordinatorDashboardData> {
    const coordinator =
      await User.findById(coordinatorId).select("coordinatorCode");
    if (!coordinator) {
      throw new AppError(
        MEMBER_RESPONSE_MESSAGES.COORDINATOR_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const coordinatorCode = await ensureCoordinatorCode(
      coordinatorId,
      coordinator.coordinatorCode,
    );

    const referrals = await Referral.find({ coordinatorId })
      .populate<{
        referredUserId: { name?: string } | null;
      }>("referredUserId", "name createdAt")
      .sort({ createdAt: -1 });

    let totalReferrals = 0;
    let pendingReferrals = 0;
    let eligibleReferrals = 0;

    const history: ReferralHistoryItemDTO[] = referrals.map((ref) => {
      totalReferrals++;
      if (ref.status === REFERRAL_STATUS.ELIGIBLE) {
        eligibleReferrals++;
      } else {
        pendingReferrals++;
      }

      return {
        memberName: ref.referredUserId?.name || "Unknown Member",
        date: ref.createdAt,
        status: ref.status,
      };
    });

    const config = await RewardConfig.findOne({ active: true });
    const threshold =
      config?.requiredReferrals ?? MEMBER_CONFIG.DEFAULT_REQUIRED_REFERRALS;
    const cashbackAmount =
      config?.grossCashback ?? MEMBER_CONFIG.DEFAULT_GROSS_CASHBACK;
    const processingFee =
      config?.processingFee ?? MEMBER_CONFIG.DEFAULT_PROCESSING_FEE;
    const progress = Math.min(
      ((eligibleReferrals % threshold) / threshold) * 100,
      100,
    );

    const cashbacks = await Cashback.find({ coordinatorId }).sort({
      createdAt: -1,
    });

    return {
      coordinatorCode,
      totalReferrals,
      pendingReferrals,
      eligibleReferrals,
      threshold,
      cashbackAmount,
      processingFee,
      progress,
      history,
      cashbacks,
    };
  },
};

import type { Types } from "mongoose";
import { envConfig } from "@/config/env";
import { Cashback } from "@/db/models/cashback";
import { Referral } from "@/db/models/referral";
import { RewardConfig } from "@/db/models/reward-config";
import { User } from "@/db/models/user";
import { runInTransaction } from "@/db/transaction";
import { ADMIN_CONFIG } from "@/modules/admin/utils/admin.constant";
import {
  ADMIN_REFERRAL_EMAIL_TYPE,
  CASHBACK_STATUS,
  PAYMENT_STATUS,
  REFERRAL_STATUS,
} from "@/modules/admin/utils/admin.enum";
import {
  buildCashbackEarnedEmail,
  buildReferralCountedEmail,
} from "@/modules/admin/utils/admin.template";
import type { ReferralHookEmailData } from "@/modules/admin/utils/admin.types";
import { emailProvider } from "@/providers/email";

export async function processReferralEligibilityHook(
  userId: Types.ObjectId,
): Promise<void> {
  let emailData: ReferralHookEmailData | null = null;

  try {
    emailData = await runInTransaction(async (session) => {
      const referralUpdateResult = await Referral.updateOne(
        { referredUserId: userId, status: REFERRAL_STATUS.PENDING },
        {
          $set: {
            status: REFERRAL_STATUS.ELIGIBLE,
            paymentStatus: PAYMENT_STATUS.PAID,
            eligibleAt: new Date(),
          },
        },
        { session },
      );

      if (referralUpdateResult.modifiedCount !== 1) {
        return null;
      }

      const referral = await Referral.findOne({
        referredUserId: userId,
        status: REFERRAL_STATUS.ELIGIBLE,
      }).session(session);

      if (!referral) {
        return null;
      }

      const coordinatorId = referral.coordinatorId;
      const [coordinator, eligibleCount, config] = await Promise.all([
        User.findById(coordinatorId).session(session),
        Referral.countDocuments({
          coordinatorId,
          status: REFERRAL_STATUS.ELIGIBLE,
        }).session(session),
        RewardConfig.findOne({ active: true }).session(session),
      ]);

      const threshold =
        config?.requiredReferrals ?? ADMIN_CONFIG.DEFAULT_REQUIRED_REFERRALS;
      const grossCashback =
        config?.grossCashback ?? ADMIN_CONFIG.DEFAULT_GROSS_CASHBACK;
      const processingFee =
        config?.processingFee ?? ADMIN_CONFIG.DEFAULT_PROCESSING_FEE;

      const nextEmailData: ReferralHookEmailData = {
        type: ADMIN_REFERRAL_EMAIL_TYPE.REFERRAL_COUNTED,
        coordinatorEmail: coordinator?.email,
        coordinatorCode: coordinator?.coordinatorCode,
        eligibleCount,
        threshold,
        grossAmount: grossCashback,
        processingFee,
      };

      if (eligibleCount >= threshold) {
        const existingCashback = await Cashback.findOne({
          coordinatorId,
          threshold,
        }).session(session);

        if (!existingCashback) {
          const netPayable = grossCashback - processingFee;
          const cashback = new Cashback({
            coordinatorId,
            referralCount: eligibleCount,
            threshold,
            grossAmount: grossCashback,
            processingFee,
            netAmount: netPayable,
            status: CASHBACK_STATUS.ELIGIBLE,
          });

          try {
            await cashback.save({ session });
            nextEmailData.type = ADMIN_REFERRAL_EMAIL_TYPE.CASHBACK_EARNED;
            nextEmailData.amount = grossCashback;
            nextEmailData.netAmount = netPayable;
          } catch (error: unknown) {
            const mongoErr = error as { code?: number };
            if (mongoErr?.code === 11000) {
              console.warn(
                "Cashback duplicate key hit, skipping creation.",
                error,
              );
            } else {
              throw error;
            }
          }
        }
      }

      return nextEmailData;
    });
  } catch (error) {
    console.error(
      "❌ processReferralEligibilityHook aborted transaction:",
      error,
    );
    throw error;
  }

  if (emailData?.coordinatorEmail) {
    try {
      const content =
        emailData.type === ADMIN_REFERRAL_EMAIL_TYPE.CASHBACK_EARNED
          ? buildCashbackEarnedEmail({
              amount: emailData.amount ?? emailData.grossAmount,
              threshold: emailData.threshold,
              processingFee: emailData.processingFee,
              netAmount: emailData.netAmount ?? emailData.grossAmount,
            })
          : buildReferralCountedEmail({
              coordinatorCode: emailData.coordinatorCode,
              eligibleCount: emailData.eligibleCount,
              threshold: emailData.threshold,
              grossAmount: emailData.grossAmount,
            });

      await emailProvider.sendMail({
        from: envConfig.FROM_EMAIL,
        to: emailData.coordinatorEmail,
        ...content,
      });
    } catch (emailErr) {
      console.error(
        "❌ Email failed during referral hook, but DB state is safe:",
        emailErr,
      );
    }
  }
}

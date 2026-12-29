import type { Request } from "express";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { SuccessResponse } from "@/helpers/api-response";
import { AppError } from "@/helpers/app-error";
import { paymentDetailsHelper } from "@/modules/payment-details/helpers/payment-details.helper";
import { PAYMENT_DETAILS_RESPONSE_MESSAGES } from "@/modules/payment-details/utils/payment-details.constant";
import { toPaymentDetailsDTO } from "@/modules/payment-details/utils/payment-details.dto";
import type { TPaymentDetailsController } from "@/modules/payment-details/utils/payment-details.types";

function getAuthenticatedUserId(req: Request): string {
  const userId = req.user?._id?.toString();
  if (!userId) {
    throw new AppError(
      PAYMENT_DETAILS_RESPONSE_MESSAGES.UNAUTHORIZED_USER,
      httpStatus.UNAUTHORIZED,
      ERROR_CODES.UNAUTHORIZED,
    );
  }
  return userId;
}

export class PaymentDetailsController {
  public getPaymentDetails: TPaymentDetailsController["getPaymentDetails"] =
    async (req, res) => {
      const userId = getAuthenticatedUserId(req);
      const details =
        await paymentDetailsHelper.getOrCreatePaymentDetails(userId);

      return SuccessResponse(res, httpStatus.OK, {
        message: PAYMENT_DETAILS_RESPONSE_MESSAGES.DETAILS_FETCHED,
        data: toPaymentDetailsDTO(details),
      });
    };

  public updatePaymentDetails: TPaymentDetailsController["updatePaymentDetails"] =
    async (req, res) => {
      const userId = getAuthenticatedUserId(req);
      const details = await paymentDetailsHelper.updatePaymentDetails(
        userId,
        req.body,
      );

      return SuccessResponse(res, httpStatus.OK, {
        message: PAYMENT_DETAILS_RESPONSE_MESSAGES.DETAILS_UPDATED,
        data: {
          details: toPaymentDetailsDTO(details),
        },
      });
    };
}

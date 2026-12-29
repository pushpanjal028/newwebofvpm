import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { PaymentAttempt } from "@/db/models/payment-attempt";
import { User, type IUserDocument } from "@/db/models/user";
import { PAYMENT_STATUS } from "@/enums/common.enum";
import { AppError } from "@/helpers/app-error";
import { escapeRegExp } from "@/helpers/common";
import { PAYMENT_RESPONSE_MESSAGES } from "@/modules/payment/utils/payment.constant";
import type { SubmitPaymentReceiptBody } from "@/modules/payment/utils/payment.types";

export const paymentHelper = {
  async submitReceipt(input: SubmitPaymentReceiptBody): Promise<IUserDocument> {
    const { emailOrPhone, transactionId, paymentScreenshot, paymentAttemptId } =
      input;

    const attempt = await PaymentAttempt.findOne({ paymentAttemptId });
    if (!attempt) {
      throw new AppError(
        PAYMENT_RESPONSE_MESSAGES.ATTEMPT_EXPIRED_OR_INVALID,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const isValidScreenshot = attempt.keys.some((key) =>
      paymentScreenshot.endsWith(key),
    );
    if (!isValidScreenshot) {
      throw new AppError(
        PAYMENT_RESPONSE_MESSAGES.INVALID_SCREENSHOT_SESSION,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const cleanInput = emailOrPhone.trim();
    const user = await User.findOne({
      $or: [
        { email: { $regex: new RegExp(`^${escapeRegExp(cleanInput)}$`, "i") } },
        { phone: cleanInput },
      ],
    });

    if (!user) {
      throw new AppError(
        PAYMENT_RESPONSE_MESSAGES.USER_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const duplicateTxn = await User.findOne({
      paymentReferenceId: transactionId,
      _id: { $ne: user._id },
    });
    if (duplicateTxn) {
      throw new AppError(
        PAYMENT_RESPONSE_MESSAGES.DUPLICATE_TRANSACTION_ID,
        httpStatus.CONFLICT,
        ERROR_CODES.CONFLICT,
      );
    }

    user.paymentReferenceId = transactionId;
    user.paymentScreenshot = paymentScreenshot;
    user.paymentStatus = PAYMENT_STATUS.VERIFICATION_PENDING;

    await user.save();
    return user;
  },
};

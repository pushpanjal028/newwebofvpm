import {
  PaymentDetails,
  type IPaymentDetailsDocument,
} from "@/db/models/payment-details";
import { PAYMENT_DETAILS_VERIFICATION_STATUS } from "@/enums/common.enum";
import type { UpdatePaymentDetailsBody } from "@/modules/payment-details/utils/payment-details.types";

export const paymentDetailsHelper = {
  async getOrCreatePaymentDetails(
    userId: string,
  ): Promise<IPaymentDetailsDocument> {
    let details = await PaymentDetails.findOne({ userId });
    if (!details) {
      details = new PaymentDetails({ userId });
      await details.save();
    }
    return details;
  },

  async updatePaymentDetails(
    userId: string,
    input: UpdatePaymentDetailsBody,
  ): Promise<IPaymentDetailsDocument> {
    let details = await PaymentDetails.findOne({ userId });
    if (!details) {
      details = new PaymentDetails({ userId });
    }

    if (input.accountHolderName !== undefined) {
      details.accountHolderName = input.accountHolderName;
    }
    if (input.bankName !== undefined) {
      details.bankName = input.bankName;
    }
    if (input.accountNumber !== undefined) {
      details.accountNumber = input.accountNumber;
    }
    if (input.IFSC !== undefined) {
      details.IFSC = input.IFSC;
    }
    if (input.UPI !== undefined) {
      details.UPI = input.UPI;
    }
    if (input.qrCodeReference !== undefined) {
      details.qrCodeReference = input.qrCodeReference;
    }

    // Whenever a user updates their payment details, mark for re-verification
    details.verificationStatus =
      PAYMENT_DETAILS_VERIFICATION_STATUS.NEEDS_UPDATE;

    await details.save();
    return details;
  },
};

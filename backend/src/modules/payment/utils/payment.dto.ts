import type { IUserDocument } from "@/db/models/user";
import type { PaymentReceiptDTO } from "@/modules/payment/utils/payment.types";

export const toPaymentReceiptDTO = (
  user: IUserDocument,
): PaymentReceiptDTO => ({
  userId: user._id.toString(),
  paymentReferenceId: user.paymentReferenceId ?? "",
  paymentScreenshot: user.paymentScreenshot ?? "",
  paymentStatus: user.paymentStatus,
});

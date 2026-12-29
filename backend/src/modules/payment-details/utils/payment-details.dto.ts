import type { IPaymentDetailsDocument } from "@/db/models/payment-details";
import type { PaymentDetailsDTO } from "@/modules/payment-details/utils/payment-details.types";

export const toPaymentDetailsDTO = (
  details: IPaymentDetailsDocument,
): PaymentDetailsDTO => ({
  id: details._id.toString(),
  _id: details._id.toString(),
  userId: details.userId.toString(),
  ...(details.accountHolderName !== undefined
    ? { accountHolderName: details.accountHolderName }
    : {}),
  ...(details.bankName !== undefined ? { bankName: details.bankName } : {}),
  ...(details.accountNumber !== undefined
    ? { accountNumber: details.accountNumber }
    : {}),
  ...(details.IFSC !== undefined ? { IFSC: details.IFSC } : {}),
  ...(details.UPI !== undefined ? { UPI: details.UPI } : {}),
  ...(details.qrCodeReference !== undefined
    ? { qrCodeReference: details.qrCodeReference }
    : {}),
  verificationStatus: details.verificationStatus,
  ...(details.verifiedBy ? { verifiedBy: details.verifiedBy.toString() } : {}),
  ...(details.verifiedAt !== undefined
    ? { verifiedAt: details.verifiedAt }
    : {}),
  createdAt: details.createdAt,
  updatedAt: details.updatedAt,
});

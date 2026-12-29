import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IPaymentDetailsDocument } from "@/db/models/payment-details";
import { PAYMENT_DETAILS_VERIFICATION_STATUS } from "@/enums/common.enum";
import { ObjectId } from "@/helpers/common";
import { toPaymentDetailsDTO } from "@/modules/payment-details/utils/payment-details.dto";
import { updatePaymentDetailsSchema } from "@/modules/payment-details/utils/payment-details.validation";

describe("payment-details.dto", () => {
  const detailsId = ObjectId("507f1f77bcf86cd799439021");
  const userId = ObjectId("507f1f77bcf86cd799439022");
  const verifierId = ObjectId("507f1f77bcf86cd799439023");
  const now = new Date("2026-12-29T11:00:00.000Z");

  const mockDetails = {
    _id: detailsId,
    userId,
    accountHolderName: "Aman Kumar",
    bankName: "State Bank of India",
    accountNumber: "1234567890",
    IFSC: "SBIN0001234",
    UPI: "aman@upi",
    qrCodeReference: "uploads/qr.png",
    verificationStatus: PAYMENT_DETAILS_VERIFICATION_STATUS.VERIFIED,
    verifiedBy: verifierId,
    verifiedAt: now,
    createdAt: now,
    updatedAt: now,
  } as unknown as IPaymentDetailsDocument;

  it("maps PaymentDetailsDTO with stringified ids", () => {
    const dto = toPaymentDetailsDTO(mockDetails);
    assert.deepEqual(dto, {
      id: "507f1f77bcf86cd799439021",
      _id: "507f1f77bcf86cd799439021",
      userId: "507f1f77bcf86cd799439022",
      accountHolderName: "Aman Kumar",
      bankName: "State Bank of India",
      accountNumber: "1234567890",
      IFSC: "SBIN0001234",
      UPI: "aman@upi",
      qrCodeReference: "uploads/qr.png",
      verificationStatus: PAYMENT_DETAILS_VERIFICATION_STATUS.VERIFIED,
      verifiedBy: "507f1f77bcf86cd799439023",
      verifiedAt: now,
      createdAt: now,
      updatedAt: now,
    });
  });

  it("omits undefined optional fields", () => {
    const dto = toPaymentDetailsDTO({
      _id: detailsId,
      userId,
      verificationStatus: PAYMENT_DETAILS_VERIFICATION_STATUS.NOT_ADDED,
      createdAt: now,
      updatedAt: now,
    } as unknown as IPaymentDetailsDocument);

    assert.equal("accountHolderName" in dto, false);
    assert.equal("verifiedBy" in dto, false);
    assert.equal(
      dto.verificationStatus,
      PAYMENT_DETAILS_VERIFICATION_STATUS.NOT_ADDED,
    );
  });
});

describe("payment-details.validation", () => {
  it("trims known fields and ignores extra confirmation fields", () => {
    const parsed = updatePaymentDetailsSchema.parse({
      accountHolderName: "  Aman Kumar  ",
      bankName: "  SBI ",
      accountNumber: " 123456 ",
      confirmAccountNumber: "123456",
      IFSC: " SBIN0001234 ",
      UPI: " aman@upi ",
      qrCodeReference: " uploads/qr.png ",
    });

    assert.deepEqual(parsed, {
      accountHolderName: "Aman Kumar",
      bankName: "SBI",
      accountNumber: "123456",
      IFSC: "SBIN0001234",
      UPI: "aman@upi",
      qrCodeReference: "uploads/qr.png",
    });
  });
});

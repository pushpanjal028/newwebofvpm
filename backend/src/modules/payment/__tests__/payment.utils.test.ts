import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IUserDocument } from "@/db/models/user";
import { PAYMENT_STATUS } from "@/enums/common.enum";
import { ObjectId } from "@/helpers/common";
import { toPaymentReceiptDTO } from "@/modules/payment/utils/payment.dto";
import { submitPaymentReceiptSchema } from "@/modules/payment/utils/payment.validation";

describe("payment.dto", () => {
  it("maps PaymentReceiptDTO cleanly", () => {
    const user = {
      _id: ObjectId("507f1f77bcf86cd799439031"),
      paymentReferenceId: "TXN-12345",
      paymentScreenshot: "temp/payment/pay-1/receipt.png",
      paymentStatus: PAYMENT_STATUS.VERIFICATION_PENDING,
    } as unknown as IUserDocument;

    assert.deepEqual(toPaymentReceiptDTO(user), {
      userId: "507f1f77bcf86cd799439031",
      paymentReferenceId: "TXN-12345",
      paymentScreenshot: "temp/payment/pay-1/receipt.png",
      paymentStatus: PAYMENT_STATUS.VERIFICATION_PENDING,
    });
  });
});

describe("payment.validation", () => {
  it("validates and trims payment receipt submission fields", () => {
    const parsed = submitPaymentReceiptSchema.parse({
      emailOrPhone: "  member@example.com ",
      transactionId: " TXN-999 ",
      paymentScreenshot: " temp/payment/att-1/ss.jpg ",
      paymentAttemptId: " att-1 ",
    });

    assert.deepEqual(parsed, {
      emailOrPhone: "member@example.com",
      transactionId: "TXN-999",
      paymentScreenshot: "temp/payment/att-1/ss.jpg",
      paymentAttemptId: "att-1",
    });
  });

  it("rejects missing required fields", () => {
    assert.throws(() =>
      submitPaymentReceiptSchema.parse({
        emailOrPhone: "",
        transactionId: "TXN-999",
        paymentScreenshot: "ss.jpg",
        paymentAttemptId: "att-1",
      }),
    );

    assert.throws(() =>
      submitPaymentReceiptSchema.parse({
        emailOrPhone: "member@example.com",
        transactionId: "TXN-999",
        paymentScreenshot: "   ",
        paymentAttemptId: "att-1",
      }),
    );
  });
});

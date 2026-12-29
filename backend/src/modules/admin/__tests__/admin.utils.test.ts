import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IMemberCard } from "@/db/models/member-card";
import type { IUserDocument } from "@/db/models/user";
import {
  ACCOUNT_STATUS,
  ADMIN_ROLE,
  APPROVAL_STATUS,
  CASHBACK_STATUS,
  PAYMENT_STATUS,
} from "@/enums/common.enum";
import { ObjectId } from "@/helpers/common";
import { VALID_CASHBACK_TRANSITIONS } from "@/modules/admin/utils/admin.constant";
import {
  toCreatedAdminDTO,
  toSanitizedUserDTO,
} from "@/modules/admin/utils/admin.dto";
import {
  buildAdminPasswordResetEmail,
  buildCashbackEarnedEmail,
  buildReferralCountedEmail,
} from "@/modules/admin/utils/admin.template";
import {
  bulkPrintCardsSchema,
  createAdminSchema,
  updateAccountStatusSchema,
  verifyMembershipSchema,
  verifyPaymentSchema,
} from "@/modules/admin/utils/admin.validation";

describe("admin.dto", () => {
  const userId = ObjectId("507f1f77bcf86cd799439051");

  const mockUser = {
    _id: userId,
    name: "Admin User",
    email: "admin@example.com",
    password: "hashed-password",
    isAdmin: true,
    adminRole: ADMIN_ROLE.VERIFICATION_ADMIN,
    accountStatus: ACCOUNT_STATUS.ACTIVE,
    paymentStatus: PAYMENT_STATUS.PAID,
    approvalStatus: APPROVAL_STATUS.APPROVED,
    authProvider: "local",
    membershipFee: 100,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as IUserDocument;

  it("strips password and attaches memberCard when provided", () => {
    const card = { cardNumber: "VPMH-2026-1001" } as unknown as IMemberCard;
    const dto = toSanitizedUserDTO(mockUser, card);

    assert.equal("password" in dto, false);
    assert.equal(dto.memberCard?.cardNumber, "VPMH-2026-1001");
  });

  it("maps CreatedAdminDTO", () => {
    const dto = toCreatedAdminDTO(mockUser);
    assert.deepEqual(dto, {
      id: "507f1f77bcf86cd799439051",
      email: "admin@example.com",
      role: ADMIN_ROLE.VERIFICATION_ADMIN,
    });
  });
});

describe("admin.template", () => {
  it("builds cashback, referral, and password reset email bodies", () => {
    const cashbackEmail = buildCashbackEarnedEmail({
      amount: 200,
      threshold: 10,
      processingFee: 0,
      netAmount: 200,
    });
    assert.ok(cashbackEmail.subject.includes("₹200"));
    assert.ok(cashbackEmail.text.includes("10 eligible referrals"));

    const referralEmail = buildReferralCountedEmail({
      coordinatorCode: "VPMH-ABC",
      eligibleCount: 3,
      threshold: 10,
      grossAmount: 200,
    });
    assert.ok(
      referralEmail.text.includes("Remaining to reach ₹200 cashback: 7"),
    );

    const resetEmail = buildAdminPasswordResetEmail({
      name: "Aman",
      newPassword: "temp-pass-123",
    });
    assert.ok(resetEmail.text.includes("temp-pass-123"));
  });
});

describe("admin.constant", () => {
  it("enforces valid cashback state transitions", () => {
    assert.ok(
      VALID_CASHBACK_TRANSITIONS[CASHBACK_STATUS.ELIGIBLE].includes(
        CASHBACK_STATUS.PAID,
      ),
    );
    assert.deepEqual(VALID_CASHBACK_TRANSITIONS[CASHBACK_STATUS.PAID], []);
    assert.deepEqual(VALID_CASHBACK_TRANSITIONS[CASHBACK_STATUS.REJECTED], []);
  });
});

describe("admin.validation", () => {
  it("validates verifyPayment, verifyMembership, account status, createAdmin, and bulkPrintCards", () => {
    assert.equal(
      verifyPaymentSchema.parse({ status: PAYMENT_STATUS.PAID }).status,
      PAYMENT_STATUS.PAID,
    );
    assert.throws(() => verifyPaymentSchema.parse({ status: "pending" }));

    assert.equal(
      verifyMembershipSchema.parse({ status: APPROVAL_STATUS.APPROVED }).status,
      APPROVAL_STATUS.APPROVED,
    );
    assert.throws(() => verifyMembershipSchema.parse({ status: "pending" }));

    assert.equal(
      updateAccountStatusSchema.parse({ status: ACCOUNT_STATUS.BLOCKED })
        .status,
      ACCOUNT_STATUS.BLOCKED,
    );
    assert.throws(() => updateAccountStatusSchema.parse({ status: "deleted" }));

    assert.equal(
      createAdminSchema.parse({
        email: " new@vpmh.in ",
        name: " New Admin ",
        role: ADMIN_ROLE.CONTENT_ADMIN,
        password: "secret",
      }).email,
      "new@vpmh.in",
    );

    assert.deepEqual(
      bulkPrintCardsSchema.parse({ userIds: [" user-1 "] }).userIds,
      ["user-1"],
    );
    assert.throws(() => bulkPrintCardsSchema.parse({ userIds: [] }));
  });
});

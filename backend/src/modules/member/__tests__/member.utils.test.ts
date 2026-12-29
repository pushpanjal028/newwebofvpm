import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ICashbackDocument } from "@/db/models/cashback";
import type { IMemberCard } from "@/db/models/member-card";
import type { IUserDocument } from "@/db/models/user";
import {
  APPROVAL_STATUS,
  CASHBACK_STATUS,
  PAYMENT_STATUS,
  REFERRAL_STATUS,
} from "@/enums/common.enum";
import { ObjectId } from "@/helpers/common";
import {
  toCoordinatorDashboardDTO,
  toMemberStatusDTO,
  toPublicMemberDTO,
  toVerifiedMemberDTO,
} from "@/modules/member/utils/member.dto";
import {
  buildMemberCardEmail,
  buildMemberIdCardHtml,
} from "@/modules/member/utils/member.template";
import {
  memberStatusParamsSchema,
  verifyMembershipParamsSchema,
} from "@/modules/member/utils/member.validation";

describe("member.dto", () => {
  const userId = ObjectId("507f1f77bcf86cd799439041");
  const coordinatorId = ObjectId("507f1f77bcf86cd799439042");
  const cashbackId = ObjectId("507f1f77bcf86cd799439043");
  const now = new Date("2026-12-29T12:00:00.000Z");

  const mockUser = {
    _id: userId,
    name: "Aman Reporter",
    photo: "uploads/photo.jpg",
    organization: "VPMH",
    state: "Uttar Pradesh",
    city: "Prayagraj",
    membershipId: "VPMH-2026-001",
    paymentStatus: PAYMENT_STATUS.PAID,
    approvalStatus: APPROVAL_STATUS.APPROVED,
    designation: "Bureau Chief",
    issueDate: now,
    expiryDate: now,
  } as unknown as IUserDocument;

  it("maps PublicMemberDTO and MemberStatusDTO", () => {
    const publicDto = toPublicMemberDTO(mockUser);
    assert.equal(publicDto._id, "507f1f77bcf86cd799439041");
    assert.equal(publicDto.membershipId, "VPMH-2026-001");

    const statusDto = toMemberStatusDTO(mockUser);
    assert.equal(statusDto.paymentStatus, PAYMENT_STATUS.PAID);
    assert.equal(statusDto.approvalStatus, APPROVAL_STATUS.APPROVED);
  });

  it("maps VerifiedMemberDTO with optional memberCard", () => {
    const card = { cardNumber: "VPMH-2026-001" } as unknown as IMemberCard;
    const withCard = toVerifiedMemberDTO(mockUser, card);
    assert.equal(withCard.memberCard?.cardNumber, "VPMH-2026-001");

    const withoutCard = toVerifiedMemberDTO(mockUser, null);
    assert.equal("memberCard" in withoutCard, false);
  });

  it("maps CoordinatorDashboardDTO with serialized cashback ids", () => {
    const mockCashback = {
      _id: cashbackId,
      coordinatorId,
      referralCount: 10,
      threshold: 10,
      grossAmount: 200,
      processingFee: 0,
      netAmount: 200,
      status: CASHBACK_STATUS.ELIGIBLE,
      eligibleAt: now,
      isHistorical: false,
      createdAt: now,
      updatedAt: now,
    } as unknown as ICashbackDocument;

    const dto = toCoordinatorDashboardDTO({
      coordinatorCode: "VPMH-ABC123",
      totalReferrals: 1,
      pendingReferrals: 0,
      eligibleReferrals: 1,
      threshold: 10,
      cashbackAmount: 200,
      processingFee: 0,
      progress: 10,
      history: [
        {
          memberName: "New Member",
          date: now,
          status: REFERRAL_STATUS.ELIGIBLE,
        },
      ],
      cashbacks: [mockCashback],
    });

    assert.equal(dto.coordinatorCode, "VPMH-ABC123");
    assert.equal(dto.cashbacks[0]?._id, "507f1f77bcf86cd799439043");
    assert.equal(dto.cashbacks[0]?.coordinatorId, "507f1f77bcf86cd799439042");
  });
});

describe("member.template", () => {
  it("builds member card email and HTML content", () => {
    const email = buildMemberCardEmail("Aman Reporter");
    assert.equal(email.subject, "VPMH Member I-Card");
    assert.ok(email.text.includes("Dear Aman Reporter"));

    const html = buildMemberIdCardHtml({
      membershipId: "VPMH-2026-001",
      nameHi: "अमन",
      designationHi: "रिपोर्टर",
      addressHi: "प्रयागराज, उत्तर प्रदेश",
      phone: "9999999999",
      logoBase64: "",
      photoBase64: "",
      sigBase64: "",
    });
    assert.ok(html.includes("vpmh-2026-001"));
    assert.ok(html.includes("अमन"));
    assert.ok(html.includes("9999999999"));
  });
});

describe("member.validation", () => {
  it("validates route params", () => {
    assert.equal(
      verifyMembershipParamsSchema.parse({ membershipId: " VPMH-1 " })
        .membershipId,
      "VPMH-1",
    );
    assert.equal(
      memberStatusParamsSchema.parse({ emailOrPhone: " a@b.com " })
        .emailOrPhone,
      "a@b.com",
    );
    assert.throws(() =>
      verifyMembershipParamsSchema.parse({ membershipId: "" }),
    );
    assert.throws(() => memberStatusParamsSchema.parse({ emailOrPhone: "  " }));
  });
});

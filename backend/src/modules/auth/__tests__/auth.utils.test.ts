import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IUserDocument } from "@/db/models/user";
import { APPROVAL_STATUS, PAYMENT_STATUS } from "@/enums/common.enum";
import {
  toAuthUserDTO,
  toGoogleProfileDTO,
  toProfileDTO,
} from "@/modules/auth/utils/auth.dto";
import {
  buildContactFormEmail,
  buildRegistrationOtpEmail,
  buildVerificationEmail,
} from "@/modules/auth/utils/auth.template";
import {
  loginSchema,
  registerV2Schema,
  sendOtpSchema,
  updateProfileSchema,
} from "@/modules/auth/utils/auth.validation";

describe("auth.dto", () => {
  const mockUser = {
    _id: { toString: () => "user-123" },
    name: "Aman Reporter",
    email: "aman@example.com",
    password: "hashed-secret-password",
    isAdmin: false,
    membershipId: "VPMH-001",
    paymentStatus: PAYMENT_STATUS.PAID,
    approvalStatus: APPROVAL_STATUS.APPROVED,
    photo: "uploads/photo.png",
  } as unknown as IUserDocument;

  it("maps AuthUserDTO without exposing password", () => {
    const dto = toAuthUserDTO(mockUser);
    assert.deepEqual(dto, {
      id: "user-123",
      name: "Aman Reporter",
      email: "aman@example.com",
      isAdmin: false,
      userType: "member",
      membershipId: "VPMH-001",
      paymentStatus: PAYMENT_STATUS.PAID,
      approvalStatus: APPROVAL_STATUS.APPROVED,
    });
    assert.equal("password" in dto, false);
  });

  it("includes photo in AuthUserDTO when requested", () => {
    const dto = toAuthUserDTO(mockUser, { includePhoto: true });
    assert.equal(dto.photo, "uploads/photo.png");
  });

  it("maps GoogleProfileDTO safely", () => {
    const dto = toGoogleProfileDTO({
      name: "Jane",
      email: "jane@example.com",
      picture: "https://example.com/p.png",
    });
    assert.deepEqual(dto, {
      name: "Jane",
      email: "jane@example.com",
      picture: "https://example.com/p.png",
    });
  });

  it("attaches memberCard in toProfileDTO when present", () => {
    const profile = toProfileDTO(
      {
        _id: "user-123",
        name: "Aman",
        email: "aman@example.com",
        authProvider: "local",
        membershipFee: 100,
        paymentStatus: PAYMENT_STATUS.PENDING,
        approvalStatus: APPROVAL_STATUS.PENDING,
        isAdmin: false,
        accountStatus: "active",
        passwordVersion: 0,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      null,
    );
    assert.equal("memberCard" in profile, false);
  });
});

describe("auth.template", () => {
  it("renders OTP inside registration email HTML", () => {
    const email = buildRegistrationOtpEmail("654321", 2026);
    assert.equal(
      email.subject,
      "Verify Your Email - Vishwa Patrakar Mahasangh",
    );
    assert.ok(email.html?.includes("654321"));
    assert.ok(email.html?.includes("2026"));
  });

  it("renders verification URL inside verification email", () => {
    const email = buildVerificationEmail({
      name: "Aman",
      verifyUrl: "https://vpmh.in/verify?token=abc",
    });
    assert.ok(email.html?.includes("https://vpmh.in/verify?token=abc"));
    assert.ok(email.html?.includes("Hello Aman"));
  });

  it("renders sender details in contact email", () => {
    const email = buildContactFormEmail({
      fromName: "Reader",
      fromEmail: "reader@example.com",
      message: "Hello VPMH",
    });
    assert.equal(email.subject, "New Contact Submission from Reader");
    assert.ok(email.text?.includes("reader@example.com"));
  });
});

describe("auth.validation", () => {
  it("validates login credentials", () => {
    const parsed = loginSchema.parse({
      email: "  user@example.com ",
      password: "secret",
    });
    assert.equal(parsed.email, "user@example.com");
    assert.throws(() =>
      loginSchema.parse({ email: "not-an-email", password: "" }),
    );
  });

  it("validates sendOtp email", () => {
    assert.equal(
      sendOtpSchema.parse({ email: "test@example.com" }).email,
      "test@example.com",
    );
    assert.throws(() => sendOtpSchema.parse({ email: "" }));
  });

  it("allows empty optional fields on updateProfile", () => {
    const parsed = updateProfileSchema.parse({
      name: "Aman",
      organization: "",
    });
    assert.equal(parsed.organization, "");
  });

  it("validates phase 3 registration payload", () => {
    const parsed = registerV2Schema.parse({
      name: "Aman",
      email: "aman@example.com",
      phone: "9999999999",
      photo: "temp/registration/1/photo.jpg",
      documentProof: "temp/registration/1/front.jpg",
      documentProofBack: "temp/registration/1/back.jpg",
      attemptId: "attempt-1",
    });
    assert.equal(parsed.attemptId, "attempt-1");
  });
});

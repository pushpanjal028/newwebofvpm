import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { escapeRegExp } from "@/helpers/common";
import { buildUploadObjectKey } from "@/modules/upload/helpers/attempt.helper";
import { resolveSafeLocalUploadPath } from "@/modules/upload/helpers/document.helper";
import {
  toCleanupDTO,
  toDocumentUrlDTO,
  toInitPaymentDTO,
  toInitRegistrationDTO,
  toPresignedUrlDTO,
} from "@/modules/upload/utils/upload.dto";
import {
  cleanupPaymentSchema,
  cleanupRegistrationSchema,
  documentUrlQuerySchema,
  presignedUrlSchema,
} from "@/modules/upload/utils/upload.validation";

describe("upload.helpers", () => {
  it("builds sanitized registration, payment, and general upload keys", () => {
    assert.equal(
      buildUploadObjectKey("my photo (1).png", {
        attemptId: "att-1",
        uniqueSuffix: "123",
      }),
      "temp/registration/att-1/my_photo__1_-123.png",
    );

    assert.equal(
      buildUploadObjectKey("receipt.jpg", {
        paymentAttemptId: "pay-1",
        uniqueSuffix: "456",
      }),
      "temp/payment/pay-1/receipt-456.jpg",
    );

    assert.equal(
      buildUploadObjectKey("banner.webp", { uniqueSuffix: "789" }),
      "uploads/banner-789.webp",
    );
  });

  it("escapes regex metacharacters and blocks path traversal", () => {
    assert.equal(
      escapeRegExp("temp/reg(1)+file.png"),
      "temp/reg\\(1\\)\\+file\\.png",
    );

    const baseDir = path.resolve("D:/tmp/uploads");
    assert.equal(
      resolveSafeLocalUploadPath("uploads/docs/card.pdf", baseDir),
      path.resolve(baseDir, "docs/card.pdf"),
    );
    assert.equal(
      resolveSafeLocalUploadPath("uploads/../../etc/passwd", baseDir),
      null,
    );
  });
});

describe("upload.dto", () => {
  it("maps upload DTOs cleanly", () => {
    assert.deepEqual(toInitRegistrationDTO("att-1"), { attemptId: "att-1" });
    assert.deepEqual(toInitPaymentDTO("pay-1"), { paymentAttemptId: "pay-1" });
    assert.deepEqual(toCleanupDTO(2), { deletedCount: 2 });
    assert.deepEqual(toDocumentUrlDTO("https://signed"), {
      signedUrl: "https://signed",
    });
    assert.deepEqual(
      toPresignedUrlDTO({
        uploadUrl: "https://put",
        key: "uploads/a.png",
        publicUrl: "https://pub",
      }),
      {
        uploadUrl: "https://put",
        key: "uploads/a.png",
        publicUrl: "https://pub",
      },
    );
  });
});

describe("upload.validation", () => {
  it("validates presigned URL, cleanup, and document query schemas", () => {
    assert.deepEqual(
      presignedUrlSchema.parse({
        filename: " photo.png ",
        fileType: " image/png ",
        attemptId: " att-1 ",
      }),
      {
        filename: "photo.png",
        fileType: "image/png",
        attemptId: "att-1",
      },
    );

    assert.throws(() =>
      presignedUrlSchema.parse({ filename: "", fileType: "image/png" }),
    );
    assert.throws(() => cleanupRegistrationSchema.parse({ attemptId: "" }));
    assert.throws(() => cleanupPaymentSchema.parse({ paymentAttemptId: " " }));
    assert.equal(
      documentUrlQuerySchema.parse({ key: " temp/a.png " }).key,
      "temp/a.png",
    );
  });
});

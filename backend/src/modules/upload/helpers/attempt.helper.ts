import crypto from "node:crypto";
import path from "node:path";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { PaymentAttempt } from "@/db/models/payment-attempt";
import { RegistrationAttempt } from "@/db/models/registration-attempt";
import { User } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import {
  UPLOAD_CONFIG,
  UPLOAD_RESPONSE_MESSAGES,
} from "@/modules/upload/utils/upload.constant";
import { UPLOAD_NAMESPACE } from "@/modules/upload/utils/upload.enum";
import type {
  PresignedUrlBody,
  PresignedUrlDTO,
} from "@/modules/upload/utils/upload.types";
import { fileStorageProvider } from "@/providers/file-storage";

export function buildUploadObjectKey(
  filename: string,
  options: {
    attemptId?: string;
    paymentAttemptId?: string;
    uniqueSuffix?: string;
  } = {},
): string {
  const uniqueSuffix =
    options.uniqueSuffix ??
    `${Date.now()}-${Math.round(Math.random() * UPLOAD_CONFIG.RANDOM_SUFFIX_MAX)}`;
  const ext = path.extname(filename);
  const basename = path.basename(filename, ext).replace(/[^a-zA-Z0-9]/g, "_");
  const filePart = `${basename}-${uniqueSuffix}${ext}`;

  if (options.attemptId) {
    return `${UPLOAD_NAMESPACE.TEMP_REGISTRATION}${options.attemptId}/${filePart}`;
  }

  if (options.paymentAttemptId) {
    return `${UPLOAD_NAMESPACE.TEMP_PAYMENT}${options.paymentAttemptId}/${filePart}`;
  }

  return `${UPLOAD_NAMESPACE.UPLOADS}${filePart}`;
}

export const attemptHelper = {
  async initRegistration(): Promise<string> {
    const attemptId = crypto.randomUUID();
    const attempt = new RegistrationAttempt({ attemptId });
    await attempt.save();
    return attemptId;
  },

  async initPayment(): Promise<string> {
    const paymentAttemptId = crypto.randomUUID();
    const attempt = new PaymentAttempt({ paymentAttemptId });
    await attempt.save();
    return paymentAttemptId;
  },

  async generatePresignedUrl(
    input: PresignedUrlBody,
  ): Promise<PresignedUrlDTO> {
    const { filename, fileType, attemptId, paymentAttemptId } = input;
    let key: string;

    if (attemptId) {
      const attempt = await RegistrationAttempt.findOne({ attemptId });
      if (!attempt) {
        throw new AppError(
          UPLOAD_RESPONSE_MESSAGES.INVALID_REGISTRATION_ATTEMPT,
          httpStatus.BAD_REQUEST,
          ERROR_CODES.VALIDATION_ERROR,
        );
      }
      key = buildUploadObjectKey(filename, { attemptId });
      attempt.keys.push(key);
      await attempt.save();
    } else if (paymentAttemptId) {
      const attempt = await PaymentAttempt.findOne({ paymentAttemptId });
      if (!attempt) {
        throw new AppError(
          UPLOAD_RESPONSE_MESSAGES.INVALID_PAYMENT_ATTEMPT,
          httpStatus.BAD_REQUEST,
          ERROR_CODES.VALIDATION_ERROR,
        );
      }
      key = buildUploadObjectKey(filename, { paymentAttemptId });
      attempt.keys.push(key);
      await attempt.save();
    } else {
      key = buildUploadObjectKey(filename);
    }

    const [uploadUrl, publicUrl] = await Promise.all([
      fileStorageProvider.generatePresignedPutUrl(key, fileType),
      Promise.resolve(fileStorageProvider.getPublicUrl(key)),
    ]);

    return { uploadUrl, key, publicUrl };
  },

  async cleanupRegistrationAttempt(attemptId: string): Promise<number> {
    const attempt = await RegistrationAttempt.findOne({ attemptId });
    if (!attempt) {
      throw new AppError(
        UPLOAD_RESPONSE_MESSAGES.ATTEMPT_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const expectedPrefix = `${UPLOAD_NAMESPACE.TEMP_REGISTRATION}${attemptId}/`;
    let deletedCount = 0;

    for (const key of attempt.keys) {
      if (!key.startsWith(expectedPrefix)) {
        continue;
      }

      const publicUrl = fileStorageProvider.getPublicUrl(key);
      const userRef = await User.findOne({
        $or: [
          { photo: publicUrl },
          { documentProof: publicUrl },
          { documentProofBack: publicUrl },
        ],
      });

      if (userRef) {
        console.warn(
          `⚠️ Warning: Key ${key} is referenced by an active user. Skipping deletion.`,
        );
        continue;
      }

      try {
        await fileStorageProvider.deleteObject(key);
        deletedCount++;
      } catch (s3Err) {
        console.error(`❌ Failed to delete S3 object ${key}:`, s3Err);
      }
    }

    await RegistrationAttempt.deleteOne({ _id: attempt._id });
    return deletedCount;
  },

  async cleanupPaymentAttempt(paymentAttemptId: string): Promise<number> {
    const attempt = await PaymentAttempt.findOne({ paymentAttemptId });
    if (!attempt) {
      throw new AppError(
        UPLOAD_RESPONSE_MESSAGES.ATTEMPT_NOT_FOUND,
        httpStatus.NOT_FOUND,
        ERROR_CODES.NOT_FOUND,
      );
    }

    const expectedPrefix = `${UPLOAD_NAMESPACE.TEMP_PAYMENT}${paymentAttemptId}/`;
    let deletedCount = 0;

    for (const key of attempt.keys) {
      if (!key.startsWith(expectedPrefix)) {
        continue;
      }

      const publicUrl = fileStorageProvider.getPublicUrl(key);
      const userRef = await User.findOne({ paymentScreenshot: publicUrl });

      if (userRef) {
        console.warn(
          `⚠️ Warning: Key ${key} is referenced by an active payment. Skipping deletion.`,
        );
        continue;
      }

      try {
        await fileStorageProvider.deleteObject(key);
        deletedCount++;
      } catch (s3Err) {
        console.error(`❌ Failed to delete S3 object ${key}:`, s3Err);
      }
    }

    await PaymentAttempt.deleteOne({ _id: attempt._id });
    return deletedCount;
  },
};

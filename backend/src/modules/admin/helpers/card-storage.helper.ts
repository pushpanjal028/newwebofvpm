import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import httpStatus from "http-status";
import { envConfig } from "@/config/env";
import { ERROR_CODES } from "@/constants/error-codes";
import { MemberCard, type IMemberCardDocument } from "@/db/models/member-card";
import type { IUserDocument } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import {
  ADMIN_CONFIG,
  ADMIN_RESPONSE_MESSAGES,
} from "@/modules/admin/utils/admin.constant";
import { generateCardPDF } from "@/modules/member/helpers/card-generator.helper";
import { fileStorageProvider } from "@/providers/file-storage";
import { pdfProvider } from "@/providers/pdf";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRootDir = path.resolve(__dirname, "../../../../");
const backendUploadsDir = path.resolve(backendRootDir, "uploads");

function buildMemberPhotoUrl(photo?: string): string | null {
  if (!photo) {
    return null;
  }
  if (photo.startsWith("http")) {
    return photo;
  }
  const apiUrl = envConfig.API_URL || ADMIN_CONFIG.DEFAULT_API_URL;
  return `${apiUrl}/api/uploads/view/${photo}`;
}

export const cardStorageHelper = {
  async generateAndStoreMemberCard(
    user: IUserDocument,
    options: { matchCardNumber?: boolean } = {},
  ): Promise<{ memberCard: IMemberCardDocument; pdfBuffer: Buffer }> {
    const query = options.matchCardNumber
      ? { $or: [{ userId: user._id }, { cardNumber: user.membershipId }] }
      : { userId: user._id };

    let memberCard = await MemberCard.findOne(query);

    const pdfBuffer = await generateCardPDF({
      membershipId: user.membershipId,
      name: user.name,
      designation: user.designation,
      organization: user.organization,
      city: user.city,
      state: user.state,
      phone: user.phone,
      photoUrl: buildMemberPhotoUrl(user.photo),
      localPhotoPath: user.photo,
      validFromStr: user.issueDate?.toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      validUntilStr: user.expiryDate?.toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    });

    const pdfFilename = `member_card_${user.membershipId}_${Date.now()}.pdf`;
    const pdfUrl = `uploads/${pdfFilename}`;

    if (envConfig.AWS_BUCKET_NAME) {
      await fileStorageProvider.uploadBuffer(
        pdfUrl,
        pdfBuffer,
        "application/pdf",
      );
    } else {
      const localPath = path.join(backendUploadsDir, pdfFilename);
      const dirPath = path.dirname(localPath);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }
      fs.writeFileSync(localPath, pdfBuffer);
    }

    if (!memberCard) {
      memberCard = new MemberCard({
        userId: user._id,
        cardNumber: user.membershipId,
        validFrom: user.issueDate,
        validUntil: user.expiryDate,
        pdfUrl,
      });
    } else {
      memberCard.userId = user._id;
      memberCard.cardNumber = user.membershipId ?? memberCard.cardNumber;
      memberCard.validFrom = user.issueDate;
      memberCard.validUntil = user.expiryDate;
      memberCard.pdfUrl = pdfUrl;
    }

    await memberCard.save();
    return { memberCard, pdfBuffer };
  },

  async bulkPrintCards(userIds: string[]): Promise<Buffer> {
    if (!Array.isArray(userIds) || userIds.length === 0) {
      throw new AppError(
        ADMIN_RESPONSE_MESSAGES.INVALID_USER_IDS,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const pdfBuffers: Buffer[] = [];

    for (const userId of userIds) {
      const memberCard = await MemberCard.findOne({ userId });
      if (!memberCard || !memberCard.pdfUrl) {
        continue;
      }

      let pdfBuffer: Buffer | undefined;
      if (envConfig.AWS_BUCKET_NAME) {
        const url = await fileStorageProvider.generatePresignedGetUrl(
          memberCard.pdfUrl,
        );
        const response = await fetch(url);
        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          pdfBuffer = Buffer.from(arrayBuffer);
        }
      } else {
        const localPath = path.join(backendRootDir, memberCard.pdfUrl);
        if (fs.existsSync(localPath)) {
          pdfBuffer = fs.readFileSync(localPath);
        }
      }

      if (pdfBuffer) {
        pdfBuffers.push(pdfBuffer);
      }
    }

    return pdfProvider.mergePdfBuffers(pdfBuffers);
  },
};

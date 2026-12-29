import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import httpStatus from "http-status";
import { ERROR_CODES } from "@/constants/error-codes";
import { MemberCard } from "@/db/models/member-card";
import { User, type IUserDocument } from "@/db/models/user";
import { AppError } from "@/helpers/app-error";
import {
  UPLOAD_CONFIG,
  UPLOAD_RESPONSE_MESSAGES,
} from "@/modules/upload/utils/upload.constant";
import {
  UPLOAD_NAMESPACE,
  UPLOAD_VIEW_TARGET_TYPE,
} from "@/modules/upload/utils/upload.enum";
import type { ViewFileResult } from "@/modules/upload/utils/upload.types";
import { fileStorageProvider } from "@/providers/file-storage";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootUploadsDir = path.resolve(__dirname, "../../../../uploads");

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function resolveSafeLocalUploadPath(
  key: string,
  baseDir: string = rootUploadsDir,
): string | null {
  const fileSubpath = key.toLowerCase().startsWith(UPLOAD_NAMESPACE.UPLOADS)
    ? key.slice(UPLOAD_NAMESPACE.UPLOADS.length)
    : key;

  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, fileSubpath);

  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(`${resolvedBase}${path.sep}`)
  ) {
    return null;
  }

  return resolvedTarget;
}

async function findDocumentOwnerByKey(
  key: string,
): Promise<IUserDocument | null> {
  const keyPattern = { $regex: `${escapeRegExp(key)}$`, $options: "i" };

  const owner = await User.findOne({
    $or: [
      { photo: keyPattern },
      { documentProof: keyPattern },
      { documentProofBack: keyPattern },
      { paymentScreenshot: keyPattern },
    ],
  });

  if (owner) {
    return owner;
  }

  const memberCard = await MemberCard.findOne({ pdfUrl: keyPattern });
  if (!memberCard) {
    return null;
  }

  return User.findById(memberCard.userId);
}

export const documentHelper = {
  async getDocumentSignedUrl(
    key: string,
    user: IUserDocument,
  ): Promise<string> {
    if (
      !key.startsWith(UPLOAD_NAMESPACE.TEMP) &&
      !key.startsWith(UPLOAD_NAMESPACE.UPLOADS)
    ) {
      throw new AppError(
        UPLOAD_RESPONSE_MESSAGES.INVALID_DOCUMENT_NAMESPACE,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const owner = await findDocumentOwnerByKey(key);

    if (!user.isAdmin) {
      if (!owner || owner._id.toString() !== user._id.toString()) {
        throw new AppError(
          UPLOAD_RESPONSE_MESSAGES.DOCUMENT_ACCESS_FORBIDDEN,
          httpStatus.FORBIDDEN,
          ERROR_CODES.FORBIDDEN,
        );
      }
    } else if (!owner) {
      throw new AppError(
        UPLOAD_RESPONSE_MESSAGES.DOCUMENT_OWNER_NOT_FOUND,
        httpStatus.FORBIDDEN,
        ERROR_CODES.FORBIDDEN,
      );
    }

    return fileStorageProvider.generatePresignedGetUrl(
      key,
      UPLOAD_CONFIG.DOCUMENT_URL_EXPIRES_IN_SECONDS,
    );
  },

  async resolveViewTarget(
    key: string,
    user?: IUserDocument,
  ): Promise<ViewFileResult> {
    if (!key) {
      throw new AppError(
        UPLOAD_RESPONSE_MESSAGES.OBJECT_KEY_REQUIRED,
        httpStatus.BAD_REQUEST,
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    if (key.includes(UPLOAD_NAMESPACE.TEMP)) {
      const keyPattern = { $regex: `${escapeRegExp(key)}$`, $options: "i" };
      const isPublicPhoto = await User.exists({ photo: keyPattern });

      if (!isPublicPhoto) {
        if (!user) {
          throw new AppError(
            UPLOAD_RESPONSE_MESSAGES.UNAUTHORIZED,
            httpStatus.UNAUTHORIZED,
            ERROR_CODES.UNAUTHORIZED,
          );
        }

        if (!user.isAdmin) {
          const owner = await findDocumentOwnerByKey(key);
          if (!owner || owner._id.toString() !== user._id.toString()) {
            throw new AppError(
              UPLOAD_RESPONSE_MESSAGES.FORBIDDEN,
              httpStatus.FORBIDDEN,
              ERROR_CODES.FORBIDDEN,
            );
          }
        }
      }
    }

    const localFilePath = resolveSafeLocalUploadPath(key);
    if (localFilePath && fs.existsSync(localFilePath)) {
      return {
        type: UPLOAD_VIEW_TARGET_TYPE.LOCAL,
        filePath: localFilePath,
      };
    }

    try {
      const url = await fileStorageProvider.generatePresignedGetUrl(key);
      return {
        type: UPLOAD_VIEW_TARGET_TYPE.REDIRECT,
        url,
      };
    } catch (error) {
      throw new AppError(
        UPLOAD_RESPONSE_MESSAGES.FILE_NOT_FOUND,
        httpStatus.NOT_FOUND,
        { messageCode: ERROR_CODES.NOT_FOUND, cause: error },
      );
    }
  },
};

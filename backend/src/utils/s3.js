// Compatibility bridge for unconverted legacy callers.
// New TypeScript modules must import { fileStorageProvider } from "@/providers/file-storage".
import { fileStorageProvider } from "@/providers/file-storage";

export const generatePresignedPutUrl = (key, contentType) =>
  fileStorageProvider.generatePresignedPutUrl(key, contentType);

export const generatePresignedGetUrl = (key, expiresInSeconds = 900) =>
  fileStorageProvider.generatePresignedGetUrl(key, expiresInSeconds);

export const deleteS3Object = (key) => fileStorageProvider.deleteObject(key);

export const uploadBufferToS3 = (key, buffer, contentType) =>
  fileStorageProvider.uploadBuffer(key, buffer, contentType);

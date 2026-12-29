import { S3StorageProvider } from "@/providers/file-storage/s3.provider";
import type { IFileStorageProvider } from "@/providers/file-storage/utils/file-storage.types";

export type { IFileStorageProvider } from "@/providers/file-storage/utils/file-storage.types";

export const fileStorageProvider: IFileStorageProvider =
  S3StorageProvider.getInstance();

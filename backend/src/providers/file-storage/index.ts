import { envConfig } from "@/config/env";
import { S3StorageProvider } from "@/providers/file-storage/s3.provider";
import {
  FILE_STORAGE_PROVIDER_TYPE,
  type FileStorageProviderType,
} from "@/providers/file-storage/utils/file-storage.enum";
import type { IFileStorageProvider } from "@/providers/file-storage/utils/file-storage.types";

export type { IFileStorageProvider } from "@/providers/file-storage/utils/file-storage.types";
export {
  FILE_STORAGE_PROVIDER_TYPE,
  type FileStorageProviderType,
} from "@/providers/file-storage/utils/file-storage.enum";

/**
 * FileStorageService - Business logic facade over the active File Storage provider,
 * enabling switching between storage backends cleanly.
 */
export class FileStorageService implements IFileStorageProvider {
  private readonly fileStorageProvider: IFileStorageProvider;

  constructor(
    providerType: FileStorageProviderType = envConfig.FILE_STORAGE_PROVIDER,
  ) {
    this.fileStorageProvider = createFileStorageProvider(providerType);
  }

  public getPublicUrl(key: string) {
    return this.fileStorageProvider.getPublicUrl(key);
  }

  public generatePresignedPutUrl(key: string, contentType: string) {
    return this.fileStorageProvider.generatePresignedPutUrl(key, contentType);
  }

  public generatePresignedGetUrl(key: string, expiresInSeconds?: number) {
    return this.fileStorageProvider.generatePresignedGetUrl(
      key,
      expiresInSeconds,
    );
  }

  public deleteObject(key: string) {
    return this.fileStorageProvider.deleteObject(key);
  }

  public uploadBuffer(
    key: string,
    buffer: Buffer | Uint8Array,
    contentType: string,
  ) {
    return this.fileStorageProvider.uploadBuffer(key, buffer, contentType);
  }
}

function createFileStorageProvider(
  providerType: FileStorageProviderType,
): IFileStorageProvider {
  switch (providerType) {
    case FILE_STORAGE_PROVIDER_TYPE.S3:
      return S3StorageProvider.getInstance();
    default:
      throw new Error(
        `Invalid file storage provider type: ${String(providerType)}`,
      );
  }
}

export const fileStorageService = new FileStorageService();
export const fileStorageProvider = fileStorageService;

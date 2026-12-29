export const FILE_STORAGE_PROVIDER_TYPE = {
  S3: "s3",
} as const;

export type FileStorageProviderType =
  (typeof FILE_STORAGE_PROVIDER_TYPE)[keyof typeof FILE_STORAGE_PROVIDER_TYPE];

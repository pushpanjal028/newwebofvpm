export interface IFileStorageProvider {
  getPublicUrl(key: string): string;
  generatePresignedPutUrl(key: string, contentType: string): Promise<string>;
  generatePresignedGetUrl(
    key: string,
    expiresInSeconds?: number,
  ): Promise<string>;
  deleteObject(key: string): Promise<void>;
  uploadBuffer(
    key: string,
    buffer: Buffer | Uint8Array,
    contentType: string,
  ): Promise<void>;
}

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { envConfig } from "@/config/env";
import type { IFileStorageProvider } from "@/providers/file-storage/utils/file-storage.types";

export class S3StorageProvider implements IFileStorageProvider {
  private static instance: S3StorageProvider | null = null;
  private client: S3Client | null = null;

  private constructor() {}

  public static getInstance(): S3StorageProvider {
    if (!S3StorageProvider.instance) {
      S3StorageProvider.instance = new S3StorageProvider();
    }
    return S3StorageProvider.instance;
  }

  private getClient(): S3Client {
    if (!this.client) {
      this.client = new S3Client({
        credentials: {
          accessKeyId: envConfig.AWS_ACCESS_KEY_ID ?? "",
          secretAccessKey: envConfig.AWS_SECRET_ACCESS_KEY ?? "",
        },
        region: envConfig.AWS_REGION || "ap-south-1",
      });
    }
    return this.client;
  }

  private getBucket(): string {
    return envConfig.AWS_BUCKET_NAME ?? "";
  }

  private getRegion(): string {
    return envConfig.AWS_REGION || "ap-south-1";
  }

  public getPublicUrl(key: string): string {
    return `https://${this.getBucket()}.s3.${this.getRegion()}.amazonaws.com/${key}`;
  }

  public async generatePresignedPutUrl(
    key: string,
    contentType: string,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.getBucket(),
      Key: key,
      ContentType: contentType,
    });
    return getSignedUrl(this.getClient(), command, { expiresIn: 900 });
  }

  public async generatePresignedGetUrl(
    key: string,
    expiresInSeconds = 900,
  ): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.getBucket(),
      Key: key,
    });
    return getSignedUrl(this.getClient(), command, {
      expiresIn: expiresInSeconds,
    });
  }

  public async deleteObject(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.getBucket(),
      Key: key,
    });
    await this.getClient().send(command);
  }

  public async uploadBuffer(
    key: string,
    buffer: Buffer | Uint8Array,
    contentType: string,
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.getBucket(),
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });
    await this.getClient().send(command);
  }
}

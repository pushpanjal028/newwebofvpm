import { resolveApiBaseUrl } from "@/lib/api";

export function extractS3Key(url: string): string {
  if (!url) return "";
  let key = url;
  if (key.includes(".amazonaws.com/")) {
    key = key.split(".amazonaws.com/")[1] ?? "";
  } else if (key.startsWith("s3://")) {
    const parts = key.replace("s3://", "").split("/");
    key = parts.slice(1).join("/");
  }
  return key.trim().replace(/^\/+/, "");
}

export function getUploadUrl(relativePath: string): string {
  if (!relativePath) return "";
  if (
    relativePath.startsWith("http") &&
    !relativePath.includes(".amazonaws.com/")
  ) {
    return relativePath;
  }

  let key = extractS3Key(relativePath);

  if (
    !key.toLowerCase().startsWith("uploads/") &&
    !key.toLowerCase().startsWith("temp/")
  ) {
    key = `uploads/${key}`;
  }

  return `${resolveApiBaseUrl()}/uploads/view/${key}`;
}

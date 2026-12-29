import { apiClient, resolveApiBaseUrl } from "@/lib/api";
import { AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { isClient } from "@/lib/utils/cn";
import { clearCookies } from "@/lib/utils/cookies";
import { getErrorMessage } from "@/lib/utils/get-error-message";

export const BASE_URL = resolveApiBaseUrl();

const TOKEN_KEY = AUTH_STORAGE_KEYS.TOKEN;
const USER_KEY = AUTH_STORAGE_KEYS.USER;

export const getAuthToken = () =>
  isClient() ? localStorage.getItem(TOKEN_KEY) : null;
export const setAuthToken = (token: string) => {
  if (isClient()) localStorage.setItem(TOKEN_KEY, token);
};
export const getStoredUser = () => {
  if (!isClient()) return null;
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};
export const setStoredUser = (user: Record<string, unknown>) => {
  if (isClient()) localStorage.setItem(USER_KEY, JSON.stringify(user));
};
export const clearAuth = () => {
  clearCookies();
  if (!isClient()) return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const normalizedHeaders: Record<string, string> = {};
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        normalizedHeaders[key] = value;
      });
    } else if (options.headers && !Array.isArray(options.headers)) {
      Object.assign(normalizedHeaders, options.headers);
    }

    const response = await apiClient.request({
      url: endpoint,
      method: options.method ?? "GET",
      headers: normalizedHeaders,
      data: options.body,
    });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Something went wrong"));
  }
};

export const extractS3Key = (url: string) => {
  if (!url) return "";
  let key = url;
  if (key.includes(".amazonaws.com/")) {
    key = key.split(".amazonaws.com/")[1];
  } else if (key.startsWith("s3://")) {
    const parts = key.replace("s3://", "").split("/");
    key = parts.slice(1).join("/");
  }
  return key.trim().replace(/^\/+/, "");
};

export const getUploadUrl = (relativePath: string) => {
  if (!relativePath) return "";
  if (relativePath.startsWith("http") && !relativePath.includes(".amazonaws.com/")) return relativePath;
  
  let key = extractS3Key(relativePath);
  
  // Do not incorrectly prefix existing valid namespaces like 'temp/'
  if (!key.toLowerCase().startsWith("uploads/") && !key.toLowerCase().startsWith("temp/")) {
    key = `uploads/${key}`;
  }
  
  return `${BASE_URL}/uploads/view/${key}`;
};

export const uploadFileToS3 = async (presignedUrl: string, file: File) => {
  const res = await fetch(presignedUrl, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type,
    },
  });
  if (!res.ok) {
    throw new Error(`S3 upload failed: ${res.statusText}`);
  }
  return true;
};

export const fetchSecureDocumentUrl = async (key: string) => {
  if (!key) return "";
  
  const parsedKey = extractS3Key(key);

  if (!parsedKey.startsWith("temp/")) return getUploadUrl(key.startsWith("s3://") ? parsedKey : key);
  
  const res = await fetchWithAuth(`/uploads/document-url?key=${encodeURIComponent(parsedKey)}`);
  const payload = res?.data ?? res;
  return payload.signedUrl;
};

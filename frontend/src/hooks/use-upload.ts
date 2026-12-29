import { useMutation, useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import { extractS3Key, getUploadUrl } from "@/lib/utils/storage-url";
import type { ApiError, ApiResponse } from "@/types/api-response";

export const API_UPLOADS_INIT_REGISTRATION_URL = "/uploads/init-registration";
export const API_UPLOADS_INIT_PAYMENT_URL = "/uploads/init-payment";
export const API_UPLOADS_PRESIGNED_URL = "/uploads/presigned-url";
export const API_UPLOADS_CLEANUP_URL = "/uploads/cleanup";
export const API_UPLOADS_CLEANUP_PAYMENT_URL = "/uploads/cleanup-payment";
export const API_UPLOADS_DOCUMENT_URL = "/uploads/document-url";

export interface IPresignedUploadPayload {
  filename: string;
  fileType: string;
  attemptId?: string;
  paymentAttemptId?: string;
}

export interface IPresignedUploadDTO {
  uploadUrl: string;
  key: string;
  publicUrl: string;
}

export interface IInitRegistrationDTO {
  attemptId: string;
}

export interface IInitPaymentDTO {
  paymentAttemptId: string;
}

export interface ISecureDocumentDTO {
  signedUrl: string;
}

export async function fetchSecureDocumentUrl(key: string): Promise<string> {
  if (!key) return "";

  const parsedKey = extractS3Key(key);
  if (!parsedKey.startsWith("temp/")) {
    return getUploadUrl(key.startsWith("s3://") ? parsedKey : key);
  }

  const response = await apiClient.get<ApiResponse<ISecureDocumentDTO>>(
    API_UPLOADS_DOCUMENT_URL,
    { params: { key: parsedKey } },
  );
  return response.data.data.signedUrl;
}

export const useInitRegistrationMutation = () => {
  return useMutation<IInitRegistrationDTO, ApiError, void>({
    mutationFn: async () => {
      const response = await apiClient.post<ApiResponse<IInitRegistrationDTO>>(
        API_UPLOADS_INIT_REGISTRATION_URL,
      );
      return response.data.data;
    },
  });
};

export const useInitPaymentMutation = () => {
  return useMutation<IInitPaymentDTO, ApiError, void>({
    mutationFn: async () => {
      const response = await apiClient.post<ApiResponse<IInitPaymentDTO>>(
        API_UPLOADS_INIT_PAYMENT_URL,
      );
      return response.data.data;
    },
  });
};

export const usePresignedUploadUrlMutation = () => {
  return useMutation<IPresignedUploadDTO, ApiError, IPresignedUploadPayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<IPresignedUploadDTO>>(
        API_UPLOADS_PRESIGNED_URL,
        payload,
      );
      return response.data.data;
    },
  });
};

export const useCleanupRegistrationMutation = () => {
  return useMutation<ApiResponse<unknown>, ApiError, string>({
    mutationFn: async (attemptId) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        API_UPLOADS_CLEANUP_URL,
        { attemptId },
      );
      return response.data;
    },
  });
};

export const useCleanupPaymentMutation = () => {
  return useMutation<ApiResponse<unknown>, ApiError, string>({
    mutationFn: async (paymentAttemptId) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        API_UPLOADS_CLEANUP_PAYMENT_URL,
        { paymentAttemptId },
      );
      return response.data;
    },
  });
};

export const useSecureDocumentUrlMutation = () => {
  return useMutation<string, ApiError, string>({
    mutationFn: fetchSecureDocumentUrl,
  });
};

export const useSecureDocumentUrlQuery = (fileKey: string) => {
  return useQuery<string, ApiError>({
    queryKey: ["uploads", "document-url", fileKey],
    queryFn: () => fetchSecureDocumentUrl(fileKey),
    enabled: Boolean(fileKey),
    staleTime: 4 * 60 * 1000,
    retry: false,
  });
};

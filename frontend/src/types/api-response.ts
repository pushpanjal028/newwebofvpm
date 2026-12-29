import type { AxiosError } from "axios";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, unknown>;
  messageCode?: string;
}

export interface ApiErrorData {
  success?: boolean;
  message?: string;
  errors?: Record<string, unknown>;
  messageCode?: string;
}

export type ApiError = AxiosError<ApiErrorData>;

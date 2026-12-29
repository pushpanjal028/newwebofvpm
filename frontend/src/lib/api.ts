import axios, { type InternalAxiosRequestConfig } from "axios";

import { routes } from "@/config/routes";
import { env } from "@/env.mjs";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { ERROR_CODES } from "@/lib/constants/error-codes";
import { isClient } from "@/lib/utils/is-client";
import type { ApiError } from "@/types/api-response";

export function resolveApiBaseUrl(): string {
  if (env.NEXT_PUBLIC_API_URL) {
    return env.NEXT_PUBLIC_API_URL;
  }

  if (
    isClient() &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return `${window.location.protocol}//${window.location.hostname}/api`;
  }

  return "http://localhost:5000/api";
}

const apiUrl = resolveApiBaseUrl();

const HEADERS = {
  "Content-Type": "application/json",
};

const apiClient = axios.create({
  baseURL: apiUrl,
  headers: {
    ...HEADERS,
  },
  withCredentials: true,
});

const clearStoredSession = () => {
  if (!isClient()) {
    return;
  }

  localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
  localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
  window.dispatchEvent(new Event(AUTH_EVENTS.STORAGE));
};

const redirectToSignIn = () => {
  clearStoredSession();
  if (isClient() && window.location.pathname !== routes.auth.login) {
    window.location.replace(routes.auth.login);
  }
};

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.baseURL = resolveApiBaseUrl();

  if (isClient()) {
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: ApiError) => {
    const sessionExpired =
      error?.response?.status === 401 &&
      error.response.data?.messageCode === ERROR_CODES.SESSION_EXPIRED;

    // Only the backend's auth guard sends SESSION_EXPIRED. Other 401 errors
    // (such as wrong password on login) propagate straight to the caller.
    if (sessionExpired) {
      redirectToSignIn();
    }

    return Promise.reject(error);
  },
);

export { apiClient, apiUrl };

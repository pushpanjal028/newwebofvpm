import axios, { type InternalAxiosRequestConfig } from "axios";

import { routes } from "@/config/routes";
import { env } from "@/env.mjs";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { ERROR_CODES } from "@/lib/constants/error-codes";
import { clearCookies } from "@/lib/utils/cookies";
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

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedQueue = [];
};

/* Session is dead: drop client-readable cookies so stale role context can't survive the redirect. */
const redirectToSignIn = () => {
  clearCookies();
  if (isClient()) {
    localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
    localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
    window.dispatchEvent(new Event(AUTH_EVENTS.STORAGE));
    if (window.location.pathname !== routes.auth.login) {
      window.location.replace(routes.auth.login);
    }
  }
};

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.baseURL = resolveApiBaseUrl();
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: ApiError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const isRefreshEndpoint =
      originalRequest?.url?.includes("/auth/refresh-token") ?? false;
    const sessionExpired =
      error?.response?.status === 401 &&
      error.response.data?.messageCode === ERROR_CODES.SESSION_EXPIRED;

    // Only the backend's sign-in/JWT check sends SESSION_EXPIRED. Every other error,
    // including a 401 for a wrong password, goes straight to the code that made the request.
    if (
      sessionExpired &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshEndpoint
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return new Promise((resolve, reject) => {
        apiClient
          .post("/auth/refresh-token")
          .then(() => {
            processQueue(null);
            resolve(apiClient(originalRequest));
          })
          .catch((err) => {
            processQueue(err);
            redirectToSignIn();
            reject(err);
          })
          .finally(() => {
            isRefreshing = false;
          });
      });
    }

    return Promise.reject(error);
  },
);

export { apiClient, apiUrl };

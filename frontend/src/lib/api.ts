import axios from "axios";
import { env } from "@/env.mjs";
import { AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { isClient } from "@/lib/utils/cn";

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

export const apiClient = axios.create({
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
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
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong";
    return Promise.reject(new Error(message));
  },
);

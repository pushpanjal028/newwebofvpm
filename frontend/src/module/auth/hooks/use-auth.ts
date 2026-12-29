import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import { AUTH_EVENTS } from "@/lib/constants/auth";
import { CURRENT_USER_QUERY_KEY } from "@/lib/constants/query-keys";
import { isClient } from "@/lib/utils/is-client";
import type {
  IGoogleAuthData,
  IGoogleAuthResponse,
  ILoginData,
  ILoginRequest,
  ILoginResponse,
  IRegisterPhase3Request,
  IResetPasswordRequest,
} from "@/module/auth/types";
import {
  API_FORGOT_PASSWORD_OTP_URL,
  API_GOOGLE_AUTH_URL,
  API_LOGIN_URL,
  API_REGISTER_V2_URL,
  API_RESEND_VERIFICATION_URL,
  API_RESET_PASSWORD_URL,
  API_VERIFY_EMAIL_URL,
} from "@/module/auth/utils/constants";
import type { ApiError, ApiResponse } from "@/types/api-response";

export const useLoginMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ILoginData, ApiError, ILoginRequest>({
    mutationFn: async (userData) => {
      const response = await apiClient.post<ILoginResponse>(
        API_LOGIN_URL,
        userData,
      );
      return response.data.data;
    },
    onSuccess: ({ user }) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user);
      if (isClient()) {
        window.dispatchEvent(new Event(AUTH_EVENTS.STORAGE));
      }
    },
  });
};

export const useGoogleLoginMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<IGoogleAuthData, ApiError, string>({
    mutationFn: async (token) => {
      const response = await apiClient.post<IGoogleAuthResponse>(
        API_GOOGLE_AUTH_URL,
        { token },
      );
      return response.data.data;
    },
    onSuccess: (data) => {
      if (!data.isNewUser) {
        queryClient.setQueryData(CURRENT_USER_QUERY_KEY, data.user);
        if (isClient()) {
          window.dispatchEvent(new Event(AUTH_EVENTS.STORAGE));
        }
      }
    },
  });
};

export const useRegisterPhase3Mutation = () => {
  return useMutation<ApiResponse<unknown>, ApiError, IRegisterPhase3Request>({
    mutationFn: async (registrationData) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        API_REGISTER_V2_URL,
        registrationData,
      );
      return response.data;
    },
  });
};

export const useVerifyEmailMutation = () => {
  return useMutation<ApiResponse<null>, ApiError, string>({
    mutationFn: async (token) => {
      const response = await apiClient.post<ApiResponse<null>>(
        API_VERIFY_EMAIL_URL,
        { token },
      );
      return response.data;
    },
  });
};

export const useResendVerificationMutation = () => {
  return useMutation<ApiResponse<null>, ApiError, string>({
    mutationFn: async (email) => {
      const response = await apiClient.post<ApiResponse<null>>(
        API_RESEND_VERIFICATION_URL,
        { email },
      );
      return response.data;
    },
  });
};

export const useSendForgotPasswordOtpMutation = () => {
  return useMutation<ApiResponse<null>, ApiError, string>({
    mutationFn: async (email) => {
      const response = await apiClient.post<ApiResponse<null>>(
        API_FORGOT_PASSWORD_OTP_URL,
        { email },
      );
      return response.data;
    },
  });
};

export const useResetPasswordMutation = () => {
  return useMutation<ApiResponse<null>, ApiError, IResetPasswordRequest>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<null>>(
        API_RESET_PASSWORD_URL,
        payload,
      );
      return response.data;
    },
  });
};

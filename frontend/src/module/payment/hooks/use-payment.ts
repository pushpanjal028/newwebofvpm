import { useMutation } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  ISubmitPaymentRequest,
  TSubmitPaymentResponse,
} from "@/module/payment/types";
import { API_PAYMENT_SUBMIT_URL } from "@/module/payment/utils/constants";
import type { ApiError } from "@/types/api-response";

export const useSubmitPaymentMutation = () => {
  return useMutation<TSubmitPaymentResponse, ApiError, ISubmitPaymentRequest>({
    mutationFn: async (paymentData) => {
      const response = await apiClient.post<TSubmitPaymentResponse>(
        API_PAYMENT_SUBMIT_URL,
        paymentData,
      );
      return response.data;
    },
  });
};

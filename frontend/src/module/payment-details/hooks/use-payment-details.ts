import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  IPaymentDetailsDTO,
  IUpdatePaymentDetailsRequest,
  TPaymentDetailsResponse,
  TUpdatePaymentDetailsResponse,
} from "@/module/payment-details/types";
import {
  API_PAYMENT_DETAILS_URL,
  PAYMENT_DETAILS_QUERY_KEY,
} from "@/module/payment-details/utils/constants";
import type { ApiError } from "@/types/api-response";

export const usePaymentDetailsQuery = () => {
  return useQuery<IPaymentDetailsDTO | null, ApiError>({
    queryKey: PAYMENT_DETAILS_QUERY_KEY,
    queryFn: async () => {
      const response = await apiClient.get<TPaymentDetailsResponse>(
        API_PAYMENT_DETAILS_URL,
      );
      return response.data.data;
    },
  });
};

export const useUpdatePaymentDetailsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    TUpdatePaymentDetailsResponse,
    ApiError,
    IUpdatePaymentDetailsRequest
  >({
    mutationFn: async (body) => {
      const response = await apiClient.put<TUpdatePaymentDetailsResponse>(
        API_PAYMENT_DETAILS_URL,
        body,
      );
      return response.data;
    },
    onSuccess: (res) => {
      queryClient.setQueryData(PAYMENT_DETAILS_QUERY_KEY, res.data);
      return queryClient.invalidateQueries({
        queryKey: PAYMENT_DETAILS_QUERY_KEY,
      });
    },
  });
};

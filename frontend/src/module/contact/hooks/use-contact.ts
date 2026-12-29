import { useMutation } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type { IContactRequest, TContactResponse } from "@/module/contact/types";
import { API_CONTACT_URL } from "@/module/contact/utils/constants";
import type { ApiError } from "@/types/api-response";

export const useSubmitContactMutation = () => {
  return useMutation<TContactResponse, ApiError, IContactRequest>({
    mutationFn: async (contactData) => {
      const response = await apiClient.post<TContactResponse>(
        API_CONTACT_URL,
        contactData,
      );
      return response.data;
    },
  });
};

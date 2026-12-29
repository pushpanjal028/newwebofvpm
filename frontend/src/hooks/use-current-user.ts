import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import { CURRENT_USER_QUERY_KEY } from "@/lib/constants/query-keys";
import type { ApiError, ApiResponse } from "@/types/api-response";
import type { IUser } from "@/types/user";

interface UseCurrentUserOptions {
  enabled?: boolean;
}

export const useCurrentUser = (options?: UseCurrentUserOptions) => {
  return useQuery<IUser, ApiError>({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<IUser>>("/user/me");
      return response.data.data;
    },
    enabled: options?.enabled ?? true,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

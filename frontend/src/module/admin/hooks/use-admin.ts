import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  IAdminAccountRecord,
  IAdminAnalyticsDTO,
  IAdminAuditLogRecord,
  IAdminAuditLogsParams,
  IAdminCashbackItem,
  IAdminCashbacksParams,
  IAdminMemberRecord,
  IAdminMembersParams,
  IAdminStatsDTO,
  ICreateAdminRequest,
  IUpdateCashbackStatusRequest,
  TAdminAdminsResponse,
  TAdminAnalyticsResponse,
  TAdminAuditLogsResponse,
  TAdminCashbacksResponse,
  TAdminMembersResponse,
  TAdminStatsResponse,
} from "@/module/admin/types";
import {
  ADMIN_ADMINS_QUERY_KEY,
  ADMIN_ANALYTICS_QUERY_KEY,
  ADMIN_CASHBACKS_QUERY_KEY,
  ADMIN_LOGS_QUERY_KEY,
  ADMIN_MEMBERS_QUERY_KEY,
  ADMIN_STATS_QUERY_KEY,
  API_ADMIN_ADMINS_URL,
  API_ADMIN_ANALYTICS_URL,
  API_ADMIN_AUDIT_LOGS_URL,
  API_ADMIN_BULK_PRINT_URL,
  API_ADMIN_CASHBACKS_URL,
  API_ADMIN_MEMBERS_URL,
  API_ADMIN_STATS_URL,
} from "@/module/admin/utils/constants";
import type { ApiError, ApiResponse } from "@/types/api-response";
import type { PaginatedResponse } from "@/types/pagination";

export const useAdminStatsQuery = () => {
  return useQuery<IAdminStatsDTO, ApiError>({
    queryKey: ADMIN_STATS_QUERY_KEY,
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TAdminStatsResponse>(
        API_ADMIN_STATS_URL,
        { signal },
      );
      return response.data.data;
    },
  });
};

export const useAdminMembersQuery = (
  params: IAdminMembersParams,
  enabled = true,
) => {
  return useQuery<PaginatedResponse<IAdminMemberRecord>, ApiError>({
    queryKey: [...ADMIN_MEMBERS_QUERY_KEY, params],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TAdminMembersResponse>(
        API_ADMIN_MEMBERS_URL,
        {
          params: {
            page: params.page,
            pageSize: params.pageSize,
            ...(params.search ? { search: params.search } : {}),
            ...(params.paymentStatus
              ? { paymentStatus: params.paymentStatus }
              : {}),
            ...(params.approvalStatus
              ? { approvalStatus: params.approvalStatus }
              : {}),
          },
          signal,
        },
      );
      return response.data.data;
    },
    enabled,
    placeholderData: keepPreviousData,
  });
};

export const useAdminAuditLogsQuery = (
  params: IAdminAuditLogsParams,
  enabled = true,
) => {
  return useQuery<PaginatedResponse<IAdminAuditLogRecord>, ApiError>({
    queryKey: [...ADMIN_LOGS_QUERY_KEY, params],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TAdminAuditLogsResponse>(
        API_ADMIN_AUDIT_LOGS_URL,
        {
          params: {
            page: params.page,
            pageSize: params.pageSize,
          },
          signal,
        },
      );
      return response.data.data;
    },
    enabled,
    placeholderData: keepPreviousData,
  });
};

export const useAdminAnalyticsQuery = () => {
  return useQuery<IAdminAnalyticsDTO, ApiError>({
    queryKey: ADMIN_ANALYTICS_QUERY_KEY,
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TAdminAnalyticsResponse>(
        API_ADMIN_ANALYTICS_URL,
        { signal },
      );
      return response.data.data;
    },
  });
};

export const useAdminCashbacksQuery = (
  params: IAdminCashbacksParams = { page: 1, pageSize: 25 },
  enabled = true,
) => {
  return useQuery<PaginatedResponse<IAdminCashbackItem>, ApiError>({
    queryKey: [...ADMIN_CASHBACKS_QUERY_KEY, params],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TAdminCashbacksResponse>(
        API_ADMIN_CASHBACKS_URL,
        {
          params: {
            page: params.page,
            pageSize: params.pageSize,
            ...(params.status ? { status: params.status } : {}),
          },
          signal,
        },
      );
      return response.data.data;
    },
    enabled,
    placeholderData: keepPreviousData,
  });
};

export const useAdminAdminsQuery = (enabled = true) => {
  return useQuery<IAdminAccountRecord[], ApiError>({
    queryKey: ADMIN_ADMINS_QUERY_KEY,
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TAdminAdminsResponse>(
        API_ADMIN_ADMINS_URL,
        { signal },
      );
      return response.data.data;
    },
    enabled,
  });
};

export const useUpdateMemberDetailsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    ApiError,
    { id: string; memberData: Record<string, unknown> }
  >({
    mutationFn: async ({ id, memberData }) => {
      const response = await apiClient.put<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}`,
        memberData,
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_STATS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useDeleteMemberMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, ApiError, string>({
    mutationFn: async (id) => {
      const response = await apiClient.delete<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}`,
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_STATS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useVerifyPaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    ApiError,
    {
      id: string;
      status: "paid" | "rejected";
      rejectionReason?: string;
      notes?: string;
    }
  >({
    mutationFn: async ({ id, status, rejectionReason, notes }) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}/verify-payment`,
        { status, rejectionReason, notes },
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_STATS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useVerifyMembershipMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    ApiError,
    {
      id: string;
      status: "approved" | "rejected";
      rejectionReason?: string;
    }
  >({
    mutationFn: async ({ id, status, rejectionReason }) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}/verify-membership`,
        { status, rejectionReason },
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_STATS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useUpdateCashbackStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, ApiError, IUpdateCashbackStatusRequest>(
    {
      mutationFn: async ({ cashbackId, ...payload }) => {
        const response = await apiClient.put<ApiResponse<unknown>>(
          `${API_ADMIN_CASHBACKS_URL}/${cashbackId}/status`,
          payload,
        );
        return response.data;
      },
      onSuccess: () => {
        return Promise.all([
          queryClient.invalidateQueries({
            queryKey: ADMIN_CASHBACKS_QUERY_KEY,
          }),
          queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
        ]);
      },
    },
  );
};

export const useBulkPrintCardsMutation = () => {
  return useMutation<Blob, ApiError, string[]>({
    mutationFn: async (userIds) => {
      const response = await apiClient.post(
        API_ADMIN_BULK_PRINT_URL,
        { userIds },
        { responseType: "blob" },
      );
      return response.data as Blob;
    },
  });
};

export const useResetMemberPasswordMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, ApiError, string>({
    mutationFn: async (id) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}/reset-password`,
      );
      return response.data;
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY });
    },
  });
};

export const useForceEmailVerificationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, ApiError, string>({
    mutationFn: async (id) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}/force-email-verification`,
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useUpdateAccountStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    ApiError,
    { id: string; status: string }
  >({
    mutationFn: async ({ id, status }) => {
      const response = await apiClient.put<ApiResponse<unknown>>(
        `${API_ADMIN_MEMBERS_URL}/${id}/account-status`,
        { status },
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_MEMBERS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useCreateAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, ApiError, ICreateAdminRequest>({
    mutationFn: async (adminData) => {
      const response = await apiClient.post<ApiResponse<unknown>>(
        API_ADMIN_ADMINS_URL,
        adminData,
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_ADMINS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useUpdateAdminRoleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    ApiError,
    { id: string; role: string }
  >({
    mutationFn: async ({ id, role }) => {
      const response = await apiClient.put<ApiResponse<unknown>>(
        `${API_ADMIN_ADMINS_URL}/${id}/role`,
        { role },
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_ADMINS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

export const useDeleteAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, ApiError, string>({
    mutationFn: async (id) => {
      const response = await apiClient.delete<ApiResponse<unknown>>(
        `${API_ADMIN_ADMINS_URL}/${id}`,
      );
      return response.data;
    },
    onSuccess: () => {
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_ADMINS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ADMIN_LOGS_QUERY_KEY }),
      ]);
    },
  });
};

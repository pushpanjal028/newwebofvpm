import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  ICoordinatorDashboardDTO,
  IListPublicMembersParams,
  IMemberStatusDTO,
  IPublicMemberDTO,
  IVerifiedMemberDTO,
  TCoordinatorDashboardResponse,
  TInfiniteMembersParams,
  TMemberStatusResponse,
  TPublicMembersResponse,
  TVerifiedMemberResponse,
} from "@/module/members/types";
import {
  API_COORDINATOR_DASHBOARD_URL,
  API_MEMBER_STATUS_URL,
  API_MEMBER_VERIFY_URL,
  API_MEMBERS_URL,
  COORDINATOR_DASHBOARD_QUERY_KEY,
  MEMBER_STATUS_QUERY_KEY,
  MEMBER_VERIFY_QUERY_KEY,
  PUBLIC_MEMBERS_QUERY_KEY,
} from "@/module/members/utils/constants";
import type { ApiError } from "@/types/api-response";
import type { PaginatedResponse } from "@/types/pagination";

export const usePublicMembersQuery = (
  params: IListPublicMembersParams = { page: 1, pageSize: 25 },
) => {
  return useQuery<PaginatedResponse<IPublicMemberDTO>, ApiError>({
    queryKey: [...PUBLIC_MEMBERS_QUERY_KEY, params],
    queryFn: async ({ signal }) => {
      const response = await apiClient.get<TPublicMembersResponse>(
        API_MEMBERS_URL,
        {
          params: {
            page: params.page ?? 1,
            pageSize: params.pageSize ?? 25,
            ...(params.search ? { search: params.search } : {}),
            ...(params.org ? { org: params.org } : {}),
            ...(params.state ? { state: params.state } : {}),
            ...(params.city ? { city: params.city } : {}),
          },
          signal,
        },
      );
      return response.data.data;
    },
    placeholderData: keepPreviousData,
  });
};

export const useInfinitePublicMembersQuery = (
  filters: TInfiniteMembersParams = {},
) => {
  return useInfiniteQuery<
    PaginatedResponse<IPublicMemberDTO>,
    ApiError
  >({
    queryKey: [...PUBLIC_MEMBERS_QUERY_KEY, "infinite", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const response = await apiClient.get<TPublicMembersResponse>(
        API_MEMBERS_URL,
        {
          params: {
            page: pageParam,
            pageSize: filters.pageSize ?? 12,
            ...(filters.search ? { search: filters.search } : {}),
            ...(filters.org ? { org: filters.org } : {}),
            ...(filters.state ? { state: filters.state } : {}),
            ...(filters.city ? { city: filters.city } : {}),
          },
          signal,
        },
      );
      return response.data.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage
        ? (lastPage.pagination.nextPage ?? undefined)
        : undefined,
  });
};

export const useMemberVerificationQuery = (
  membershipId: string,
  enabled = true,
) => {
  return useQuery<IVerifiedMemberDTO, ApiError>({
    queryKey: MEMBER_VERIFY_QUERY_KEY(membershipId),
    queryFn: async () => {
      const response = await apiClient.get<TVerifiedMemberResponse>(
        API_MEMBER_VERIFY_URL(membershipId),
      );
      return response.data.data;
    },
    enabled: Boolean(membershipId) && enabled,
    retry: false,
  });
};

export const useMemberStatusQuery = (emailOrPhone: string) => {
  return useQuery<IMemberStatusDTO, ApiError>({
    queryKey: MEMBER_STATUS_QUERY_KEY(emailOrPhone),
    queryFn: async () => {
      const response = await apiClient.get<TMemberStatusResponse>(
        API_MEMBER_STATUS_URL(emailOrPhone),
      );
      return response.data.data;
    },
    enabled: Boolean(emailOrPhone),
    retry: false,
  });
};

export const useCoordinatorDashboardQuery = () => {
  return useQuery<ICoordinatorDashboardDTO, ApiError>({
    queryKey: COORDINATOR_DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      const response = await apiClient.get<TCoordinatorDashboardResponse>(
        API_COORDINATOR_DASHBOARD_URL,
      );
      return response.data.data;
    },
  });
};

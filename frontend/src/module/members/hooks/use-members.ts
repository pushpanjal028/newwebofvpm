import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api";
import type {
  ICoordinatorDashboardDTO,
  IMemberStatusDTO,
  IPublicMemberDTO,
  IVerifiedMemberDTO,
  TCoordinatorDashboardResponse,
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

export const usePublicMembersQuery = () => {
  return useQuery<IPublicMemberDTO[], ApiError>({
    queryKey: PUBLIC_MEMBERS_QUERY_KEY,
    queryFn: async () => {
      const response =
        await apiClient.get<TPublicMembersResponse>(API_MEMBERS_URL);
      return response.data.data;
    },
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

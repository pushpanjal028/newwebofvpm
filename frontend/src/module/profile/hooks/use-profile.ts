import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { clearAuth } from "@/api/client";
import { apiClient } from "@/lib/api";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { CURRENT_USER_QUERY_KEY } from "@/lib/constants/query-keys";
import { isClient } from "@/lib/utils/is-client";
import {
	API_CHANGE_PASSWORD_URL,
	API_DELETE_PROFILE_URL,
	API_PROFILE_URL,
	API_UPDATE_PROFILE_URL,
} from "@/module/profile/api-routes";
import type {
	ChangePasswordRequest,
	ProfileData,
	TChangePasswordResponse,
	TDeleteProfileResponse,
	TProfileResponse,
	TUpdateProfileResponse,
	UpdateProfileRequest,
} from "@/module/profile/types";
import { PROFILE_QUERY_KEY } from "@/module/profile/utils/constants";
import type { ApiError } from "@/types/api-response";

function syncStoredUser(user: ProfileData) {
	if (!isClient()) return;
	localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(user));
}

export const useProfileQuery = () => {
	return useQuery<ProfileData, ApiError>({
		queryKey: PROFILE_QUERY_KEY,
		queryFn: async () => {
			const response = await apiClient.get<TProfileResponse>(API_PROFILE_URL);
			const user = response.data.data;
			syncStoredUser(user);
			return user;
		},
	});
};

export const useUpdateProfileMutation = () => {
	const queryClient = useQueryClient();

	return useMutation<ProfileData, ApiError, UpdateProfileRequest>({
		mutationFn: async (body) => {
			const response = await apiClient.put<TUpdateProfileResponse>(API_UPDATE_PROFILE_URL, body);
			const user = response.data.data.user;
			syncStoredUser(user);
			return user;
		},
		onSuccess: (updatedUser) => {
			queryClient.setQueryData<ProfileData>(PROFILE_QUERY_KEY, (prev) =>
				prev ? { ...prev, ...updatedUser } : updatedUser,
			);
			return Promise.all([
				queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY }),
				queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY }),
			]);
		},
	});
};

export const useChangePasswordMutation = () => {
	return useMutation<TChangePasswordResponse["data"], ApiError, ChangePasswordRequest>({
		mutationFn: async (body) => {
			const response = await apiClient.post<TChangePasswordResponse>(API_CHANGE_PASSWORD_URL, body);
			return response.data.data;
		},
	});
};

export const useDeleteProfileMutation = () => {
	const queryClient = useQueryClient();

	return useMutation<TDeleteProfileResponse["data"], ApiError, void>({
		mutationFn: async () => {
			const response = await apiClient.delete<TDeleteProfileResponse>(API_DELETE_PROFILE_URL);
			return response.data.data;
		},
		onSuccess: () => {
			clearAuth();
			if (isClient()) {
				window.dispatchEvent(new Event(AUTH_EVENTS.STORAGE));
			}
			queryClient.clear();
		},
	});
};

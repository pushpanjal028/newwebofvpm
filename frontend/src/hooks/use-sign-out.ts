import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { routes } from "@/config/routes";
import { apiClient } from "@/lib/api";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { clearCookies } from "@/lib/utils/cookies";
import { isClient } from "@/lib/utils/is-client";
import { useMenuStore } from "@/stores/menu-store";
import type { ApiError, ApiResponse } from "@/types/api-response";

export const useLogoutMutation = () => {
  return useMutation<ApiResponse<null>, ApiError, void>({
    mutationFn: async () => {
      const response = await apiClient.post<ApiResponse<null>>("/auth/logout");
      return response.data;
    },
  });
};

export const useSignOut = (redirectTo: string = routes.auth.login) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const resetMenu = useMenuStore((state) => state.resetMenu);
  const logout = useLogoutMutation();

  const signOut = async () => {
    try {
      await logout.mutateAsync();
    } catch {
      // Clear local session state even if the backend session already expired.
    } finally {
      clearCookies();
      if (isClient()) {
        localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
        localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
        window.dispatchEvent(new Event(AUTH_EVENTS.STORAGE));
      }
      resetMenu();
      queryClient.clear();
      router.replace(redirectTo);
    }
  };

  return {
    signOut,
    isSigningOut: logout.isPending,
  };
};

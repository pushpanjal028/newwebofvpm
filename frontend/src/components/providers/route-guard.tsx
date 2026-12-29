"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { getRoleHomeRoute, routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { USER_TYPE } from "@/lib/constants/cookies";
import { useMenuStore } from "@/stores/menu-store";

interface RouteGuardProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function RouteGuard({ children, requireAdmin = false }: RouteGuardProps) {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const setMenuForUser = useMenuStore((state) => state.setMenuForUser);

  useEffect(() => {
    if (currentUser.isLoading) {
      return;
    }

    if (currentUser.isError || !currentUser.data) {
      router.replace(routes.auth.login);
      return;
    }

    const user = currentUser.data;
    setMenuForUser(user);

    if (requireAdmin && !user.isAdmin && user.userType !== USER_TYPE.ADMIN) {
      router.replace(getRoleHomeRoute(user.userType));
    }
  }, [
    currentUser.data,
    currentUser.isError,
    currentUser.isLoading,
    requireAdmin,
    router,
    setMenuForUser,
  ]);

  if (currentUser.isLoading || !currentUser.data) {
    return null;
  }

  if (
    requireAdmin &&
    !currentUser.data.isAdmin &&
    currentUser.data.userType !== USER_TYPE.ADMIN
  ) {
    return null;
  }

  return <>{children}</>;
}

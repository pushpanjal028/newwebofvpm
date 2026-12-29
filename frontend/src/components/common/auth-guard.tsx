"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { routes } from "@/config/routes";
import { AUTH_STORAGE_KEYS } from "@/lib/constants/auth";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
    const user = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
    if (!token || !user) {
      router.replace(routes.auth.login);
      return;
    }
    setAuthorized(true);
  }, [router]);

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
    const user = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
    if (!token || !user) {
      router.replace(routes.auth.login);
      return;
    }
    try {
      const parsed = JSON.parse(user) as { isAdmin?: boolean };
      if (!parsed.isAdmin) {
        router.replace(routes.account.dashboard);
        return;
      }
      setAuthorized(true);
    } catch {
      router.replace(routes.auth.login);
    }
  }, [router]);

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}

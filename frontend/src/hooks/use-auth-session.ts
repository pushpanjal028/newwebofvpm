"use client";

import { useCallback, useEffect, useState } from "react";

import { useCurrentUser } from "@/hooks/use-current-user";
import { AUTH_EVENTS } from "@/lib/constants/auth";
import { getUserCookies } from "@/lib/utils/cookies";

/**
 * Tracks client-side authentication state from the session cookie and current user query.
 */
export function useAuthSession() {
  const [hasSessionCookie, setHasSessionCookie] = useState(false);

  const refreshSessionCookie = useCallback(() => {
    const { userId } = getUserCookies();
    setHasSessionCookie(Boolean(userId));
  }, []);

  useEffect(() => {
    refreshSessionCookie();
    window.addEventListener(AUTH_EVENTS.STORAGE, refreshSessionCookie);
    return () =>
      window.removeEventListener(AUTH_EVENTS.STORAGE, refreshSessionCookie);
  }, [refreshSessionCookie]);

  const currentUser = useCurrentUser({ enabled: hasSessionCookie });
  const user = hasSessionCookie && currentUser.data ? currentUser.data : null;
  const isLoggedIn = Boolean(user);
  const isSessionLoading = Boolean(hasSessionCookie && currentUser.isLoading);

  const clearSessionCookieState = useCallback(() => {
    setHasSessionCookie(false);
  }, []);

  return {
    user,
    isLoggedIn,
    isSessionLoading,
    hasSessionCookie,
    clearSessionCookieState,
  };
}

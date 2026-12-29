"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { type ReactNode, useState } from "react";
import { Toaster } from "react-hot-toast";
import { env } from "@/env.mjs";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
          },
        },
      }),
  );

  const googleClientId =
    env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "dummy_client_id";

  return (
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider clientId={googleClientId}>
        {children}
        <Toaster position="top-right" />
      </GoogleOAuthProvider>
    </QueryClientProvider>
  );
}

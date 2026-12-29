"use client";

import type { ReactNode } from "react";

import { RouteGuard } from "@/components/providers/route-guard";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  return <RouteGuard>{children}</RouteGuard>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  return <RouteGuard requireAdmin>{children}</RouteGuard>;
}

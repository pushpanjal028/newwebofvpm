import { Suspense } from "react";

import { AdminRoute } from "@/components/common/auth-guard";
import AdminDashboard from "@/features/admin/AdminDashboard";

export default function AdminDashboardPage() {
  return (
    <AdminRoute>
      <Suspense fallback={null}>
        <AdminDashboard />
      </Suspense>
    </AdminRoute>
  );
}

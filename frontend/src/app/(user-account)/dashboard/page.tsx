import { ProtectedRoute } from "@/components/common/auth-guard";
import UserDashboard from "@/features/dashboard/UserDashboard";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <UserDashboard />
    </ProtectedRoute>
  );
}

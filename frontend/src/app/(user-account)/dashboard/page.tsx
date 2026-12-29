import { ProtectedRoute } from "@/components/common/auth-guard";
import MemberDashboard from "@/module/profile/templates/member-dashboard";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <MemberDashboard />
    </ProtectedRoute>
  );
}

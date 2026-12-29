import { ProtectedRoute } from "@/components/common/auth-guard";
import IdCard from "@/features/members/IdCard";

export default function IdCardPage() {
  return (
    <ProtectedRoute>
      <IdCard />
    </ProtectedRoute>
  );
}

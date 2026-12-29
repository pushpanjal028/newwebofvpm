import { Suspense } from "react";
import Registration from "@/features/auth/Registration";

export default function RegistrationPage() {
  return (
    <Suspense fallback={null}>
      <Registration />
    </Suspense>
  );
}

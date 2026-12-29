import { Suspense } from "react";
import Success from "@/features/payment/Success";

export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <Success />
    </Suspense>
  );
}

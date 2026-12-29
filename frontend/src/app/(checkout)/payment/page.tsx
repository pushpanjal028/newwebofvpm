import { Suspense } from "react";
import Payment from "@/features/payment/Payment";

export default function PaymentPage() {
  return (
    <Suspense fallback={null}>
      <Payment />
    </Suspense>
  );
}

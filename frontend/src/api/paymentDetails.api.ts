import { fetchWithAuth } from "./client";

export const getPaymentDetails = async () => {
  const res = await fetchWithAuth("/payment-details");
  return res?.data ?? res;
};

export const updatePaymentDetails = async (data: Record<string, unknown>) => {
  const res = await fetchWithAuth("/payment-details", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = res?.data ?? res;
  return { ...payload, message: res?.message };
};

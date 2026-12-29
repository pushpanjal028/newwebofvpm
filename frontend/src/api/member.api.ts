import { fetchWithAuth } from "./client";

export const getPublicMembers = async () => {
  const res = await fetchWithAuth("/members");
  return res?.data ?? res;
};

export const getPublicVerification = async (membershipId: string) => {
  const res = await fetchWithAuth(`/members/verify/${membershipId}`);
  return res?.data ?? res;
};

export const getMemberStatus = async (emailOrPhone: string) => {
  const res = await fetchWithAuth(
    `/members/status/${encodeURIComponent(emailOrPhone)}`,
  );
  return res?.data ?? res;
};

export const getCoordinatorDashboard = async () => {
  const res = await fetchWithAuth("/members/coordinator");
  return res?.data ?? res;
};

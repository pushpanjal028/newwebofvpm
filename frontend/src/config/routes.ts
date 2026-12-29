import { USER_TYPE } from "@/lib/constants/cookies";

export const routes = {
  home: "/",
  about: "/about",
  academy: "/academy",
  gallery: "/gallery",
  members: "/members",
  news: "/news",
  contact: "/contact",
  verify: (membershipId: string) =>
    `/verify/${encodeURIComponent(membershipId)}`,
  auth: {
    login: "/login",
    registration: "/registration",
    register: "/register",
    verifyEmail: "/verify-email",
  },
  checkout: {
    payment: "/payment",
    success: "/success",
    cancel: "/cancel",
  },
  account: {
    dashboard: "/dashboard",
    idCard: (membershipId: string) =>
      `/id-card/${encodeURIComponent(membershipId)}`,
  },
  admin: {
    dashboard: "/admin/dashboard",
  },
} as const;

export const ROLE_HOME_ROUTES = {
  [USER_TYPE.ADMIN]: routes.admin.dashboard,
  [USER_TYPE.MEMBER]: routes.account.dashboard,
} as const;

export const AUTH_ROUTES = [routes.auth.login, routes.auth.register] as const;

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/admin",
  "/id-card",
] as const;

export function getRoleHomeRoute(userType?: string): string {
  if (userType === USER_TYPE.ADMIN) {
    return ROLE_HOME_ROUTES[USER_TYPE.ADMIN];
  }
  return ROLE_HOME_ROUTES[USER_TYPE.MEMBER];
}

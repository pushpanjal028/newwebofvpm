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

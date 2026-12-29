export const COOKIE_NAME = {
  TOKEN: "token",
  REFRESH_TOKEN: "refreshToken",
  USER_TYPE: "userType",
  USER_ID: "userId",
} as const;

export type CookieName = (typeof COOKIE_NAME)[keyof typeof COOKIE_NAME];

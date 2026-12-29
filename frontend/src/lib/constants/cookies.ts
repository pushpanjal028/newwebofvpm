export const COOKIES = {
  TOKEN: "token",
  REFRESH_TOKEN: "refreshToken",
  USER_TYPE: "userType",
  USER_ID: "userId",
} as const;

export type COOKIES = (typeof COOKIES)[keyof typeof COOKIES];

export const USER_TYPE = {
  ADMIN: "admin",
  MEMBER: "member",
} as const;

export type USER_TYPE = (typeof USER_TYPE)[keyof typeof USER_TYPE];

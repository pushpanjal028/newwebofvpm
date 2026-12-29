import type { CookieOptions } from "express";
import { envConfig } from "@/config/env";
import { SERVER_ENV } from "@/enums/common.enum";

const isSecure =
  envConfig.NODE_ENV === SERVER_ENV.PRODUCTION ||
  envConfig.NODE_ENV === SERVER_ENV.STAGING;

const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const defaultCookieOptions: CookieOptions = {
  path: "/",
  ...(envConfig.COOKIE_DOMAIN_NAME
    ? { domain: envConfig.COOKIE_DOMAIN_NAME }
    : {}),
  secure: isSecure,
  sameSite: "lax",
  maxAge: MAX_AGE,
};

export const httpOnlyCookieOptions: CookieOptions = {
  ...defaultCookieOptions,
  httpOnly: true,
};

export const publicCookieOptions: CookieOptions = {
  ...defaultCookieOptions,
  httpOnly: false,
};

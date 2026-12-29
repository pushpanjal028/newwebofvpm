import {
  deleteCookie as deleteCookieNext,
  getCookie as getCookieNext,
  setCookie as setCookieNext,
} from "cookies-next";

import { COOKIES, USER_TYPE } from "@/lib/constants/cookies";

export const getCookie = (key: COOKIES): string | undefined => {
  const value = getCookieNext(key);
  return typeof value === "string" ? value : undefined;
};

export const setCookie = (key: COOKIES, value: string): void => {
  setCookieNext(key, value, { path: "/" });
};

export const deleteCookie = (key: COOKIES): void => {
  deleteCookieNext(key, { path: "/" });
};

export const getUserCookies = () => {
  return {
    userType: getCookie(COOKIES.USER_TYPE) as USER_TYPE | undefined,
    userId: getCookie(COOKIES.USER_ID),
  };
};

export const clearCookies = (): void => {
  deleteCookie(COOKIES.USER_TYPE);
  deleteCookie(COOKIES.USER_ID);
  deleteCookie(COOKIES.TOKEN);
};

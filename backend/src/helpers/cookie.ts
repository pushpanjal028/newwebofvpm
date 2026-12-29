import type { Response } from "express";
import {
  defaultCookieOptions,
  httpOnlyCookieOptions,
  publicCookieOptions,
} from "@/config/cookies";
import { COOKIE_NAME } from "@/constants/cookies";
import type { IUserDocument } from "@/db/models/user";
import { USER_TYPE } from "@/enums/common.enum";

export interface SetAuthCookiesPayload {
  token: string;
  refreshToken: string;
  user: Pick<IUserDocument, "_id" | "isAdmin">;
}

export const cookieHelper = {
  setAuthCookies(res: Response, payload: SetAuthCookiesPayload): void {
    const { token, refreshToken, user } = payload;
    const userType = user.isAdmin ? USER_TYPE.ADMIN : USER_TYPE.MEMBER;

    res.cookie(COOKIE_NAME.TOKEN, token, httpOnlyCookieOptions);
    res.cookie(COOKIE_NAME.REFRESH_TOKEN, refreshToken, httpOnlyCookieOptions);
    res.cookie(COOKIE_NAME.USER_TYPE, userType, publicCookieOptions);
    res.cookie(COOKIE_NAME.USER_ID, user._id.toString(), publicCookieOptions);
  },

  clearAuthCookies(res: Response): void {
    const clearOptions = {
      path: defaultCookieOptions.path,
      ...(defaultCookieOptions.domain
        ? { domain: defaultCookieOptions.domain }
        : {}),
      secure: defaultCookieOptions.secure,
      sameSite: defaultCookieOptions.sameSite,
    };

    res.clearCookie(COOKIE_NAME.TOKEN, clearOptions);
    res.clearCookie(COOKIE_NAME.REFRESH_TOKEN, clearOptions);
    res.clearCookie(COOKIE_NAME.USER_TYPE, clearOptions);
    res.clearCookie(COOKIE_NAME.USER_ID, clearOptions);
  },
};

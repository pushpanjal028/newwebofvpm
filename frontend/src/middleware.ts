import { type NextRequest, NextResponse } from "next/server";

import {
  AUTH_ROUTES,
  getRoleHomeRoute,
  PROTECTED_ROUTE_PREFIXES,
  routes,
} from "@/config/routes";
import { COOKIES, USER_TYPE } from "@/lib/constants/cookies";

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isAuthPath(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIES.TOKEN)?.value;
  const userType = request.cookies.get(COOKIES.USER_TYPE)?.value;

  if (!token && isProtectedPath(pathname)) {
    return NextResponse.redirect(new URL(routes.auth.login, request.url));
  }

  if (token && isAuthPath(pathname)) {
    return NextResponse.redirect(
      new URL(getRoleHomeRoute(userType), request.url),
    );
  }

  if (
    token &&
    pathname.startsWith("/admin") &&
    userType !== USER_TYPE.ADMIN
  ) {
    return NextResponse.redirect(
      new URL(routes.account.dashboard, request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/id-card/:path*",
    "/login",
    "/register",
    "/registration",
  ],
};

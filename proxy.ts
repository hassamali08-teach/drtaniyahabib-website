import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

/**
 * Route protection for /dashboard. Next.js 16 renamed middleware.ts to
 * proxy.ts (same mechanism, new name) — see AGENTS.md.
 */
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;

  if (!pathname.startsWith("/dashboard")) {
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const adminOnly =
    pathname.startsWith("/dashboard/staff") ||
    pathname.startsWith("/dashboard/settings") ||
    pathname.startsWith("/dashboard/revenue");

  if (adminOnly && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard/leads", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*"],
};

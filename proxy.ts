import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { isElevated } from "@/lib/roles";

/**
 * Route protection. Next.js 16 renamed middleware.ts to proxy.ts (same
 * mechanism, new name) — see AGENTS.md.
 *
 * Two realms: /dashboard for staff, /account for patients. A session of the
 * wrong kind is treated exactly like no session, so a signed-in patient
 * hitting the dashboard is sent to the staff login rather than let through.
 */
const PATIENT_PUBLIC = ["/account/login", "/account/signup"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;
  const origin = req.nextUrl.origin;

  if (pathname.startsWith("/dashboard")) {
    if (!user || user.kind !== "staff") {
      const loginUrl = new URL("/login", origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const ownerOnly =
      pathname.startsWith("/dashboard/staff") ||
      pathname.startsWith("/dashboard/settings") ||
      pathname.startsWith("/dashboard/revenue");

    if (ownerOnly && !isElevated(user.role)) {
      return NextResponse.redirect(new URL("/dashboard/leads", origin));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/account")) {
    if (PATIENT_PUBLIC.some((p) => pathname === p)) {
      // Already signed in as a patient? Skip the login page.
      if (user?.kind === "patient") {
        return NextResponse.redirect(new URL("/account", origin));
      }
      return NextResponse.next();
    }

    if (!user || user.kind !== "patient") {
      const loginUrl = new URL("/account/login", origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/account/:path*"],
};

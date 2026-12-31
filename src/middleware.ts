import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, adminSessionValid } from "@/lib/admin-session-edge";
import { isBareRoute } from "@/lib/bare-routes";
import { updateSession } from "@/utils/supabase/middleware";

/** Paths that must stay reachable without an admin cookie. */
const PUBLIC_ADMIN_API = new Set(["/api/admin/login", "/api/admin/logout", "/api/admin/visual-builder/session"]);

function withCookies(from: NextResponse, onto: NextResponse) {
  from.cookies.getAll().forEach((c) => onto.cookies.set(c.name, c.value));
  return onto;
}

function nextWithPath(request: NextRequest, pathname: string) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/api/admin")) {
    if (pathname.startsWith("/api/")) {
      return nextWithPath(request, pathname);
    }
    if (isBareRoute(pathname)) {
      return nextWithPath(request, pathname);
    }
    try {
      const sessionResponse = await updateSession(request);
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set("x-pathname", pathname);
      const merged = NextResponse.next({ request: { headers: requestHeaders } });
      sessionResponse.cookies.getAll().forEach((c) => merged.cookies.set(c.name, c.value));
      return merged;
    } catch {
      return nextWithPath(request, pathname);
    }
  }

  const sessionResponse = NextResponse.next({ request });
  if (PUBLIC_ADMIN_API.has(pathname)) {
    return sessionResponse;
  }

  const cookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!(await adminSessionValid(cookie))) {
    const unauthorized = NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    return withCookies(sessionResponse, unauthorized);
  }

  return sessionResponse;
}

export const config = {
  matcher: [
    "/api/admin/:path*",
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
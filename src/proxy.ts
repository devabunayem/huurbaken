import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { ADMIN_COOKIE_NAME, verifyAdminSession } from "@/lib/admin/session";
import { routing } from "./i18n/routing";

const handleIntl = createIntlMiddleware(routing);

function applyAdminHeaders(res: NextResponse): NextResponse {
  res.headers.set("Cache-Control", "no-store, max-age=0");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (isAdminPage || isAdminApi) {
    if (pathname === "/api/admin/login" || pathname === "/api/admin/logout") {
      return applyAdminHeaders(NextResponse.next());
    }

    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const secret = process.env.ADMIN_SESSION_SECRET;
    const session = await verifyAdminSession(token, secret);
    const isAdmin = Boolean(session && session.role === "admin");

    if (pathname === "/admin/login") {
      if (isAdmin) {
        return applyAdminHeaders(
          NextResponse.redirect(new URL("/admin", request.url))
        );
      }
      return applyAdminHeaders(NextResponse.next());
    }

    if (!isAdmin) {
      if (isAdminApi) {
        return applyAdminHeaders(
          NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        );
      }
      const res = NextResponse.redirect(new URL("/admin/login", request.url));
      if (token) {
        res.cookies.delete(ADMIN_COOKIE_NAME);
      }
      return applyAdminHeaders(res);
    }

    return applyAdminHeaders(NextResponse.next());
  }

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/_vercel") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  return handleIntl(request);
}

export const config = {
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};

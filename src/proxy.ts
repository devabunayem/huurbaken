import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import createIntlMiddleware from "next-intl/middleware";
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
    // Allow unauthenticated access to login/logout API endpoints
    if (pathname === "/api/admin/login" || pathname === "/api/admin/logout") {
      return applyAdminHeaders(NextResponse.next());
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnon) {
      if (isAdminApi) {
        return applyAdminHeaders(
          NextResponse.json({ error: "Supabase not configured" }, { status: 503 })
        );
      }
      if (pathname !== "/admin/login") {
        return applyAdminHeaders(
          NextResponse.redirect(new URL("/admin/login", request.url))
        );
      }
      return applyAdminHeaders(NextResponse.next());
    }

    let response = NextResponse.next({ request });

    const supabase = createServerClient(supabaseUrl, supabaseAnon, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isAdmin = Boolean(user && user.app_metadata?.role === "admin");

    if (pathname === "/admin/login") {
      if (isAdmin) {
        return applyAdminHeaders(
          NextResponse.redirect(new URL("/admin", request.url))
        );
      }
      return applyAdminHeaders(response);
    }

    if (!isAdmin) {
      if (isAdminApi) {
        return applyAdminHeaders(
          NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        );
      }
      return applyAdminHeaders(
        NextResponse.redirect(new URL("/admin/login", request.url))
      );
    }

    return applyAdminHeaders(response);
  }

  // Exclude non-admin /api, _next, _vercel, static files from i18n routing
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

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_REWRITE_HEADER,
  getAdminPath,
  getAdminRewriteToken,
  INTERNAL_ADMIN_ROUTE,
} from "@/lib/adminConfig";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  const adminPath = getAdminPath();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(ADMIN_REWRITE_HEADER);

  // Keep the internal route folder unreachable directly
  if (
    (pathname === INTERNAL_ADMIN_ROUTE ||
      pathname.startsWith(`${INTERNAL_ADMIN_ROUTE}/`)) &&
    adminPath !== INTERNAL_ADMIN_ROUTE
  ) {
    const notFoundUrl = new URL("/__not_found__", request.url);
    return NextResponse.rewrite(notFoundUrl, {
      request: { headers: requestHeaders },
    });
  }

  const isAdminRequest = pathname === adminPath;
  const isAuthRequest = pathname.startsWith("/auth/");

  if (!isAdminRequest && !isAuthRequest) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  if (isAdminRequest) {
    requestHeaders.set(ADMIN_REWRITE_HEADER, getAdminRewriteToken());
  }

  const createResponse = () => {
    const res = isAdminRequest
      ? NextResponse.rewrite(
          new URL(
            `${INTERNAL_ADMIN_ROUTE}${request.nextUrl.search}`,
            request.url,
          ),
          { request: { headers: requestHeaders } },
        )
      : NextResponse.next({ request: { headers: requestHeaders } });

    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  };

  let response = createResponse();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = createResponse();
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    });

    await supabase.auth.getClaims();
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!$|_next/static|_next/image|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml|api/revalidate|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|pdf|html|ico)$).*)",
  ],
};

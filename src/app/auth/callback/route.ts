import { NextResponse, type NextRequest } from "next/server";
import { getAdminPath, isAuthorizedAdminEmail } from "@/lib/adminConfig";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const errorCode = searchParams.get("error_code");
  const adminPath = getAdminPath();

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const redirectBase =
    process.env.NODE_ENV === "development" || !forwardedHost
      ? origin
      : `${forwardedProto}://${forwardedHost}`;

  if (error || errorCode) {
    if (errorCode === "signup_disabled" || error === "access_denied") {
      return NextResponse.redirect(
        `${redirectBase}${adminPath}?error=unauthorized`,
      );
    }

    if (
      errorCode === "flow_state_already_used" ||
      errorCode === "flow_state_expired"
    ) {
      return NextResponse.redirect(
        `${redirectBase}${adminPath}?error=session_expired`,
      );
    }

    return NextResponse.redirect(
      `${redirectBase}${adminPath}?error=oauth_failed`,
    );
  }

  if (!code) {
    return NextResponse.redirect(`${redirectBase}${adminPath}?error=missing_code`);
  }

  const supabase = await createServerSupabaseClient();
  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return NextResponse.redirect(`${redirectBase}${adminPath}?error=oauth_failed`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAuthorizedAdminEmail(user.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${redirectBase}${adminPath}?error=unauthorized`);
  }

  return NextResponse.redirect(`${redirectBase}${adminPath}`);
}

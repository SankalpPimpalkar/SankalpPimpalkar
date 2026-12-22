import { NextResponse, type NextRequest } from "next/server";
import { getAdminPath, isAuthorizedAdminEmail } from "@/lib/adminConfig";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const adminPath = getAdminPath();

  const forwardedHost = request.headers.get("x-forwarded-host");
  const redirectBase =
    process.env.NODE_ENV === "development" || !forwardedHost
      ? origin
      : `https://${forwardedHost}`;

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

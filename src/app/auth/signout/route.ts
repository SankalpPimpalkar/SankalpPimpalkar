import { NextResponse, type NextRequest } from "next/server";
import { getAdminPath } from "@/lib/adminConfig";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();

  const adminPath = getAdminPath();
  const origin = new URL(request.url).origin;
  const forwardedHost = request.headers.get("x-forwarded-host");
  const redirectBase =
    process.env.NODE_ENV === "development" || !forwardedHost
      ? origin
      : `https://${forwardedHost}`;

  return NextResponse.redirect(`${redirectBase}${adminPath}`, {
    status: 303,
  });
}

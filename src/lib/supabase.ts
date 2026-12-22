import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const STORAGE_BUCKET =
  process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET?.trim() || "portfolio";

export function getSupabaseServerClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function resolveStorageUrl(
  pathOrUrl: string | null | undefined,
): string | null {
  const value = pathOrUrl?.trim();
  if (!value) {
    return null;
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/")
  ) {
    return value;
  }

  const client = getSupabaseServerClient();
  if (!client) {
    return null;
  }

  const cleanPath = value.replace(/^\/+/, "");
  return client.storage.from(STORAGE_BUCKET).getPublicUrl(cleanPath).data
    .publicUrl;
}

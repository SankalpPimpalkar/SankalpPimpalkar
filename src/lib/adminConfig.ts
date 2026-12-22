import { createHash } from "node:crypto";

export const ADMIN_EMAIL = "sankalp.pimpalkar.dev@gmail.com";
export const INTERNAL_ADMIN_ROUTE = "/internal-studio";
export const ADMIN_REWRITE_HEADER = "x-admin-rewrite-token";

export function getAdminPath(): string {
  const raw = process.env.ADMIN_PATH?.trim() || "/sp-studio";
  const withLeadingSlash = raw.startsWith("/") ? raw : `/${raw}`;
  const normalized = withLeadingSlash.replace(/\/+$/, "");

  if (!normalized || normalized === "/") {
    return "/sp-studio";
  }

  return normalized;
}

export function getAdminRewriteToken(): string {
  const seed = `${getAdminPath()}|${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""}|${process.env.REVALIDATE_SECRET || ""}`;
  return createHash("sha256").update(seed).digest("hex");
}

export function isAuthorizedAdminEmail(
  email: string | null | undefined,
): boolean {
  return email?.trim().toLowerCase() === ADMIN_EMAIL;
}

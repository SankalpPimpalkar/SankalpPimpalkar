"use client";

import { useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface AdminLoginViewProps {
  error?: string;
  currentEmail?: string | null;
}

const errorMessages: Record<string, string> = {
  unauthorized:
    "That Google account is not authorized to manage this portfolio.",
  missing_code: "Sign-in response was missing an authorization code.",
  session_expired:
    "Sign-in session expired or was already used. Please click Continue with Google to try again.",
  oauth_failed: "Google sign-in failed. Please try again.",
};

export function AdminLoginView({ error, currentEmail }: AdminLoginViewProps) {
  const [loading, setLoading] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setLoading(true);
    setClientError(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (oauthError) {
        setClientError(oauthError.message);
        setLoading(false);
      }
    } catch (err) {
      setClientError(
        err instanceof Error ? err.message : "Could not start sign-in.",
      );
      setLoading(false);
    }
  }

  const displayError =
    clientError || (error ? errorMessages[error] || error : null);

  return (
    <section className="max-w-md py-12">
      <h1 className="text-2xl font-normal tracking-[-0.015em] text-[#141413]">
        Portfolio Studio
      </h1>
      <p className="mt-2 text-[15.5px] leading-[1.68] text-[#4a4945]">
        Sign in with the authorized Google account to manage content, links, and
        resume files.
      </p>

      {currentEmail && (
        <p className="mt-4 border-l-2 border-[#b8b6ae] pl-3 text-sm text-[#4a4945]">
          Currently signed in as <strong>{currentEmail}</strong>, which does not
          have access.
        </p>
      )}

      {displayError && (
        <p className="mt-4 border-l-2 border-[#8c3a32] pl-3 text-sm text-[#8c3a32]">
          {displayError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="cursor-pointer border border-[#141413] bg-[#141413] px-5 py-2 text-sm text-[#fdfdfc] transition-colors hover:bg-[#2c2c29] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Redirecting to Google..." : "Continue with Google"}
        </button>

        {currentEmail && (
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="cursor-pointer text-sm text-[#141413] underline decoration-[#b8b6ae] underline-offset-[3px] transition-colors hover:decoration-[#141413]"
            >
              Sign out
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { StatusNotice } from "./ui";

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
    <section className="mx-auto max-w-md py-10 sm:py-16">
      <div className="rounded-lg border border-[#e5e4df] bg-white p-6 sm:border-0 sm:bg-transparent sm:p-0">
        <h1 className="text-2xl font-normal tracking-[-0.015em] text-[#141413]">
          Portfolio Studio
        </h1>
        <p className="mt-2 text-[15.5px] leading-[1.68] text-[#4a4945]">
          Sign in with the authorized Google account to manage content, links,
          and resume files.
        </p>

        {currentEmail && (
          <p className="mt-4 rounded-md border border-[#e5e4df] bg-[#f7f6f2] px-3 py-2 text-sm text-[#4a4945]">
            Currently signed in as{" "}
            <strong className="break-all">{currentEmail}</strong>, which does
            not have access.
          </p>
        )}

        {displayError && (
          <div className="mt-4">
            <StatusNotice message={displayError} isError />
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="inline-flex min-h-[48px] w-full cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#141413] bg-[#141413] px-5 py-2.5 text-sm font-medium text-[#fdfdfc] transition-colors hover:bg-[#2c2c29] active:bg-[#2c2c29] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[42px] sm:w-auto"
          >
            {loading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {currentEmail && (
            <form action="/auth/signout" method="post" className="w-full sm:w-auto">
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-center rounded-md border border-[#d6d4cc] bg-white px-4 py-2 text-sm text-[#141413] transition-colors hover:border-[#141413] sm:min-h-[42px] sm:w-auto sm:border-transparent sm:bg-transparent sm:underline sm:decoration-[#b8b6ae] sm:underline-offset-[3px]"
              >
                Sign out
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

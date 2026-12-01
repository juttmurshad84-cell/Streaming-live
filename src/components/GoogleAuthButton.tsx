"use client";

import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

/** Reuse the existing Supabase SSR PKCE callback; no separate Google SDK required. */
export function GoogleAuthButton({ next = "/dashboard" }: { next?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startGoogleSignIn() {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const supabase = getBrowserSupabase();
      if (!supabase) {
        setError("Sign-in is not configured. Contact the site administrator.");
        return;
      }
      // Only same-site paths are accepted as post-auth redirect destinations.
      const safeDestination = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
        ? next
        : "/dashboard";
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", safeDestination);
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callback.toString(), queryParams: { prompt: "select_account" } },
      });
      if (oauthError) setError(oauthError.message);
      // On success Supabase redirects the browser to Google's sign-in page.
    } catch {
      setError("Could not start Google sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={startGoogleSignIn}
        disabled={busy}
        aria-busy={busy}
        className="btn-secondary flex w-full items-center justify-center gap-3 py-3"
      >
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.27 5.48-4.8 7.18l7.73 6C44.38 38.03 46.98 31.89 46.98 24.55Z"/>
          <path fill="#FBBC05" d="M10.53 28.59A14.46 14.46 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.2A23.86 23.86 0 0 0 0 24c0 3.86.93 7.51 2.56 10.78l7.97-6.19Z"/>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6C30.02 37.64 27.22 38.5 24 38.5c-6.25 0-11.56-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48Z"/>
        </svg>
        {busy ? "Connecting to Google…" : "Continue with Google"}
      </button>
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}

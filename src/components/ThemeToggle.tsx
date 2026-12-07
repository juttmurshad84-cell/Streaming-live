"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/** Appearance selector for Settings. Uses the same client preference as the previous navbar toggle. */
export function ThemeSettings() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  function chooseTheme(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem("arenalive-theme", next);
    } catch {
      // The switch still works for this page when browser storage is unavailable.
    }
  }

  const base = "flex min-w-0 flex-1 items-center gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-w-44";

  return (
    <div role="group" aria-label="Color theme" className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        aria-pressed={theme === "light"}
        onClick={() => chooseTheme("light")}
        className={`${base} ${theme === "light" ? "border-primary bg-primary/10" : "border-line bg-surface hover:border-primary/50"}`}
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>
        <span className="flex-1"><span className="block text-sm font-semibold">Light</span><span className="block text-xs text-muted">Bright appearance</span></span>
        {theme === "light" && <span aria-hidden="true" className="text-primary">✓</span>}
      </button>
      <button
        type="button"
        aria-pressed={theme === "dark"}
        onClick={() => chooseTheme("dark")}
        className={`${base} ${theme === "dark" ? "border-primary bg-primary/10" : "border-line bg-surface hover:border-primary/50"}`}
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z"/></svg>
        <span className="flex-1"><span className="block text-sm font-semibold">Dark</span><span className="block text-xs text-muted">Night appearance</span></span>
        {theme === "dark" && <span aria-hidden="true" className="text-primary">✓</span>}
      </button>
    </div>
  );
}

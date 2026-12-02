"use client";

import { useEffect, useState } from "react";
import type { EspnMatch } from "@/lib/sports/espn";

type ClockProps = Pick<EspnMatch, "league" | "state" | "clock" | "period" | "statusText">;

const SOCCER_LEAGUES = new Set<string>([
  "premier-league", "la-liga", "serie-a", "bundesliga", "ligue-1", "champions-league", "mls",
]);

/**
 * Estimate the seconds BETWEEN source updates, without inventing a match clock
 * for other sports (where it may stop or count down). Never infer live status.
 * Source clock may be minute-only: 57', 57, 57:12 or 45+2'.
 */
export function soccerClockEstimate(
  clock: string,
  statusText: string,
  elapsedSeconds: number,
): string | null {
  const raw = clock.trim();
  if (/\b(HT|FT|INT|half[ -]?time|intermission|break|delayed|suspended|paused|full[ -]?time|final|end of)\b/i.test(statusText)) return null;
  // Stoppage-time notation cannot be reliably interpolated from minute-only input.
  if (/^\d{1,3}\s*'?\s*\+\s*\d+/.test(raw)) return null;
  const m = /^(\d{1,3})(?::([0-5]\d))?\s*'?$/.exec(raw);
  if (!m) return null;
  const minutes = Number(m[1]);
  if (minutes > 130) return null;
  const seconds = Number(m[2] || "0");
  // Stop the estimate when the provider is stale (e.g. connection lost).
  const elapsed = Math.min(45, Math.max(0, Math.floor(elapsedSeconds)));
  const total = minutes * 60 + seconds + elapsed;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function LiveMatchClock({ league, state, clock, period, statusText }: ClockProps) {
  const [anchor, setAnchor] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  // Do not reset the estimate on every poll when the provider sends the same minute.
  useEffect(() => { const t = Date.now(); setAnchor(t); setNow(t); }, [clock, period, state, league]);
  useEffect(() => {
    if (state !== "live" || !SOCCER_LEAGUES.has(league)) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setNow(Date.now());
    }, 1000);
    const onVisible = () => setNow(Date.now());
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [state, league]);

  if (state !== "live") return null;
  const estimated = SOCCER_LEAGUES.has(league)
    ? soccerClockEstimate(clock, statusText, (now - anchor) / 1000)
    : null;
  const text = estimated ? `~${estimated}` : (clock || statusText || (period ? `Period ${period}` : "In progress"));
  return <span
    className="whitespace-nowrap font-semibold tabular-nums text-red-400"
    title={estimated
      ? "Approximate soccer clock: seconds estimated between source updates. Not an official match timer."
      : "Match time as reported by the score provider; may be delayed."}
  >{text}</span>;
}

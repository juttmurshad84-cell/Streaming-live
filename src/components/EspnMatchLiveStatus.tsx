"use client";

import { useEffect, useState } from "react";
import type { EspnMatch, LeagueKey } from "@/lib/sports/espn";
import { LiveMatchClock } from "@/components/LiveMatchClock";

export type MatchLiveStatus = Pick<EspnMatch, "state" | "statusText" | "period" | "clock" | "homeScore" | "awayScore">;

export function EspnMatchLiveStatus({ league, eventId, initial }: { league: LeagueKey; eventId: string; initial: MatchLiveStatus }) {
  const [match, setMatch] = useState(initial);
  const [checked, setChecked] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => { setMatch(initial); setChecked(""); setError(false); }, [initial, league, eventId]);
  useEffect(() => {
    let active = true;
    let busy = false;
    const controller = new AbortController();
    async function refresh() {
      if (!active || busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch(`/api/sports/match-status?league=${encodeURIComponent(league)}&eventId=${encodeURIComponent(eventId)}`, { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Match status unavailable");
        const payload = await res.json() as { match?: MatchLiveStatus; updatedAt?: string };
        if (!payload.match) throw new Error("Missing match");
        if (active) { setMatch(payload.match); setChecked(payload.updatedAt || ""); setError(false); }
      } catch { if (active && !controller.signal.aborted) setError(true); }
      finally { busy = false; }
    }
    const onWake = () => { if (document.visibilityState === "visible") void refresh(); };
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 20_000);
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    window.addEventListener("online", onWake);
    return () => { active = false; controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onWake); window.removeEventListener("focus", onWake); window.removeEventListener("online", onWake); };
  }, [league, eventId]);

  return <div aria-label="Provider-reported match score">
    <div className="whitespace-nowrap text-xl font-extrabold tabular-nums sm:text-4xl">{match.homeScore != null && match.awayScore != null ? `${match.homeScore} – ${match.awayScore}` : "vs"}</div>
    {match.state === "live" ? <div className="mt-2 text-sm"><LiveMatchClock league={league} state={match.state} clock={match.clock} period={match.period} statusText={match.statusText} /></div> : <div className="mt-2 text-xs text-muted">{match.state === "final" ? "Final" : match.statusText}</div>}
    <div className="mt-1 text-[10px] text-muted" title={error ? "Live feed unavailable; last known result shown" : "Scores are source-reported and may be delayed"}>{error ? "Update unavailable" : checked ? `Checked ${new Date(checked).toLocaleTimeString()}` : "Updating"}</div>
  </div>;
}

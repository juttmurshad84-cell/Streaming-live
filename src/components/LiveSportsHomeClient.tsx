"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EspnMatch, LeagueKey } from "@/lib/sports/espn";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { LiveMatchClock } from "@/components/LiveMatchClock";

function MiniCard({ m }: { m: EspnMatch }) {
  return <div className="card p-4">
    <div className="flex items-center justify-between gap-2 text-xs"><span className="text-muted">{m.leagueName}</span><span className={m.state === "live" ? "font-bold text-red-300" : "text-muted"}>{m.state === "live" ? "● LIVE" : m.state === "final" ? "FINAL" : "SCHEDULED"}</span></div>
    <Link className="mt-3 block hover:text-accent" href={`/scores/espn/${m.league}/${m.id}`}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">{m.home.logo && <img src={m.home.logo} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain" />}<TeamCountryFlag country={m.home.country} teamName={m.home.name} league={m.league} /><span className="truncate">{m.home.short}</span></span>
        <div className="shrink-0 text-center"><span className="whitespace-nowrap font-bold tabular-nums">{m.homeScore != null && m.awayScore != null ? `${m.homeScore} : ${m.awayScore}` : "vs"}</span>{m.state === "live" && <div className="mt-0.5 text-[11px]"><LiveMatchClock league={m.league} state={m.state} clock={m.clock} period={m.period} statusText={m.statusText} /></div>}</div>
        <span className="flex min-w-0 items-center justify-end gap-1.5 truncate text-right font-medium"><span className="truncate">{m.away.short}</span><TeamCountryFlag country={m.away.country} teamName={m.away.name} league={m.league} />{m.away.logo && <img src={m.away.logo} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain" />}</span>
      </div>
    </Link>
    <Link className="mt-3 inline-block text-xs text-accent hover:underline" href={`/watch-match/${m.league}/${m.id}`}>Watch Stream · Coming Soon</Link>
  </div>;
}

export function LiveSportsHomeClient({ initial, leagues }: { initial: EspnMatch[]; leagues: LeagueKey[] }) {
  const [events, setEvents] = useState(initial);
  const [checked, setChecked] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    let busy = false;
    const controller = new AbortController();
    async function refresh() {
      if (!active || busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const res = await fetch(`/api/sports/scoreboards?leagues=${encodeURIComponent(leagues.join(","))}&date=${date}`, { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Sports feed unavailable");
        const payload = await res.json() as { events?: EspnMatch[]; updatedAt?: string };
        if (!Array.isArray(payload.events)) throw new Error("Invalid response");
        if (active) { setEvents(payload.events); setChecked(payload.updatedAt || ""); setError(false); }
      } catch { if (active && !controller.signal.aborted) setError(true); }
      finally { busy = false; }
    }
    const onWake = () => { if (document.visibilityState === "visible") void refresh(); };
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 25_000);
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    window.addEventListener("online", onWake);
    return () => { active = false; controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onWake); window.removeEventListener("focus", onWake); window.removeEventListener("online", onWake); };
  }, [leagues]);

  const showing = [
    ...events.filter(m => m.state === "live"),
    ...events.filter(m => m.state === "scheduled"),
    ...events.filter(m => m.state === "final"),
  ].slice(0, 6);
  return <>
    <p className="text-xs text-muted">Reported scores from unofficial ESPN website data · Auto-checks about every 25s while tab is active{checked ? ` · Last checked ${new Date(checked).toLocaleTimeString()}` : ""}{error ? " · Connection unavailable; showing last known scores" : ""}. ~ soccer clock seconds are estimates, not official.</p>
    {showing.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{showing.map(m => <MiniCard key={`${m.league}-${m.id}`} m={m} />)}</div> : <div className="card p-5 text-sm text-muted">No verified match data returned for these selected leagues today. Explore all leagues and dates in the Match Centre.</div>}
  </>;
}

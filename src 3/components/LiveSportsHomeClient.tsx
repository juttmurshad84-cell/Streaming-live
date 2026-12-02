"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EspnMatch } from "@/lib/sports/espn";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { LiveMatchClock } from "@/components/LiveMatchClock";

import type { FeedMatch } from "@/lib/sports/public-feed";
import { mixSports } from "@/lib/sports/match-order";
import { ProviderMatchCards } from "./ProviderMatchCards";

function MiniCard({ m }: { m: EspnMatch }) {
  return <div className="card p-4">
    <div className="flex items-center justify-between gap-2 text-xs"><span className="text-muted">{m.leagueName}</span><span className={m.state === "live" ? "font-bold text-red-300" : "text-muted"}>{m.state === "live" ? "● LIVE" : m.state === "final" ? "FINAL" : "SCHEDULED"}</span></div>
    <Link className="mt-3 block hover:text-accent" href={`/scores/espn/${m.league}/${m.id}`}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">{m.home.logo && <img src={m.home.logo} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain" />}<span className="truncate">{m.home.short}</span><TeamCountryFlag country={m.home.country} teamName={m.home.name} league={m.league} /></span>
        <div className="shrink-0 text-center"><span className="whitespace-nowrap font-bold tabular-nums">{m.homeScore != null && m.awayScore != null ? `${m.homeScore} : ${m.awayScore}` : "vs"}</span>{m.state === "live" && <div className="mt-0.5 text-[11px]"><LiveMatchClock league={m.league} state={m.state} clock={m.clock} period={m.period} statusText={m.statusText} /></div>}</div>
        <span className="flex min-w-0 items-center justify-end gap-1.5 truncate text-right font-medium"><TeamCountryFlag country={m.away.country} teamName={m.away.name} league={m.league} /><span className="truncate">{m.away.short}</span>{m.away.logo && <img src={m.away.logo} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain" />}</span>
      </div>
    </Link>
    {m.result && <p className="mt-2 text-sm font-semibold text-accent">{m.result}</p>}
    <Link className="mt-3 inline-block text-xs text-accent hover:underline" href={`/watch-match/${m.league}/${m.id}`}>Watch Stream · Coming Soon</Link>
  </div>;
}

export function LiveSportsHomeClient({ initial, initialFeed }: { initial: EspnMatch[]; initialFeed: FeedMatch[] }) {
  const [feed,setFeed] = useState(initialFeed);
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
        
        const res = await fetch("/api/sports/mixed", { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Sports feed unavailable");
        const payload = await res.json() as { events?: EspnMatch[]; feed: FeedMatch[]; updatedAt?: string };
        if (!Array.isArray(payload.events)) throw new Error("Invalid response");
        if (active) { setEvents(payload.events); setFeed(payload.feed); setChecked(payload.updatedAt || ""); setError(false); }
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
  }, []);

  const espn = events.filter(m => m.state === "live" || m.state === "final");
  const signature = (sport:string, day:string, a:string, b:string) =>
    [sport,day.slice(0,10),...[a,b].map(n=>n.trim().toLowerCase()).sort()].join("|");
  const covered = new Set(espn.map(m=>signature(m.sport || "other",m.date,m.home.name,m.away.name)));
  const cards = [
    ...espn.map(m => ({sport:m.sport || "other", live:m.state === "live", key:m.league+m.id, card:<MiniCard m={m} />})),
    ...feed.filter(m => !covered.has(signature(m.sportSlug,m.startsAt,m.home?.name || "",m.away?.name || ""))).map(m => ({sport:m.sportSlug, live:m.status === "live", key:"db"+m.externalId, card:<ProviderMatchCards events={[m]} single />})),
  ].sort((a,b) => Number(b.live)-Number(a.live));
  const showing = mixSports(cards, c => c.sport, Math.max(6,new Set(cards.map(c=>c.sport)).size));
  return <>
    <p className="text-xs text-muted">ESPN and TheSportsDB · Today (UTC) · Auto-checks about every 25s while tab is active{checked ? ` · Last checked ${new Date(checked).toLocaleTimeString()}` : ""}{error ? " · Connection unavailable; showing last known scores" : ""}. ~ soccer clock seconds are estimates, not official.</p>
    {showing.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{showing.map(c => <div key={c.key}>{c.card}</div>)}</div> : <div className="card p-5 text-sm text-muted">No verified match data returned for these selected leagues today. Explore all leagues and dates in the Match Centre.</div>}
  </>;
}

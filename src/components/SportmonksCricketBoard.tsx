"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CricketApiData, CricketFixture } from "@/lib/sports/sportmonks-cricket";

function dateLabel(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" });
}

function MatchItem({ game }: { game: CricketFixture }) {
  return (
    <article className="rounded-2xl border border-line bg-card p-4" aria-label={`${game.local.name} versus ${game.visitor.name}`}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="min-w-0 truncate text-muted">{game.leagueName}</span>
        <span className={game.status === "live" ? "rounded-full bg-blue-600/15 px-2 py-1 font-semibold text-accent" : "text-muted"}>
          {game.status === "live" ? "● LIVE" : game.status === "finished" ? "FINAL" : game.status === "cancelled" ? "CANCELLED" : "UPCOMING"}
        </span>
      </div>
      <div className="mt-3 space-y-2 text-sm font-semibold">
        <div className="flex items-center justify-between gap-3"><span className="min-w-0 truncate">{game.local.name}</span><span className="shrink-0 tabular-nums">{game.local.score || "—"}</span></div>
        <div className="flex items-center justify-between gap-3"><span className="min-w-0 truncate">{game.visitor.name}</span><span className="shrink-0 tabular-nums">{game.visitor.score || "—"}</span></div>
      </div>
      <p className="mt-3 text-xs text-muted">{dateLabel(game.startsAt)} · {game.statusText}</p>
      {game.note && <p className="mt-2 text-xs text-muted">{game.note}</p>}
    </article>
  );
}

export function SportmonksCricketBoard({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<CricketApiData | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    let inFlight = false;
    const controller = new AbortController();
    async function reload() {
      if (!active || inFlight || document.visibilityState === "hidden") return;
      inFlight = true;
      try {
        const response = await fetch("/api/sports/cricket", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Cricket API unavailable");
        const payload = (await response.json()) as CricketApiData;
        if (!Array.isArray(payload.live) || !Array.isArray(payload.upcoming) || !Array.isArray(payload.recent)) throw new Error("Invalid cricket response");
        if (active) { setData(payload); setUnavailable(false); }
      } catch {
        if (active && !controller.signal.aborted) setUnavailable(true);
      } finally { inFlight = false; }
    }
    const wake = () => { void reload(); };
    void reload();
    const timer = window.setInterval(wake, 60_000);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("focus", wake);
    window.addEventListener("online", wake);
    return () => {
      active = false; controller.abort(); window.clearInterval(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("focus", wake);
      window.removeEventListener("online", wake);
    };
  }, []);

  const live = data?.live ?? [];
  const upcoming = data?.upcoming ?? [];
  const recent = data?.recent ?? [];
  const sections = [
    { label: "Live cricket", games: compact ? live.slice(0, 2) : live },
    { label: "Upcoming", games: compact ? upcoming.slice(0, 2) : upcoming.slice(0, 6) },
    { label: "Recent results", games: compact ? recent.slice(0, 2) : recent.slice(0, 4) },
  ].filter(section => section.games.length > 0);

  return (
    <section id="sportmonks-cricket" className="mt-6 space-y-4" aria-label="Sportmonks cricket score updates">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold sm:text-2xl">Cricket · Live scores & fixtures</h2>
          <p className="mt-1 text-xs text-muted">Sportmonks · Big Bash League, CSA T20 Challenge & T20 Internationals · refreshed every 60 seconds</p>
        </div>
        {compact && <Link href="/sports/cricket#sportmonks-cricket" className="text-sm font-semibold text-accent hover:underline">View cricket →</Link>}
      </div>
      {!data ? <div className="card px-5 py-6 text-sm text-muted">{unavailable ? "Cricket data could not be loaded. Please retry shortly." : "Loading cricket fixtures…"}</div>
      : !data.configured ? <div className="card px-5 py-6 text-sm text-muted">Cricket data is not configured on the server.</div>
      : !data.available ? <div className="card px-5 py-6 text-sm text-muted">Sportmonks is temporarily unavailable, or the API token does not have access to the requested data.</div>
      : sections.length === 0 ? <div className="card px-5 py-6 text-sm text-muted">No matches returned for the three leagues in the current date window. This does not mean all cricket competitions are idle.</div>
      : <div className="space-y-4">
        {sections.map(section => <div key={section.label} className="space-y-2">
          <h3 className="text-base font-bold">{section.label}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{section.games.map(game => <MatchItem key={game.id} game={game} />)}</div>
        </div>)}
      </div>}
      <p className="text-xs text-muted">Score and fixture information only. No cricket video rights or streaming feed is supplied by Sportmonks.</p>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EspnMatch } from "@/lib/sports/espn";
import type { FeedMatch } from "@/lib/sports/public-feed";

type LiveItem = { key: string; sport: string; league: string; title: string; score: string; href: string };

function liveItems(events: EspnMatch[], feed: FeedMatch[]): LiveItem[] {
  const found = new Map<string, LiveItem>();
  const signatures = new Set<string>();
  const signature = (sport: string, first: string, second: string) =>
    `${sport}:${[first, second].map(name => name.trim().toLowerCase()).sort().join("|")}`;
  for (const m of events) {
    if (m.state !== "live") continue;
    signatures.add(signature(m.sport || "Sports", m.home.name, m.away.name));
    found.set(`${m.sport}:${m.id}`, {
      key: `espn-${m.league}-${m.id}`, sport: m.sport || "Sports", league: m.leagueName,
      title: `${m.home.name} vs ${m.away.name}`,
      score: m.homeScore !== null && m.awayScore !== null ? `${m.homeScore} : ${m.awayScore}` : m.statusText || "In progress",
      href: `/scores/espn/${m.league}/${m.id}`,
    });
  }
  for (const m of feed) {
    if (m.status !== "live") continue;
    const home = m.home?.name || m.title.split(/\s+vs?\.?\s+/i)[0];
    const away = m.away?.name || "";
    // Avoid duplicates returned by two providers on the same day.
    const key = signature(m.sportSlug, home, away);
    if (signatures.has(key)) continue;
    signatures.add(key);
    found.set(`feed-${m.externalId}`, {
      key: `feed-${m.externalId}`, sport: m.sportSlug, league: m.league?.name || "Live match",
      title: m.title, score: m.homeScore != null && m.awayScore != null ? `${m.homeScore} : ${m.awayScore}` : "In progress",
      href: `/scores/${m.externalId}`,
    });
  }
  return [...found.values()].slice(0, 24);
}

/** Genuine match-status discovery, not discovery of rebroadcastable video URLs. */
export function AutoDiscoveredLiveMatches({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState<LiveItem[]>([]);
  const [checked, setChecked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    let busy = false;
    const controller = new AbortController();
    async function refresh() {
      if (!active || busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch("/api/sports/mixed", { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Match feed unavailable");
        const data: { events?: EspnMatch[]; feed?: FeedMatch[] } = await res.json();
        if (!Array.isArray(data.events) || !Array.isArray(data.feed)) throw new Error("Invalid match feed");
        if (active) { setItems(liveItems(data.events, data.feed)); setChecked(true); setUnavailable(false); }
      } catch {
        if (active && !controller.signal.aborted) { setUnavailable(true); setChecked(true); setItems([]); }
      } finally { busy = false; }
    }
    const wake = () => { void refresh(); };
    void refresh();
    const interval = window.setInterval(wake, 25_000);
    window.addEventListener("focus", wake);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      active = false; controller.abort(); window.clearInterval(interval);
      window.removeEventListener("focus", wake);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, []);
  return (
    <section aria-label="Automatically discovered live match scores" className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`${compact ? "text-lg" : "text-xl sm:text-2xl"} font-bold`}>Live matches discovered automatically</h2>
        <span className="chip">{items.length} reported LIVE</span>
      </div>
      <p className="text-xs text-muted">Live status from public sports-score feeds, refreshed about every 25 seconds. These are match updates, not licensed video feeds.</p>
      {items.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(compact ? items.slice(0, 4) : items).map(m => (
            <Link key={m.key} href={m.href} className="card flex min-h-32 flex-col justify-between gap-3 p-4 transition hover:border-accent/60">
              <div className="flex items-start justify-between gap-3 text-xs">
                <span className="min-w-0 truncate text-muted">{m.sport} · {m.league}</span>
                <span className="shrink-0 rounded-full bg-blue-600/15 px-2 py-1 font-bold text-accent">● LIVE</span>
              </div>
              <h3 className="text-sm font-bold leading-snug">{m.title}</h3>
              <div className="flex items-center justify-between gap-2 text-xs"><strong className="tabular-nums">{m.score}</strong><span className="text-accent">Match centre →</span></div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-line bg-card px-4 py-5 text-sm text-muted">
          {!checked ? "Checking verified sports feeds for live matches…" : unavailable ? "Live match status is temporarily unavailable." : "No verified live matches reported by the available sources right now."}
          {" "}<Link href="/upcoming" className="font-semibold text-accent hover:underline">See upcoming fixtures →</Link>
        </p>
      )}
    </section>
  );
}

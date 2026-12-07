"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { WatchChannel, WatchSport } from "@/lib/live/watch-channels";

const label: Record<WatchSport, string> = {
  cricket: "Cricket", football: "Football", "pubg-mobile": "PUBG Mobile", basketball: "Basketball",
  hockey: "Hockey", tennis: "Tennis", motorsport: "Motorsport", other: "Other sports",
};

/** Shows *only* verified-online operator channels. Re-checks every 22 seconds. */
export function WatchOnlyChannels({ channels: initialChannels, compact = false, sport }: { channels: WatchChannel[]; compact?: boolean; sport?: string }) {
  const [channels, setChannels] = useState(initialChannels);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    let busy = false;
    const controller = new AbortController();
    async function refresh() {
      if (!active || busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch("/api/live/channels", { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Channel status unavailable");
        const data: { channels?: WatchChannel[] } = await res.json();
        if (!Array.isArray(data.channels)) throw new Error("Invalid status response");
        if (active) { setChannels(data.channels); setUnavailable(false); }
      } catch {
        // Fail closed: an unverified or unreachable feed should never look LIVE.
        if (active && !controller.signal.aborted) { setChannels([]); setUnavailable(true); }
      } finally { busy = false; }
    }
    const wake = () => { void refresh(); };
    void refresh();
    const interval = window.setInterval(wake, 22_000);
    window.addEventListener("focus", wake);
    window.addEventListener("online", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", wake);
      window.removeEventListener("online", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  const filtered = sport ? channels.filter(ch => ch.sport === sport || (sport === "esports" && ch.sport === "pubg-mobile")) : channels;
  const availableSports = [...new Set(channels.map(ch => ch.sport))] as WatchSport[];
  return (
    <section aria-label="ArenaLive verified live channels" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {!compact && <h2 className="text-xl font-bold sm:text-2xl">Watch matches on ArenaLive</h2>}
          <p className="mt-1 text-sm text-muted">Only connected, currently online ArenaLive feeds appear here. Automatically checked every 22 seconds.</p>
        </div>
        <span className="chip">{channels.length} LIVE {channels.length === 1 ? "channel" : "channels"}</span>
      </div>
      {!compact && availableSports.length > 1 && (
        <nav aria-label="Watch channel sports" className="flex flex-wrap gap-2">
          <Link href="/live" className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${!sport ? "border-accent bg-accent/15 text-accent" : "border-line bg-card text-muted hover:text-accent"}`}>All sports</Link>
          {availableSports.map(name => (
            <Link key={name} href={`/live?sport=${encodeURIComponent(name)}`} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${sport === name ? "border-accent bg-accent/15 text-accent" : "border-line bg-card text-muted hover:text-accent"}`}>{label[name]}</Link>
          ))}
        </nav>
      )}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(compact ? filtered.slice(0, 4) : filtered).map(ch => (
            <Link href={`/live/watch/${ch.id}`} key={ch.id} className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60">
              <div className="relative aspect-video overflow-hidden bg-surface">
                <img src={ch.artwork} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full border border-blue-300/50 bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white">● LIVE</span>
                <span className="absolute bottom-3 left-3 text-sm font-semibold text-white">{label[ch.sport]}</span>
                <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-blue-600 text-white transition group-hover:scale-110" aria-hidden="true">▶</span>
              </div>
              <div className="space-y-1 p-4">
                <h3 className="line-clamp-2 font-bold leading-snug">{ch.title}</h3>
                {ch.competition && <p className="truncate text-xs text-muted">{ch.competition}</p>}
                {(ch.home || ch.away) && <p className="truncate text-xs font-medium">{[ch.home, ch.away].filter(Boolean).join(" vs ")}</p>}
                <p className="pt-2 text-xs font-semibold text-accent">Watch on ArenaLive →</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-card px-5 py-6 text-center sm:px-8">
          <p className="font-semibold">{unavailable ? "Live feed status temporarily unavailable" : channels.length ? "No online channels for this sport" : "No connected feeds broadcasting right now"}</p>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-muted">Offline feeds are hidden automatically. You can still follow verified live match scores and fixtures below.</p>
          <Link href="/upcoming" className="mt-3 inline-flex rounded-xl border border-line px-4 py-2 text-sm font-semibold text-accent hover:border-accent/60">Upcoming fixtures</Link>
        </div>
      )}
    </section>
  );
}

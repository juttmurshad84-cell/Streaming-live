"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
// Keep client-facing API types here rather than importing from a Next.js route module.
// The /api/live/upcoming endpoint is implemented in src/app/api/live/upcoming/route.ts.
type UpcomingLiveNowMatch = {
  id: string;
  sport: string;
  competition: string;
  home: string;
  away: string;
  homeLogo: string | null;
  awayLogo: string | null;
  startsAt: string;
  href: string;
  source: "ESPN" | "TheSportsDB" | "Sportmonks";
};

const sportNames: Record<string, string> = {
  football: "Football", "american-football": "American Football", cricket: "Cricket",
  basketball: "Basketball", hockey: "Hockey", baseball: "Baseball",
  tennis: "Tennis", rugby: "Rugby", badminton: "Badminton", volleyball: "Volleyball",
  motorsport: "Motorsport", "pubg-mobile": "PUBG Mobile",
};
// Designed ArenaLive artwork for upcoming fixtures. Other sports retain existing imagery.
const designedImages: Record<string, string> = {
  football: "/images/upcoming/uefa-matchday.webp",
  cricket: "/images/upcoming/icc-cricket.webp",
  basketball: "/images/upcoming/nba-tonight.webp",
  "pubg-mobile": "/images/upcoming/pmgc-finals.webp",
};
const images: Record<string, string> = {
  football: "/sports/football.webp", "american-football": "/sports/other.webp",
  cricket: "/sports/cricket.webp", basketball: "/sports/basketball.webp",
  hockey: "/sports/hockey.webp", baseball: "/sports/baseball.webp",
  tennis: "/sports/tennis.webp", rugby: "/sports/rugby.webp",
  badminton: "/sports/badminton.webp", volleyball: "/sports/volleyball.webp",
};
// Use branded competition-specific artwork only for matching competitions;
// avoid labeling an EPL game as UEFA or a BBL fixture as ICC.
function upcomingArtwork(sport: string, competition: string): { src: string; designed: boolean } {
  const c = competition.toLowerCase();
  const showDesigned = (
    (sport === "football" && /uefa|champions league|europa|conference league/.test(c)) ||
    (sport === "basketball" && /\bnba\b/.test(c)) ||
    (sport === "cricket" && /international|\bt20i\b|\bicc\b/.test(c)) ||
    (sport === "pubg-mobile" && /pmgc|pubg mobile global championship/.test(c))
  );
  if (showDesigned && designedImages[sport]) return { src: designedImages[sport], designed: true };
  return { src: images[sport] || "/sports/other.webp", designed: false };
}

function timeLabel(iso: string): string {
  const ms = Date.parse(iso);
  return Number.isFinite(ms)
    ? new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(ms))
    : "Time TBC";
}

/** Fixture cards are separate from verified LIVE video cards: never show a Watch button without a feed. */
export function UpcomingLiveNowMatches({ compact = false, sport }: { compact?: boolean; sport?: string }) {
  const [matches, setMatches] = useState<UpcomingLiveNowMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let busy = false;
    let controller: AbortController | null = null;
    async function refresh() {
      if (!active || busy || document.visibilityState === "hidden") return;
      busy = true;
      const request = new AbortController();
      controller = request;
      try {
        const res = await fetch("/api/live/upcoming", { cache: "no-store", signal: request.signal });
        if (!res.ok) throw new Error("Upcoming fixtures unavailable");
        const data: { matches?: UpcomingLiveNowMatch[] } = await res.json();
        if (!Array.isArray(data.matches)) throw new Error("Invalid fixture response");
        if (active) { setMatches(data.matches); setFailed(false); }
      } catch {
        if (active && !request.signal.aborted) setFailed(true);
      } finally {
        if (active) setLoading(false);
        busy = false;
      }
    }
    const wake = () => { void refresh(); };
    void refresh();
    const timer = window.setInterval(wake, 120_000);
    window.addEventListener("focus", wake);
    window.addEventListener("online", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", wake);
      window.removeEventListener("online", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  // When the page is kept open across kickoff, remove expired fixture cards even
  // before the next server refresh; never mislabel an in-progress match as UPCOMING.
  const visible = useMemo(() => matches.filter(m => {
    const starts = Date.parse(m.startsAt);
    return Number.isFinite(starts) && starts > Date.now()
      && (!sport || m.sport === sport || (sport === "esports" && m.sport === "pubg-mobile"));
  }), [matches, sport]);
  const cards = compact ? visible.slice(0, 4) : visible.slice(0, 12);

  return <div className="space-y-4" aria-label="Upcoming sports fixtures">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="text-lg font-bold sm:text-xl">Upcoming matches</h3>
        <p className="mt-1 text-sm text-muted">Real fixtures from ESPN, TheSportsDB and connected Sportmonks cricket leagues. Auto-updated every 2 minutes.</p>
      </div>
      <Link href="/upcoming" className="text-sm font-semibold text-accent hover:underline">View full schedule →</Link>
    </div>
    {cards.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cards.map(m => {
        const artwork = upcomingArtwork(m.sport, m.competition);
        return <Link key={m.id} href={m.href} className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60">
        <div className="relative aspect-video overflow-hidden bg-surface">
          <img src={artwork.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
          {!artwork.designed && <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">UPCOMING</span>
            <span className="absolute bottom-3 left-3 text-xs font-semibold text-white">{sportNames[m.sport] || m.sport}</span>
          </>}
        </div>
        <div className="space-y-3 p-4">
          <div className="min-w-0 truncate text-xs text-muted" title={m.competition}>{m.competition}</div>
          <div className="flex items-center gap-2 text-sm font-bold leading-snug">
            <span className="min-w-0 flex-1 truncate" title={m.home}>{m.homeLogo && <img src={m.homeLogo} alt="" loading="lazy" className="mr-1 inline-block size-5 object-contain align-middle" />}{m.home}</span>
            <span className="shrink-0 text-xs font-semibold text-muted">VS</span>
            <span className="min-w-0 flex-1 truncate text-right" title={m.away}>{m.away}{m.awayLogo && <img src={m.awayLogo} alt="" loading="lazy" className="ml-1 inline-block size-5 object-contain align-middle" />}</span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-line pt-3 text-xs">
            <time dateTime={m.startsAt} className="text-muted">{timeLabel(m.startsAt)}</time>
            <span className="shrink-0 font-semibold text-accent">Match centre →</span>
          </div>
        </div>
      </Link>;
      })}
    </div> : <div role="status" className="rounded-2xl border border-line bg-card px-5 py-8 text-center">
      <p className="font-semibold">{loading ? "Fetching upcoming matches…" : failed ? "Could not refresh upcoming fixtures" : "No upcoming matches reported for this selection"}</p>
      <p className="mt-2 text-sm text-muted">{failed ? "The last available data will reappear when the feed is reachable." : "Fixture coverage depends on the connected sports data providers."}</p>
      <Link href="/upcoming" className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">Browse all fixtures →</Link>
    </div>}
    <p className="text-xs text-muted">Upcoming means scheduled, not broadcasting. A Watch button appears only when a verified ArenaLive video feed is online.</p>
  </div>;
}

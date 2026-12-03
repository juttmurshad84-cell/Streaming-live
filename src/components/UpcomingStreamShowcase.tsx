import Link from "next/link";
import type { Match, Stream } from "@/lib/types";

// Editorial event discovery. Dates and broadcaster links are from official schedules;
// these are NOT ArenaLive-owned streams and are never marked as broadcasting.
const officialEvents = [
  {
    id: "pmgc-2026-last-chance",
    sport: "Esports",
    title: "PMGC 2026 · Last Chance",
    subtitle: "5–6 Dec 2026 · PUBG Mobile Global Championship",
    art: "/sports/pubg-mobile.webp",
    starts: "2026-12-05T00:00:00Z",
    ends: "2026-12-07T00:00:00Z",
    href: "https://www.pubg.com/en/events/pubgunited2026",
  },
  {
    id: "icc-qualifier-playoff-2026",
    sport: "Cricket",
    title: "ICC CWC Qualifier Play-off 2026",
    subtitle: "4–21 Dec 2026 · Official fixtures & results",
    art: "/sports/cricket.webp",
    starts: "2026-12-04T00:00:00Z",
    ends: "2026-12-22T00:00:00Z",
    href: "https://www.icc-cricket.com/fixtures-results",
  },
  {
    id: "ucl-2026-matchday-six",
    sport: "Football",
    title: "UEFA Champions League · Matchday 6",
    subtitle: "8–9 Dec 2026 · Match fixtures & viewing information",
    art: "/sports/football.webp",
    starts: "2026-12-08T00:00:00Z",
    ends: "2026-12-10T00:00:00Z",
    href: "https://www.uefa.com/uefachampionsleague/fixtures-results/",
  },
  {
    id: "nba-2026-27-games",
    sport: "Basketball",
    title: "NBA 2026–27 · Upcoming games",
    subtitle: "December 2026 · Schedule & broadcasters",
    art: "/sports/basketball.webp",
    starts: "2026-12-03T00:00:00Z",
    ends: "2027-01-01T00:00:00Z",
    href: "https://www.nba.com/schedule",
  },
  {
    id: "pmgc-2026-grand-finals",
    sport: "Esports",
    title: "PMGC 2026 · Grand Finals",
    subtitle: "11–13 Dec 2026 · Istanbul, Türkiye",
    art: "/sports/pubg-mobile.webp",
    starts: "2026-12-11T00:00:00Z",
    ends: "2026-12-14T00:00:00Z",
    href: "https://www.pubg.com/en/events/pubgunited2026",
  },
] as const;

type Card = { key: string; sport: string; title: string; subtitle: string; art: string; href: string; external: boolean; label: string };

/** Show actual scheduled broadcasts first, then real match detail pages and verified event schedules. */
export function UpcomingStreamShowcase({ streams = [], matches = [] }: { streams?: Stream[]; matches?: Match[] }) {
  const now = Date.now();
  const cards: Card[] = [];
  const seen = new Set<string>();
  for (const s of streams) {
    if (s.isFixture || !s.scheduled_start || Date.parse(s.scheduled_start) < now - 3_600_000) continue;
    const key = `stream:${s.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({ key, sport: s.sport?.name ?? "Sports", title: s.title, subtitle: `${new Date(s.scheduled_start).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC · Scheduled broadcast`, art: s.thumbnail_url?.startsWith("/") ? s.thumbnail_url : `/sports/${s.sport?.slug ?? "other"}.webp`, href: `/watch/${s.id}`, external: false, label: "View stream details" });
  }
  // Real database matches can be opened for team, venue and kickoff details; these
  // links intentionally make no promise that a broadcast feed exists.
  for (const m of matches) {
    if (m.isFixture || Date.parse(m.starts_at) < now || cards.length >= 4) continue;
    const key = `match:${m.id}`;
    if (seen.has(key) || (m.sport?.name && cards.some(c => c.sport.toLowerCase() === m.sport?.name.toLowerCase()))) continue;
    seen.add(key);
    cards.push({ key, sport: m.sport?.name ?? "Sports", title: m.title, subtitle: `${new Date(m.starts_at).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC · ${m.competition?.name ?? "Upcoming match"}`, art: `/sports/${m.sport?.slug ?? "other"}.webp`, href: `/matches/${m.id}`, external: false, label: "Match details" });
  }
  for (const e of officialEvents) {
    if (cards.length >= 4) break;
    if (Date.parse(e.ends) <= now || cards.some(c => c.sport.toLowerCase() === e.sport.toLowerCase())) continue;
    cards.push({ key: e.id, sport: e.sport, title: e.title, subtitle: e.subtitle, art: e.art, href: e.href, external: true, label: "View official schedule" });
  }
  if (!cards.length) return <p className="text-sm text-muted">No upcoming event listings are available right now. Browse upcoming fixtures for new matches.</p>;

  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted">Upcoming matches and official event schedules. Actual video streams are available only when the rights holder goes live.</p><span className="chip">Upcoming · {cards.length} events</span></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(p => <Link href={p.href} target={p.external ? "_blank" : undefined} rel={p.external ? "noopener noreferrer" : undefined} key={p.key} className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg">
        <div className="relative aspect-video overflow-hidden bg-surface">
          <img src={p.art} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
          <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">Upcoming</span>
          <span className="absolute bottom-3 left-3 text-xs font-semibold text-white">{p.sport}</span>
        </div>
        <div className="space-y-1 p-4"><h3 className="line-clamp-2 text-sm font-bold group-hover:text-accent">{p.title}</h3><p className="min-h-8 text-xs text-muted">{p.subtitle}</p><div className="flex items-center justify-between pt-3 text-xs"><span className="font-semibold text-accent">{p.label}</span><span className="text-muted" aria-hidden>↗</span></div></div>
      </Link>)}
    </div>
  </div>;
}

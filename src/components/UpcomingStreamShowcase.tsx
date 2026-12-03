import Link from "next/link";

const previews = [
  {
    sport: "Esports",
    title: "PMGC 2026 · Last Chance",
    subtitle: "5–6 Dec 2026 · PUBG Mobile Global Championship",
    art: "/upcoming-live/pmgc-2026-last-chance-live.png",
    href: "/pubg-mobile/watch",
    cta: "Watch details",
  },
  {
    sport: "Cricket",
    title: "ICC CWC Qualifier Play-off 2026",
    subtitle: "4–21 Dec 2026 · Official fixtures & results",
    art: "/upcoming-live/icc-cwc-qualifier-playoff-2026.png",
    href: "/streaming-soon",
    cta: "View schedule",
  },
  {
    sport: "Football",
    title: "UEFA Champions League · Matchday 6",
    subtitle: "8–9 Dec 2026 · Match fixtures & viewing information",
    art: "/upcoming-live/uefa-champions-league-matchday-6.png",
    href: "/streaming-soon",
    cta: "View schedule",
  },
  {
    sport: "Basketball",
    title: "NBA 2026–27 · Upcoming games",
    subtitle: "December 2026 · Schedule & broadcasters",
    art: "/upcoming-live/nba-2026-27-upcoming-games.png",
    href: "/streaming-soon",
    cta: "View schedule",
  },
];

// Optional inputs are kept for compatibility with the existing homepage call.
// These editorial cards do not claim to be the live database feed.
export function UpcomingStreamShowcase(_props: { streams?: unknown; matches?: unknown } = {}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">
          Upcoming matches and official event schedules. Actual video streams are available only when the rights holder goes live.
        </p>
        <span className="chip">Upcoming · 4 events</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {previews.map((p) => (
          <Link
            href={p.href}
            key={p.title}
            className="arena-event-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg"
          >
            <div className="arena-upcoming-media relative aspect-video overflow-hidden bg-surface">
              <img
                src={p.art}
                alt={`${p.title} upcoming live thumbnail`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="arena-upcoming-media-overlay"><span className="arena-upcoming-broadcast">UPCOMING / {p.sport.toUpperCase()}</span><span className="arena-upcoming-play" aria-hidden="true">↗</span></div>
            </div>
            <div className="arena-card-body flex flex-1 flex-col gap-1 p-4">
              <h3 className="arena-card-title line-clamp-2 text-sm font-bold group-hover:text-accent">{p.title}</h3>
              <p className="arena-card-subtitle text-xs text-muted">{p.subtitle}</p>
              <div className="arena-card-action flex items-center justify-between pt-3 text-xs">
                <span className="font-semibold text-accent">{p.cta}</span>
                <span className="text-muted" aria-hidden>
                  ↗
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

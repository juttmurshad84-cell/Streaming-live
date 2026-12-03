import Link from "next/link";

/** Editorial preview cards, never misrepresented as real streams or fixtures. */
const previews = [
  { sport: "PUBG Mobile", title: "Championship watch party", subtitle: "Esports streaming experience", art: "/sports/pubg-mobile.webp", tag: "Esports" },
  { sport: "Cricket", title: "Cricket matchday coverage", subtitle: "Live match rooms planned", art: "/sports/cricket.webp", tag: "Cricket" },
  { sport: "Football", title: "Football fan zone", subtitle: "Match watch rooms planned", art: "/sports/football.webp", tag: "Football" },
  { sport: "Basketball", title: "Courtside live experience", subtitle: "Basketball broadcasts planned", art: "/sports/basketball.webp", tag: "Basketball" },
];

export function UpcomingStreamShowcase() {
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted">A preview of the upcoming ArenaLive viewing experience. These are not currently broadcasting.</p><span className="chip">Preview · 4 experiences</span></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {previews.map(p => <Link href="/streaming-soon" key={p.sport} className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg">
        <div className="relative aspect-video overflow-hidden bg-surface">
          <img src={p.art} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
          <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">Coming soon</span>
          <span className="absolute bottom-3 left-3 text-xs font-semibold text-white">{p.tag}</span>
        </div>
        <div className="space-y-1 p-4"><h3 className="line-clamp-2 text-sm font-bold group-hover:text-accent">{p.title}</h3><p className="text-xs text-muted">{p.subtitle}</p><div className="flex items-center justify-between pt-3 text-xs"><span className="font-semibold text-accent">Explore preview</span><span className="text-muted" aria-hidden>↗</span></div></div>
      </Link>)}
    </div>
  </div>;
}

import Link from "next/link";

// Links to rights holders' own public uploads or archive pages (not ripped/rehosted).
// Dates are the verified publication/event dates as of 3 December 2026.
const officialVideos = [
  { id: "w1tTwxwIGP0", title: "PMGC 2026 · Group Red Day 2", sport: "Esports", date: "3 Dec 2026", source: "PUBG MOBILE Esports", href: "https://www.youtube.com/watch?v=w1tTwxwIGP0", artwork: "/sports/pubg-mobile.webp", kind: "Full stream" },
  { id: "lfmKgnct9Mo", title: "PMGC 2026 · Group Green Day 2", sport: "Esports", date: "30 Nov 2026", source: "PUBG MOBILE", href: "https://www.youtube.com/watch?v=lfmKgnct9Mo", artwork: "/sports/pubg-mobile.webp", kind: "Full stream" },
  { id: "EVOFXZFZudw", title: "Knicks at Bucks · Full game highlights", sport: "Basketball", date: "2 Dec 2026", source: "NBA", href: "https://www.youtube.com/watch?v=EVOFXZFZudw", artwork: "/sports/basketball.webp", kind: "Highlights" },
  { id: "QbX3NjG2auE", title: "Kings at Suns · Full game highlights", sport: "Basketball", date: "2 Dec 2026", source: "NBA", href: "https://www.youtube.com/watch?v=QbX3NjG2auE", artwork: "/sports/basketball.webp", kind: "Highlights" },
  { id: "icc-archive", title: "Cricket match highlights · Official archive", sport: "Cricket", date: "Updated by ICC", source: "International Cricket Council", href: "https://www.icc-cricket.com/videos", artwork: "/sports/cricket.webp", kind: "Official archive" },
  { id: "fifa-archive", title: "Football match highlights · Official archive", sport: "Football", date: "Updated by FIFA", source: "FIFA", href: "https://www.youtube.com/channel/UCpcTrCXblq78GZrTUTLWeBw/videos", artwork: "/sports/football.webp", kind: "Official archive" },
];

export function OfficialVideoHighlights() {
  return <div className="mb-7">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted">Official replays, highlights and archive links from the original publishers.</p><span className="chip">Verified sources</span></div>
    <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{officialVideos.map(v =>
      <Link href={v.href} target="_blank" rel="noopener noreferrer" key={v.id} className="arena-video-card group block">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface">
          <img src={v.id.length === 11 ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : v.artwork} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-[11px] font-medium text-white">{v.kind}</span>
        </div>
        <div className="mt-3"><h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-accent">{v.title}</h3><p className="mt-1 text-xs text-muted">{v.source} · {v.date} · {v.sport}</p><p className="mt-1 text-xs font-semibold text-accent">Watch on official source ↗</p></div>
      </Link>
    )}</div>
  </div>;
}

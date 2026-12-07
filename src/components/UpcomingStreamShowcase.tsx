import Link from "next/link";
import { editorialEvents, eventDateText } from "@/lib/sports/editorial-calendar";
import { getUpcomingFeed } from "@/lib/sports/public-feed";

/** Scheduled event previews (NOT streams). Fallback to actual dated public-feed fixtures when editorial dates expire. */
export async function UpcomingStreamShowcase() {
  const curated = editorialEvents().sort((a,b)=>{
    const p=(s:string)=>s==="pubg-mobile"?0:s==="cricket"?1:2;
    return p(a.sport)-p(b.sport)||a.dateStart.localeCompare(b.dateStart);
  }).slice(0,4);
  const publicRows = curated.length ? [] : await getUpcomingFeed(4);
  const cards = curated.length ? curated.map(e=>({
    id:e.id, title:e.title, subtitle:eventDateText(e),image:e.image,category:e.competition,
    href:e.localHref ?? e.sourceUrl, external:!e.localHref, sourceUrl:e.sourceUrl,
  })) : publicRows.map(m=>({
    id:m.externalId, title:m.title,subtitle:new Date(m.startsAt).toLocaleString("en-GB",{timeZone:"UTC",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})+" UTC",
    image:`/sports/${m.sportSlug}.webp`,category:m.league?.name||m.sportSlug,
    href:`/scores/${m.externalId}`,external:false,sourceUrl:null as string|null,
  }));
  if(!cards.length)return <p className="card p-5 text-sm text-muted">No upcoming fixtures are available from the connected public feed. Check the full sports schedule for more competitions.</p>;
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted">Upcoming match &amp; tournament previews. These are not live broadcasts on ArenaLive.</p><span className="chip">Upcoming · {cards.length} events</span></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(c=><article key={c.id} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg">
        <div className="relative aspect-[16/10] overflow-hidden bg-surface"><img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10"/><span className="absolute left-3 top-3 rounded-full border border-white/30 bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">UPCOMING</span><span className="absolute bottom-3 left-3 text-xs font-semibold text-white">{c.category}</span></div>
        <div className="flex flex-1 flex-col gap-1 p-4"><h3 className="line-clamp-2 text-sm font-bold group-hover:text-accent">{c.title}</h3><p className="text-xs text-muted">{c.subtitle}</p><div className="mt-auto flex flex-wrap items-center gap-3 pt-3 text-xs font-semibold">{c.external?<a href={c.href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Official schedule ↗</a>:<Link href={c.href} className="text-accent hover:underline">Event details ↗</Link>}{c.sourceUrl&&c.sourceUrl!==c.href&&<a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-accent">Official source ↗</a>}</div></div>
      </article>)}
    </div>
  </div>;
}

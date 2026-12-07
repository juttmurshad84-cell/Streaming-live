import Link from "next/link";
import { editorialEvents, eventDateText } from "@/lib/sports/editorial-calendar";

/** Verified editorial calendar, separate from the live sports provider and local stream uploads. */
export function InternationalSportsCalendar({sport,compact=false}:{sport?:string;compact?:boolean}) {
  const events = editorialEvents(Date.now(),sport);
  if (!events.length) return null;
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-muted">Verified international fixtures &amp; tournament dates · organizer sources · not confirmed ArenaLive broadcasts</p>
      <span className="chip">{events.length} scheduled events</span>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {events.slice(0,compact?6:18).map(e=><article key={e.id} className="card flex min-h-48 min-w-0 flex-col justify-between overflow-hidden p-4 transition hover:border-accent/40">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold text-accent">{e.competition}</span><span className="rounded-md border border-line px-2 py-0.5 text-[10px] font-bold text-muted">SCHEDULED</span></div>
          <h3 className="text-base font-bold leading-snug">{e.title}</h3>
          <p className="text-xs text-muted">{e.detail}</p>
          <p className="text-xs font-semibold text-accent">{eventDateText(e)}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold">
          {e.localHref && <Link href={e.localHref} className="text-accent hover:underline">ArenaLive event page ↗</Link>}
          <a href={e.sourceUrl} className="text-muted hover:text-accent" target="_blank" rel="noopener noreferrer">{e.sourceName} schedule ↗</a>
        </div>
      </article>)}
    </div>
  </div>;
}

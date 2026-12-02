import Link from "next/link";
import { getPublicMatches, getUpcomingFeed, type FeedMatch } from "@/lib/sports/public-feed";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";

export function ProviderMatchCards({ events }: {events:FeedMatch[]}) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{events.map(m=><article key={m.externalId} className="card block p-4 transition hover:border-accent/50">
    <div className="flex items-center justify-between gap-2 text-xs text-muted"><span className="truncate">{m.league?.name??m.sportSlug}</span><span className={m.status==="live"?"text-red-300 font-bold":""}>{m.status.toUpperCase()}</span></div>
    <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
      <span className="flex min-w-0 flex-col items-center gap-1 text-sm font-semibold">{m.home?.logo && <img src={m.home.logo} alt="" loading="lazy" className="h-9 w-9 object-contain"/>}<span className="line-clamp-2"><span className="inline-flex items-center justify-center gap-1.5"><TeamCountryFlag teamName={m.home?.name} league={m.league?.name} /><span>{m.home?.name??"TBC"}</span></span></span></span>
      <span className="text-xl font-bold tabular-nums">{m.homeScore!=null&&m.awayScore!=null&&m.status!=="scheduled"?`${m.homeScore} : ${m.awayScore}`:"vs"}</span>
      <span className="flex min-w-0 flex-col items-center gap-1 text-sm font-semibold">{m.away?.logo && <img src={m.away.logo} alt="" loading="lazy" className="h-9 w-9 object-contain"/>}<span className="line-clamp-2"><span className="inline-flex items-center justify-center gap-1.5"><TeamCountryFlag teamName={m.away?.name} league={m.league?.name} /><span>{m.away?.name??"TBC"}</span></span></span></span>
    </div>
    <div className="mt-4 border-t border-line pt-3 text-xs text-muted">{new Date(m.startsAt).toLocaleString("en-GB",{timeZone:"UTC",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})} UTC · TheSportsDB</div>
    <div className="mt-3 flex items-center justify-between gap-3 text-xs"><Link className="font-semibold text-accent hover:underline" href={`/scores/${m.externalId}`}>Match details →</Link><Link href={`/watch-match/source/${m.externalId}`} className="rounded-lg border border-line px-3 py-2 font-semibold hover:border-accent">Watch · Coming Soon</Link></div>
  </article>)}</div>;
}

/** Public feed is intentionally separate from server/streamer counts and import-backed UUID routes. */
export async function PublicFeedSection({ sport, mode="upcoming", title="Sports fixtures from public feed", limit=9 }:{sport?:string;mode?:"upcoming"|"results"|"today";title?:string;limit?:number}) {
  const events=mode === "upcoming" ? await getUpcomingFeed(limit,sport) : await getPublicMatches({sport,mode,limit});
  return <section className="mt-8 space-y-4">
    <div>{title && <h2 className="text-xl font-bold">{title}</h2>}<p className="mt-1 text-xs text-muted">Source: TheSportsDB public data (limited coverage, cached; NOT guaranteed live). Dates shown in UTC. No fixtures are invented.</p></div>
    {events.length?<ProviderMatchCards events={events}/>:<div className="card p-5 text-sm text-muted">No upcoming fixtures were returned by the available free feeds. Browse all leagues in Scores; this does not mean there are no upcoming games.</div>}
    <p className="text-xs text-muted">For official complete live results and player-by-player statistics, ArenaLive needs a licensed provider with coverage of your selected leagues.</p>
  </section>;
}

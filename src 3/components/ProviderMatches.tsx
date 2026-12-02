import { getPublicMatches, getUpcomingFeed } from "@/lib/sports/public-feed";
import { ProviderMatchCards } from "./ProviderMatchCards";
export { ProviderMatchCards };
/** Public feed is intentionally separate from server/streamer counts and import-backed UUID routes. */
export async function PublicFeedSection({ sport, mode="upcoming", title="Sports fixtures from public feed", limit=9 }:{sport?:string;mode?:"upcoming"|"results"|"today";title?:string;limit?:number}) {
  const events=mode === "upcoming" ? await getUpcomingFeed(limit,sport) : await getPublicMatches({sport,mode,limit});
  return <section className="mt-8 space-y-4">
    <div>{title && <h2 className="text-xl font-bold">{title}</h2>}<p className="mt-1 text-xs text-muted">Source: TheSportsDB public data (limited coverage, cached; NOT guaranteed live). Dates shown in UTC. No fixtures are invented.</p></div>
    {events.length?<ProviderMatchCards events={events}/>:<div className="card p-5 text-sm text-muted">No upcoming fixtures were returned by the available free feeds. Browse all leagues in Scores; this does not mean there are no upcoming games.</div>}
    <p className="text-xs text-muted">For official complete live results and player-by-player statistics, ArenaLive needs a licensed provider with coverage of your selected leagues.</p>
  </section>;
}

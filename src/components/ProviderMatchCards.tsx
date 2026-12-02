import Link from "next/link";
import type { FeedMatch } from "@/lib/sports/public-feed";
import { resultLine } from "@/lib/sports/match-order";
import { flagForCountry } from "@/lib/country-flags";
export function ProviderMatchCards({ events, single=false }: {events:FeedMatch[]; single?:boolean}) {
  return <div className={single ? "" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>{events.map(m=><article key={m.externalId} className="card block p-4 transition hover:border-accent/50">
    <div className="flex items-center justify-between gap-2 text-xs text-muted"><span className="truncate">{m.sportSlug} · {m.league?.name}</span><span className={m.status==="live"?"text-red-300 font-bold":""}>{m.status.toUpperCase()}</span></div>
    <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
      <span className="flex min-w-0 flex-col items-center gap-1 text-sm font-semibold">{m.home?.logo && <img src={m.home.logo} alt="" loading="lazy" className="h-9 w-9 object-contain"/>}<span className="line-clamp-2">{flagForCountry(m.home?.name) && <span className="mr-1">{flagForCountry(m.home?.name)}</span>}{m.home?.name??"TBC"}</span></span>
      <span className="text-xl font-bold tabular-nums">{m.homeScore!=null&&m.awayScore!=null&&m.status!=="scheduled"?`${m.homeScore} : ${m.awayScore}`:"vs"}</span>
      <span className="flex min-w-0 flex-col items-center gap-1 text-sm font-semibold">{m.away?.logo && <img src={m.away.logo} alt="" loading="lazy" className="h-9 w-9 object-contain"/>}<span className="line-clamp-2">{flagForCountry(m.away?.name) && <span className="mr-1">{flagForCountry(m.away?.name)}</span>}{m.away?.name??"TBC"}</span></span>
    </div>
    {m.status==="finished" && <p className="mt-2 text-sm font-semibold text-accent">{resultLine(m.sportSlug,m.home?.name || "Home",m.away?.name || "Away",m.homeScore,m.awayScore,m.resultText)}</p>}
    <div className="mt-4 border-t border-line pt-3 text-xs text-muted">{new Date(m.startsAt).toLocaleString("en-GB",{timeZone:"UTC",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})} UTC · TheSportsDB</div>
    <div className="mt-3 flex items-center justify-between gap-3 text-xs"><Link className="font-semibold text-accent hover:underline" href={`/scores/${m.externalId}`}>Match details →</Link><Link href={`/watch-match/source/${m.externalId}`} className="rounded-lg border border-line px-3 py-2 font-semibold hover:border-accent">Watch · Coming Soon</Link></div>
  </article>)}</div>;
}


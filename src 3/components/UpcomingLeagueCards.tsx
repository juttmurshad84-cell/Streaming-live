import Link from "next/link";
import { LEAGUES, LEAGUE_KEYS, scoreboard, todayKey, type LeagueKey } from "@/lib/sports/espn";
import { mixSports } from "@/lib/sports/match-order";

export async function UpcomingLeagueCards({league,sport}:{league?:LeagueKey;sport?:string}) {
  const keys = (league ? [league] : LEAGUE_KEYS).filter(k=>!sport || LEAGUES[k].category===sport);
  const batches = await Promise.all(keys.flatMap(k=>[0,1,2].map(n=>scoreboard(k,todayKey(n)))));
  const unique = new Map(batches.flat().map(m=>[m.league+":"+m.id,m]));
  const matches = [...unique.values()].filter(m=>m.state==="scheduled" && Date.parse(m.date)>Date.now()).sort((a,b)=>a.date.localeCompare(b.date));
  return <section className="mt-8 space-y-4"><h2 className="text-xl font-bold">League fixtures</h2>
    <div className="flex flex-wrap gap-2"><Link className="chip" href="/upcoming">All sports</Link>{LEAGUE_KEYS.map(k=><Link className="chip" key={k} href={`/upcoming?league=${k}`}>{LEAGUES[k].label}</Link>)}</div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{mixSports(matches,m=>m.sport || "other").map(m=><Link className="card p-4" key={m.league+m.id} href={`/scores/espn/${m.league}/${m.id}`}><p className="text-xs text-muted">{m.leagueName} · {new Date(m.date).toLocaleString("en-GB",{timeZone:"UTC"})} UTC</p><p className="mt-2 font-semibold">{m.name}</p></Link>)}</div></section>;
}

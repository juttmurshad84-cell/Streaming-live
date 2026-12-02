import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventExtras, getPublicEvent, getTeamPlayers } from "@/lib/sports/public-feed";
import { normalizeEvent } from "@/lib/sports/thesportsdb";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Match centre | ArenaLive"};
export default async function SourceMatchPage({params}:{params:Promise<{eventId:string}>}) {
  const {eventId}=await params;
  if (!/^\d{1,16}$/.test(eventId)) notFound();
  const raw=await getPublicEvent(eventId);
  if (!raw) notFound();
  const m=normalizeEvent(raw);
  if (!m) notFound();
  const [extras, home, away]=await Promise.all([getEventExtras(eventId), raw.idHomeTeam?getTeamPlayers(raw.idHomeTeam):Promise.resolve([]),raw.idAwayTeam?getTeamPlayers(raw.idAwayTeam):Promise.resolve([])]);
  const score=m.status!=="scheduled"&&m.homeScore!=null&&m.awayScore!=null?`${m.homeScore} — ${m.awayScore}`:"vs";
  return <div className="container-page py-8 space-y-7">
    <div className="card p-6 sm:p-8 text-center">
      <p className="text-xs uppercase tracking-wider text-accent">{m.league?.name??"Sports"} · {m.status.toUpperCase()}</p>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3"><h1 className="flex items-center justify-center gap-1.5 text-lg font-bold sm:text-2xl"><TeamCountryFlag teamName={m.home?.name} league={m.league?.name}/>{m.home?.name??"TBC"}</h1><div className="text-2xl font-extrabold sm:text-4xl">{score}</div><h2 className="flex items-center justify-center gap-1.5 text-lg font-bold sm:text-2xl"><TeamCountryFlag teamName={m.away?.name} league={m.league?.name}/>{m.away?.name??"TBC"}</h2></div>
      <p className="mt-5 text-sm text-muted">{new Date(m.startsAt).toLocaleString("en-GB",{timeZone:"UTC",dateStyle:"full",timeStyle:"short"})} UTC {m.period?` · ${m.period}`:""}</p>
      <p className="mt-2 text-xs text-muted">Source: TheSportsDB public feed · Scores may be delayed or incomplete; not a real-time guaranteed scoreboard.</p>
    </div>
    <div className="text-center"><Link className="btn-primary inline-flex" href={`/watch-match/source/${eventId}`}>Watch on ArenaLive · Coming Soon</Link></div>
    <section className="card overflow-hidden"><div className="border-b border-line p-5"><h2 className="text-lg font-bold">Match statistics</h2></div>
      {extras.stats.length?<div className="divide-y divide-line">{extras.stats.map((s,i)=><div key={i} className="grid grid-cols-[1fr_2fr_1fr] gap-2 p-3 text-center text-sm"><b>{s.intHome??"—"}</b><span className="text-muted">{s.strStat}</span><b>{s.intAway??"—"}</b></div>)}</div>:<p className="p-5 text-sm text-muted">Match-by-match statistics unavailable from this feed.</p>}
    </section>
    {extras.lineup.length>0&&<section className="card p-5"><h2 className="text-lg font-bold">Confirmed lineup (provider data)</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{extras.lineup.map((p,i)=><div key={`${p.idPlayer??i}-${i}`} className="flex items-center justify-between gap-3 border-b border-line pb-2 text-sm"><span>{p.idPlayer?<Link href={`/players/${p.idPlayer}`} className="hover:text-accent">{p.strPlayer}</Link>:p.strPlayer}</span><span className="text-muted">{p.strPosition??p.strTeam}</span></div>)}</div></section>}
    <div className="grid gap-5 md:grid-cols-2">{[{name:m.home?.name??"Home team",players:home},{name:m.away?.name??"Away team",players:away}].map(({name,players},i)=><section key={i} className="card p-5"><h2 className="text-lg font-bold">{name} · Players</h2>
      {Array.isArray(players)&&players.length?<div className="mt-4 divide-y divide-line">{players.map(p=><Link key={p.idPlayer??p.strPlayer} href={p.idPlayer?`/players/${p.idPlayer}`:`/scores/${eventId}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-accent"><span>{p.strPlayer}</span><span className="text-xs text-muted">{p.strPosition??"Player"}</span></Link>)}</div>:<p className="mt-3 text-sm text-muted">Roster not available in this provider's free data.</p>}
      </section>)}</div>
    <p className="text-xs text-muted">Free API may only return a sample of each roster or lineup. All player details and statistics are source-provided, not ArenaLive-generated.</p>
  </div>;
}

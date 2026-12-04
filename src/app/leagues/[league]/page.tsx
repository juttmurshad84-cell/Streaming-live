import Link from "next/link";
import { notFound } from "next/navigation";
import { leagueStandings, teamDirectory, scoreboard, LEAGUES, validLeague, todayKey } from "@/lib/sports/espn";
import { EspnLiveBoard } from "@/components/EspnLiveBoard";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
export const dynamic="force-dynamic";
export default async function LeaguePage({params}:{params:Promise<{league:string}>}){
 const {league}=await params;if(!validLeague(league))notFound();
 const date=todayKey();
 const [teams,rows,events]=await Promise.all([teamDirectory(league),leagueStandings(league),scoreboard(league,date)]);
 return <div className="container-page space-y-8 py-8">
  <header className="card p-6 sm:p-8"><p className="text-xs uppercase tracking-widest text-accent">League data · ArenaLive</p><h1 className="mt-2 text-3xl font-bold">{LEAGUES[league].label}</h1><p className="mt-2 text-sm text-muted">League standings, teams, rosters, recent/upcoming fixtures and match detail as provided by an unofficial public ESPN website feed.</p><Link className="mt-4 inline-block text-sm text-accent underline" href={`/scores?league=${league}`}>View scores and fixtures</Link></header>
  <section className="card overflow-hidden"><div className="border-b border-line p-5"><h2 className="text-xl font-semibold">Reported league standings</h2><p className="text-xs text-muted">Table may contain divisions/groups. Qualification and promotion rules vary by competition. Not all providers return complete tables.</p></div>
   {rows.length?<div className="overflow-x-auto"><table className="w-full min-w-[630px] text-left text-sm"><thead className="border-b border-line text-xs text-muted"><tr>{["Rank","Club / Team","Played","W","D","L","Pts","Diff"].map(s=><th key={s} className="px-3 py-3">{s}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.team.id} className="border-b border-line/50 hover:bg-card-hover"><td className="px-3 py-3 tabular-nums">{r.rank||i+1}</td><td className="px-3 py-3"><Link href={`/teams/${league}/${r.team.id}`} className="flex items-center gap-2 font-medium hover:text-accent">{r.team.logo?<img className="h-7 w-7 object-contain" src={r.team.logo} alt=""/>:null}<TeamCountryFlag country={r.team.country} teamName={r.team.name} league={league} />{r.team.name}</Link></td>{[r.played,r.wins,r.draws,r.losses,r.points,r.differential].map((v,j)=><td key={j} className="px-3 py-3 tabular-nums">{v||"—"}</td>)}</tr>)}</tbody></table></div>:<p className="p-5 text-sm text-muted">Standings not available for this league from the current feed. Club directory is shown below instead.</p>}
  </section>
  <section className="space-y-4"><div><h2 className="text-xl font-bold">Teams & player rosters ({teams.length})</h2><p className="text-xs text-muted">Select any team for its player profiles and roster. Missing teams mean the source has limited coverage.</p></div>{teams.length?<div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">{teams.map(t=><Link key={t.id} href={`/teams/${league}/${t.id}`} className="card flex items-center gap-3 p-4 hover:border-accent/50">{t.logo?<img src={t.logo} className="h-10 w-10 object-contain" alt="" loading="lazy"/>:null}<span className="flex items-center gap-1.5 text-sm font-semibold"><TeamCountryFlag country={t.country} teamName={t.name} league={league} />{t.name}</span></Link>)}</div>:<p className="card p-5 text-muted">Team list is not available from this feed.</p>}</section>
  <section className="space-y-3"><h2 className="text-xl font-bold">Today’s matches</h2><EspnLiveBoard league={league} date={date} initial={events}/></section>
 </div>;
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { LEAGUES, validLeague, teamDirectory, teamRoster, parseRoster, asObject, asText } from "@/lib/sports/espn";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
export const dynamic="force-dynamic";
export default async function TeamPage({params}:{params:Promise<{league:string;teamId:string}>}){
 const {league,teamId}=await params;if(!validLeague(league)||!/^\d{1,14}$/.test(teamId))notFound();
 const [teams,roster]=await Promise.all([teamDirectory(league),teamRoster(league,teamId)]);
 const team=teams.find(t=>t.id===teamId); if(!team&&!roster)notFound();
 const athletes=parseRoster(roster); const tm=team||{name:asText(asObject(asObject(roster).team).displayName)||`Team ${teamId}`,short:"",logo:null,record:null,id:teamId,abbreviation:""};
 return <div className="container-page space-y-7 py-8">
  <header className="card flex flex-wrap items-center gap-5 p-6 sm:p-8">{tm.logo&&<img className="h-20 w-20 object-contain" src={tm.logo} alt=""/>}<div><Link href={`/leagues/${league}`} className="text-xs uppercase text-accent">{LEAGUES[league].label} · Teams</Link><h1 className="mt-1 flex items-center gap-3 text-3xl font-bold"><TeamCountryFlag country={team?.country} teamName={tm.name} league={league} className="scale-125" /><span>{tm.name}</span></h1><p className="mt-2 text-sm text-muted">{tm.record?`Recent record: ${tm.record} · `:""}Roster from public ESPN website feed, may be delayed.</p></div></header>
  <section><h2 className="mb-4 text-xl font-bold">Players & roster ({athletes.length})</h2>{athletes.length?<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{athletes.map(p=><Link key={p.id} href={`/athletes/${league}/${p.id}`} className="card flex items-center gap-4 p-4 hover:border-accent/50">{p.headshot?<img src={p.headshot} className="h-14 w-14 rounded-lg object-cover" alt="" loading="lazy"/>:<div className="grid h-14 w-14 place-items-center rounded-lg bg-surface text-2xl">👤</div>}<div><p className="font-semibold">{p.name}</p><p className="text-xs text-muted">{p.position||"Player"}{p.number?` · #${p.number}`:""}</p></div></Link>)}</div>:<p className="card p-5 text-sm text-muted">Player roster not provided by this source for this team. No names or stats have been invented.</p>}</section>
 </div>;
}

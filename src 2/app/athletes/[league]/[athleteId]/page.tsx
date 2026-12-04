import Link from "next/link";
import { notFound } from "next/navigation";
import { athleteProfile, validLeague, LEAGUES, asObject, asArray, asText } from "@/lib/sports/espn";
export const dynamic="force-dynamic";
export default async function AthletePage({params}:{params:Promise<{league:string;athleteId:string}>}) {
 const {league,athleteId}=await params;if(!validLeague(league)||!/^\d{1,14}$/.test(athleteId))notFound();
 const response=await athleteProfile(league,athleteId);if(!response)notFound();
 const info=asObject(response.athlete||response);const team=asObject(info.team);const position=asObject(info.position);
 const image=asText(asObject(info.headshot).href);const name=asText(info.displayName||info.fullName||info.name||`Athlete ${athleteId}`);
 const statBlocks=asArray(response.statistics||response.stats).flatMap(raw=>{const block=asObject(raw);return asArray(block.statistics||block.stats).map(s=>({category:asText(block.displayName||block.name||"Stats"),value:asObject(s)}));});
 const keys=statBlocks.slice(0,36).filter(x=>asText(x.value.displayName||x.value.name));
 return <div className="container-page space-y-6 py-8"><header className="card flex flex-wrap items-center gap-5 p-6 sm:p-8">{image&&/^https:\/\//.test(image)?<img src={image} alt="" className="h-24 w-24 rounded-xl object-cover"/>:null}<div><Link href={`/leagues/${league}`} className="text-xs uppercase text-accent">{LEAGUES[league].label} · Athlete profile</Link><h1 className="mt-1 text-3xl font-bold">{name}</h1><p className="mt-2 text-sm text-muted">{[asText(team.displayName),asText(position.displayName),asText(info.jersey)?`#${info.jersey}`:""].filter(Boolean).join(" · ")}</p></div></header>
 <section className="card overflow-hidden"><div className="border-b border-line p-5"><h2 className="text-xl font-bold">Season & career statistics</h2><p className="mt-1 text-xs text-muted">Displayed only if returned in the provider’s public athlete overview.</p></div>
 {keys.length?<div className="grid gap-px bg-line sm:grid-cols-2">{keys.map((row,i)=><div key={i} className="flex items-center justify-between gap-3 bg-card p-4"><span className="text-sm text-muted">{asText(row.value.displayName||row.value.name)}</span><b className="tabular-nums">{asText(row.value.displayValue||row.value.value)||"—"}</b></div>)}</div>:<div className="p-6 text-sm text-muted">Detailed statistical totals are not available from this public source for this athlete. View the match centre for source-provided individual box scores.</div>}</section></div>;
}

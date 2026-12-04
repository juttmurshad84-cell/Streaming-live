import Link from "next/link";
import { notFound } from "next/navigation";
import { validLeague, LEAGUES, matchSummary, asObject, asArray, asText } from "@/lib/sports/espn";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { EspnMatchLiveStatus, type MatchLiveStatus } from "@/components/EspnMatchLiveStatus";
export const dynamic="force-dynamic";
export default async function MatchDetails({params}:{params:Promise<{league:string;eventId:string}>}){
 const {league,eventId}=await params;if(!validLeague(league)||!/^\d{1,14}$/.test(eventId))notFound();
 const data=await matchSummary(league,eventId);if(!data)notFound();
 const header=asObject(data.header),comp=asObject(asArray(header.competitions)[0]),teams=asArray(comp.competitors).map(asObject);
 const home=teams.find(t=>t.homeAway==="home")||{},away=teams.find(t=>t.homeAway==="away")||{};
 const ht=asObject(home.team),at=asObject(away.team),status=asObject(comp.status),st=asObject(status.type);
 const boxes=asObject(data.boxscore),boxTeams=asArray(boxes.teams).map(asObject);
 const boxPlayers=asArray(boxes.players).map(asObject);
 const boxAthletes=boxPlayers.flatMap(group=>asArray(group.statistics).flatMap(raw=>{
  const stat=asObject(raw);return asArray(stat.athletes).map(item=>({team:asText(asObject(group.team).displayName),player:asObject(item),labels:asArray(stat.labels),keys:asArray(stat.keys)}));
 }));
 const detail=asObject(data.gameInfo),venue=asObject(detail.venue);
 const rawState=asText(st.state).toLowerCase(),statusName=asText(st.name).toLowerCase();
 const state:MatchLiveStatus["state"]=statusName.includes("postpon")||statusName.includes("cancel")?"postponed":rawState==="in"?"live":rawState==="post"?"final":"scheduled";
 const getScore=(v:Record<string,unknown>)=>v.score===undefined||v.score===null||v.score===""?null:asText(v.score);
 const initial:MatchLiveStatus={state,statusText:asText(st.shortDetail||st.detail||st.description||st.name),period:asText(status.period),clock:asText(status.displayClock),homeScore:getScore(home),awayScore:getScore(away)};
 return <div className="container-page space-y-7 py-8">
  <header className="card p-6 text-center sm:p-8"><Link href={`/leagues/${league}`} className="text-xs uppercase tracking-widest text-accent">{LEAGUES[league].label}</Link><p className="mt-2 text-xs text-muted">{asText(st.detail||st.description||st.name)||"Match details"}</p>
   <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4"><Link href={ht.id?`/teams/${league}/${asText(ht.id)}`:`/leagues/${league}`} className="space-y-3 text-center hover:text-accent">{ht.logo?<img src={asText(ht.logo)} alt="" className="mx-auto h-14 w-14 object-contain"/>:null}<h1 className="text-base font-bold sm:text-xl"><span className="inline-flex items-center gap-2"><TeamCountryFlag country={asText(asObject(ht.country).name||ht.country)} teamName={asText(ht.displayName||ht.name)} league={league}/>{asText(ht.displayName||ht.name)||"Home"}</span></h1></Link><EspnMatchLiveStatus league={league} eventId={eventId} initial={initial} /><Link href={at.id?`/teams/${league}/${asText(at.id)}`:`/leagues/${league}`} className="space-y-3 text-center hover:text-accent">{at.logo?<img src={asText(at.logo)} alt="" className="mx-auto h-14 w-14 object-contain"/>:null}<h2 className="text-base font-bold sm:text-xl"><span className="inline-flex items-center gap-2"><TeamCountryFlag country={asText(asObject(at.country).name||at.country)} teamName={asText(at.displayName||at.name)} league={league}/>{asText(at.displayName||at.name)||"Away"}</span></h2></Link></div>
   <p className="mt-4 text-xs text-muted">{asText(venue.fullName)||"Venue not listed"} · Source-reported score, which may be delayed.</p><Link href={`/watch-match/${league}/${eventId}`} className="btn-primary mt-5 inline-flex">Watch on ArenaLive · Coming Soon</Link>
  </header>
  <section className="grid gap-5 lg:grid-cols-2"><div className="card overflow-hidden"><div className="border-b border-line p-5"><h2 className="text-lg font-bold">Team match stats</h2></div>
  {boxTeams.length?<div className="divide-y divide-line">{boxTeams.map((entry,i)=><div key={i} className="p-5"><p className="mb-3 font-semibold">{asText(asObject(entry.team).displayName)}</p><div className="grid grid-cols-2 gap-2">{asArray(entry.statistics).slice(0,20).map((s,j)=>{const v=asObject(s);return <div key={j} className="flex justify-between gap-2 text-xs"><span className="text-muted">{asText(v.label||v.name)}</span><b>{asText(v.displayValue)||"—"}</b></div>})}</div></div>)}</div>:<p className="p-5 text-sm text-muted">Source has not published match-level team stats.</p>}</div>
  <div className="card overflow-hidden"><div className="border-b border-line p-5"><h2 className="text-lg font-bold">Player box score</h2><p className="mt-1 text-xs text-muted">Only player statistics published by the match provider are displayed.</p></div>{boxAthletes.length?<div className="divide-y divide-line">{boxAthletes.slice(0,80).map((row,i)=>{const athlete=asObject(row.player.athlete);return <div key={i} className="flex items-center justify-between gap-2 p-3 text-sm"><div><Link className="font-semibold hover:text-accent" href={athlete.id?`/athletes/${league}/${asText(athlete.id)}`:`/leagues/${league}`}>{asText(athlete.displayName||athlete.fullName)||"Player"}</Link><p className="text-xs text-muted">{row.team}</p></div><span className="max-w-48 text-right text-xs tabular-nums text-muted">{asArray(row.player.stats).map(asText).slice(0,8).join(" · ")||"—"}</span></div>})}</div>:<p className="p-5 text-sm text-muted">Player box score not available for this event/sport.</p>}</div></section>
  <p className="text-xs text-muted">Feed: ESPN public website API (unofficial). Match scores, lineups and statistics are provided as-is; not a licensed live-score guarantee.</p>
 </div>;
}

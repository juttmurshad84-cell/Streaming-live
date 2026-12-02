"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { EspnMatch, LeagueKey } from "@/lib/sports/espn";
import { flagForCountry } from "@/lib/country-flags";

const label=(m:EspnMatch)=>m.state==="live"?"● LIVE":m.state==="final"?"FINAL":m.state==="postponed"?"POSTPONED":"UPCOMING";
const nice=(date:string)=>new Date(date).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
function EventCard({m}:{m:EspnMatch}){
 return <article className="card space-y-4 p-4">
  <div className="flex justify-between gap-2 text-xs"><span className="text-muted">{m.leagueName} · {nice(m.date)}</span><span className={m.state==="live"?"font-bold text-red-400":"text-muted"}>{label(m)}</span></div>
  <Link href={`/scores/espn/${m.league}/${m.id}`} className="block rounded-xl hover:bg-card-hover" aria-label={`Match details for ${m.name}`}>
   <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
    {[m.home,m.away].slice(0,1).map(team=><div className="min-w-0" key={team.id}>{team.logo?<img className="mx-auto mb-2 h-10 w-10 object-contain" src={team.logo} alt="" loading="lazy"/>:null}<p className="line-clamp-2 text-sm font-semibold">{flagForCountry(team.country ?? team.name) && <span className="mr-1" title={team.country ?? undefined}>{flagForCountry(team.country ?? team.name)}</span>}{team.short}</p><p className="text-xs text-muted">{team.record||""}</p></div>)}
    <div className="min-w-14"><p className="whitespace-nowrap text-xl font-bold tabular-nums">{m.homeScore!==null&&m.awayScore!==null?`${m.homeScore}–${m.awayScore}`:"vs"}</p>{m.state==="live"?<p className="text-[11px] text-red-300">{m.clock||m.statusText}</p>:null}</div>
    {[m.away].map(team=><div className="min-w-0" key={team.id}>{team.logo?<img className="mx-auto mb-2 h-10 w-10 object-contain" src={team.logo} alt="" loading="lazy"/>:null}<p className="line-clamp-2 text-sm font-semibold">{team.short}</p><p className="text-xs text-muted">{team.record||""}</p></div>)}
   </div>
  </Link>
  <div className="flex items-center justify-between gap-2 border-t border-line pt-3 text-xs"><span className="truncate text-muted">{m.statusText}</span><Link href={`/watch-match/${m.league}/${m.id}`} className="shrink-0 rounded-lg bg-primary/20 px-3 py-2 font-semibold text-accent hover:bg-primary/30">Watch stream · Soon</Link></div>
 </article>
}
export function EspnLiveBoard({league,initial,date,showTabs=true}:{league:LeagueKey;initial:EspnMatch[];date:string;showTabs?:boolean}){
 const [events,setEvents]=useState(initial);const [stamp,setStamp]=useState("");const [error,setError]=useState(false);
 useEffect(()=>{setEvents(initial);setError(false);},[initial,league,date]);
 useEffect(()=>{
  let active=true;
  async function tick(){try{
   const r=await fetch(`/api/sports/scoreboard?league=${encodeURIComponent(league)}&date=${date}`,{cache:"no-store"});if(!r.ok)throw Error("provider unavailable");
   const j=await r.json() as {events?:EspnMatch[],updatedAt?:string};
   if(active&&Array.isArray(j.events)){setEvents(j.events);setStamp(j.updatedAt||"");setError(false);}
  }catch{if(active)setError(true);}}
  // Immediate refresh on mount, then poll only while visible in an open tab.
  void tick();const interval=setInterval(()=>{if(document.visibilityState==="visible")void tick();},45000);
  return ()=>{active=false;clearInterval(interval);};
 },[league,date]);
 const live=events.filter(m=>m.state==="live");const future=events.filter(m=>m.state==="scheduled");const final=events.filter(m=>m.state==="final"||m.state==="postponed");
 return <section className="space-y-5" aria-live="off">
  {showTabs&&<div className="flex flex-wrap gap-2 text-sm"><span className="chip">{events.length} reported matches</span><span className="chip">{live.length} in progress</span><span className="chip">{future.length} upcoming</span></div>}
  <p className="text-xs text-muted">Source: ESPN public website feed (unofficial) · Polls every ~45 seconds while tab is active · {stamp?`Last checked ${new Date(stamp).toLocaleTimeString()}`:"Loading updates"}{error?" · Refresh failed; last available scores shown":""}. Provider feed may be delayed or unavailable.</p>
  {[{title:"Matches in progress",items:live},{title:"Upcoming",items:future},{title:"Final results",items:final}].map(group=><div key={group.title} className="space-y-3"><h2 className="text-lg font-bold">{group.title} <span className="text-sm font-normal text-muted">({group.items.length})</span></h2>
  {group.items.length?<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{group.items.map(m=><EventCard key={m.id} m={m}/>)}</div>:<p className="rounded-xl border border-line px-4 py-3 text-sm text-muted">No {group.title.toLowerCase()} reported for this league/date.</p>}
  </div>)}
 </section>;
}

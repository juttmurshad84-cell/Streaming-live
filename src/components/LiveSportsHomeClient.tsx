"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EspnMatch } from "@/lib/sports/espn";
import { teamCountryCode } from "@/lib/country-flags";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";
import { LiveMatchClock } from "@/components/LiveMatchClock";

import type { FeedMatch } from "@/lib/sports/public-feed";
import { mixSports, resultLine } from "@/lib/sports/match-order";


type Side = {name:string; short?:string; externalId?:string; logo?:string|null; country?:string|null};
type Card = {
  key:string; sport:string; league:string; label:string; status:string;
  home:Side; away:Side; score:string; detail:string; details:string;
  watch?:string; clock?:EspnMatch; empty?:boolean;
};

const score = (h:unknown,a:unknown) => h == null || a == null ? "vs" : h+" : "+a;

function ScoreFlag({team,league}:{team:Side;league:string}) {
  const id=team.externalId;
  const [found,setFound]=useState<{id:string;country:string}|null>(null);
  const known=teamCountryCode({country:team.country,teamName:team.name,league});
  useEffect(()=>{
    if(known || !id) return;
    const controller=new AbortController();
    fetch("/api/sports/team-country?id="+encodeURIComponent(id),{signal:controller.signal})
      .then(r=>r.ok?r.json():null)
      .then(data=>{if(typeof data?.country==="string" && !controller.signal.aborted) setFound({id,country:data.country});})
      .catch(()=>{});
    return ()=>controller.abort();
  },[known,id]);
  return <TeamCountryFlag country={team.country || (found && found.id===id ? found.country : null)} teamName={team.name} league={league}/>;
}

function MiniCard({m}:{m:Card}) {
  const side = (team:Side, right:boolean) => <span className={`flex min-w-0 items-center gap-1.5 truncate font-medium ${right ? "flex-row-reverse text-right" : ""}`}>
    {team.logo && <img src={team.logo} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain" />}
    <span className="truncate" title={team.name}>{team.short || team.name}</span>
    <ScoreFlag team={team} league={m.league} />
  </span>;
  return <article className="score-card card flex h-32 min-w-0 flex-col justify-between p-4">
    <div className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-muted">{m.label}</span><span className={m.status==="LIVE" ? "shrink-0 font-bold text-red-300" : "shrink-0 text-muted"}>{m.status==="LIVE" ? "● LIVE" : m.status}</span></div>
    {m.empty ? <p className="text-sm text-muted">No cricket fixture reported</p> : <Link href={m.details} className="flex min-w-0 items-center justify-between gap-2 text-sm hover:text-accent">
      {side(m.home,false)}
      <span className="shrink-0 text-center"><strong className="tabular-nums">{m.score}</strong>
      {m.clock && <span className="block text-[11px]"><LiveMatchClock {...m.clock} /></span>}</span>
      {side(m.away,true)}
    </Link>}
    <div className="min-w-0 truncate text-xs text-accent" title={m.detail}>
      {m.detail ? <Link href={m.details}>{m.detail}</Link> : <Link href={m.watch || m.details}>{m.empty ? "Cricket fixtures →" : "Watch Stream · Coming Soon"}</Link>}
    </div>
  </article>;
}

export function LiveSportsHomeClient({ initial, initialFeed }: { initial: EspnMatch[]; initialFeed: FeedMatch[] }) {
  const [feed,setFeed] = useState(initialFeed);
  const [events, setEvents] = useState(initial);
  const [checked, setChecked] = useState("");
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    let busy = false;
    const controller = new AbortController();
    async function refresh() {
      if (!active || busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        
        const res = await fetch("/api/sports/mixed", { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Sports feed unavailable");
        const payload = await res.json() as { events?: EspnMatch[]; feed: FeedMatch[]; updatedAt?: string };
        if (!Array.isArray(payload.events) || !Array.isArray(payload.feed)) throw new Error("Invalid response");
        if (active) { setEvents(payload.events); setFeed(payload.feed); setChecked(payload.updatedAt || ""); setError(false); }
      } catch { if (active && !controller.signal.aborted) setError(true); }
      finally { busy = false; }
    }
    const onWake = () => { if (document.visibilityState === "visible") void refresh(); };
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 25_000);
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    window.addEventListener("online", onWake);
    return () => { active = false; controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onWake); window.removeEventListener("focus", onWake); window.removeEventListener("online", onWake); };
  }, []);

  const espn = events.filter(m => m.state === "live" || m.state === "final");
  const signature = (sport:string, day:string, a:string, b:string) =>
    [sport,day.slice(0,10),...[a,b].map(n=>n.trim().toLowerCase()).sort()].join("|");
  const covered = new Set(espn.map(m=>signature(m.sport || "other",m.date,m.home.name,m.away.name)));
  const cards: Card[] = espn.map(m => ({
    key:m.league+m.id, sport:m.sport || "other", league:m.league,label:m.leagueName,
    status:m.state==="live" ? "LIVE" : "FINAL", home:m.home,away:m.away,
    score:score(m.homeScore,m.awayScore), detail:m.result || "", clock:m.state==="live" ? m : undefined,
    details:`/scores/espn/${m.league}/${m.id}`, watch:`/watch-match/${m.league}/${m.id}`,
  }));
  for (const m of feed) {
    if (covered.has(signature(m.sportSlug,m.startsAt,m.home?.name || "",m.away?.name || ""))) continue;
    const names = m.title.split(/\s+(?:vs?\.?|versus)\s+/i);
    const home = m.home || {name:names[0],logo:null};
    const away = m.away || {name:names[1] || "TBC",logo:null};
    const scheduled = m.status==="scheduled";
    cards.push({
      key:"db"+m.externalId,sport:m.sportSlug,league:m.league?.name || "",
      label:[m.sportSlug[0].toUpperCase()+m.sportSlug.slice(1),m.league?.name].filter(Boolean).join(" · "),
      status:scheduled ? "UPCOMING" : m.status==="live" ? "LIVE" : "FINAL",home,away,
      score:scheduled ? "vs" : score(m.homeScore,m.awayScore),
      detail:scheduled ? m.startsAt.slice(0,16).replace("T"," ")+" UTC" : m.status==="finished" ? resultLine(m.sportSlug,home.name,away.name,m.homeScore,m.awayScore,m.resultText) : "",
      details:`/scores/${m.externalId}`,watch:`/watch-match/source/${m.externalId}`,
    });
  }
  cards.sort((a,b)=>Number(b.status==="LIVE")-Number(a.status==="LIVE"));
  const cricket = cards.find(c=>c.sport==="cricket");
  const showing = mixSports(cards.filter(c=>c.sport!=="cricket"),c=>c.sport,5);
  showing.splice(1,0,cricket || {key:"cricket",sport:"cricket",league:"",label:"Cricket",status:"",empty:true,
    home:{name:""},away:{name:""},score:"",detail:"",details:"/upcoming?sport=cricket"});
  return <>

    {showing.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{showing.map(c => <MiniCard key={c.key} m={c} />)}</div> : <div className="card p-5 text-sm text-muted">No verified match data returned for these selected leagues today. Explore all leagues and dates in the Match Centre.</div>}
    <details className="score-info"><summary>Score updates & sources</summary>
    <p className="text-xs text-muted">ESPN and TheSportsDB · Today (UTC) · Auto-checks about every 25s while tab is active{checked ? ` · Last checked ${new Date(checked).toLocaleTimeString()}` : ""}{error ? " · Connection unavailable; showing last known scores" : ""}. ~ soccer clock seconds are estimates, not official.</p>
    </details>
  </>;
}

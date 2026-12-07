import { LiveSportsHome } from "@/components/LiveSportsHome";
import Link from "next/link";
import type { Metadata } from "next";
import { scoreboard, todayKey, LEAGUES, LEAGUE_KEYS, validLeague } from "@/lib/sports/espn";
import { EspnLiveBoard } from "@/components/EspnLiveBoard";
import { PublicFeedSection } from "@/components/ProviderMatches";
import { SportmonksCricketBoard } from "@/components/SportmonksCricketBoard";
export const metadata:Metadata={title:"Live Scores, Fixtures & Teams | ArenaLive"};
export const dynamic="force-dynamic";
export default async function ScoresPage({searchParams}:{searchParams:Promise<{league?:string;date?:string}>}) {
 const q=await searchParams;
 const league=validLeague(q.league||"")?q.league as keyof typeof LEAGUES:"nba";
 const date=q.date&&/^\d{8}$/.test(q.date)?q.date:todayKey();
 const events=await scoreboard(league,date);
 const dates=[-1,0,1,2,3].map(offset=>({key:todayKey(offset),label:offset===0?"Today":offset===-1?"Yesterday":offset===1?"Tomorrow":new Date(Date.now()+offset*86400000).toLocaleDateString("en-GB",{month:"short",day:"numeric"})}));
 return <div className="container-page space-y-7 py-8">
  <div className="card p-6 sm:p-8"><p className="text-xs font-semibold uppercase tracking-widest text-accent">ArenaLive · Match Centre</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Live scores, standings & player stats</h1><p className="mt-2 text-sm text-muted">Choose a league to see source-reported results, team rosters and players. This public ESPN website feed is unofficial and not a guaranteed licensed live-score service.</p><div className="mt-4 flex flex-wrap gap-3"><Link className="btn-secondary btn-sm" href={`/leagues/${league}`}>Full league standings & teams</Link><Link className="btn-secondary btn-sm" href="/pubg-mobile">PUBG Mobile · PMGC 2026</Link></div></div>
  {!q.league && date === todayKey() && <LiveSportsHome />}
  <nav aria-label="Leagues" className="flex flex-wrap gap-2">{LEAGUE_KEYS.map(k=><Link key={k} href={`/scores?league=${k}&date=${date}`} className={k===league?"btn-primary btn-sm":"btn-secondary btn-sm"}>{LEAGUES[k].label}</Link>)}</nav>
  <nav aria-label="Match days" className="flex flex-wrap gap-2">{dates.map(d=><Link key={d.key} href={`/scores?league=${league}&date=${d.key}`} className={d.key===date?"chip border border-accent text-accent":"chip"}>{d.label}</Link>)}</nav>
  <EspnLiveBoard league={league} date={date} initial={events}/>
  <section className="card p-5 text-sm text-muted"><h2 className="font-semibold text-fg">Other sports</h2><p className="mt-2">Cricket, rugby, tennis, volleyball and badminton have additional fixtures from TheSportsDB where available, but no verified free real-time feed for all events. Never mistake a missing score for a 0–0 draw.</p><div className="mt-3 flex flex-wrap gap-2">{["cricket","tennis","rugby","volleyball","badminton"].map(s=><Link key={s} className="chip hover:text-accent" href={`/sports/${s}`}>{s[0].toUpperCase()+s.slice(1)}</Link>)}</div></section>
  <SportmonksCricketBoard />
  <PublicFeedSection title="Additional reported fixtures · Limited coverage" mode="upcoming" limit={6}/>
 </div>;
}

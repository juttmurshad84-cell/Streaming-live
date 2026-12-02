import type { Metadata } from "next";
import { getFootballStandings } from "@/lib/sports/public-feed";
export const metadata:Metadata={title:"Football standings | ArenaLive"};
export const dynamic="force-dynamic";
export default async function StandingsPage(){
  const standings=await getFootballStandings();
  return <div className="container-page py-8 space-y-5"><div><h1 className="text-3xl font-bold">Football standings</h1><p className="mt-2 text-sm text-muted">English Premier League · TheSportsDB free feed (TOP FIVE ONLY). This is not the full official table.</p></div>
  <section className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-line text-muted"><tr>{["Pos","Team","P","W","D","L","GD","Pts"].map(h=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{standings.map((s,i)=><tr key={`${s.intRank}-${s.strTeam}`} className="border-b border-line/50"><td className="px-4 py-3">{s.intRank??i+1}</td><td className="px-4 py-3 font-semibold">{s.strTeam}</td>{[s.intPlayed,s.intWin,s.intDraw,s.intLoss,s.intGoalDifference,s.intPoints].map((v,j)=><td key={j} className="px-4 py-3 tabular-nums">{v??"—"}</td>)}</tr>)}</tbody></table></div>
  {!standings.length&&<p className="p-5 text-sm text-muted">League table is temporarily unavailable from the public provider.</p>}</section>
  <p className="text-xs text-muted">Updated at provider: {standings[0]?.dateUpdated??"Unknown"} UTC. Qualification indicators are not certified; the source may be stale and omits teams outside the top five.</p></div>;
}

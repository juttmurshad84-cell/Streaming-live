import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlayerDetails } from "@/lib/sports/public-feed";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Player profile | ArenaLive"};
export default async function PlayerPage({params}:{params:Promise<{playerId:string}>}) {
  const {playerId}=await params;
  if (!/^\d{1,16}$/.test(playerId)) notFound();
  const {player,stats}=await getPlayerDetails(playerId);
  if (!player) notFound();
  return <div className="container-page py-8 space-y-6">
    <header className="card flex items-center gap-5 p-6 sm:p-8">
      {player.strThumb&&<img src={player.strThumb} alt="" className="h-24 w-24 rounded-2xl object-cover"/>}
      <div><p className="text-xs uppercase tracking-wider text-accent">Player profile · TheSportsDB</p><h1 className="mt-2 text-2xl font-bold">{player.strPlayer}</h1><p className="mt-2 text-sm text-muted">{[player.strTeam,player.strPosition,player.strNationality].filter(Boolean).join(" · ")}</p></div>
    </header>
    <section className="card overflow-hidden"><div className="border-b border-line p-5"><h2 className="text-xl font-bold">Available player statistics</h2><p className="mt-1 text-xs text-muted">Historical, partial, source-provided records. Not guaranteed current-season totals.</p></div>
      {stats.length?<div className="divide-y divide-line">{stats.map((s,i)=><div className="grid grid-cols-[2fr_1fr_1fr] gap-3 p-4 text-sm" key={i}><div><b>{s.strStatistic??"Statistic"}</b><p className="text-xs text-muted">{s.strLeague??""}</p></div><span className="text-muted">{s.strSeason??"—"}</span><strong className="text-right tabular-nums">{s.strValue??"—"}</strong></div>)}</div>:<p className="p-5 text-sm text-muted">No verified individual statistics are available in this free provider feed for this player.</p>}
    </section>
  </div>;
}

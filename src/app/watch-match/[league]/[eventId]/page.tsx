import Link from "next/link";
import { notFound } from "next/navigation";
import { validLeague, LEAGUES } from "@/lib/sports/espn";
export const metadata={title:"Watch match — Coming soon | ArenaLive"};
export default async function WatchSoon({params}:{params:Promise<{league:string;eventId:string}>}){
 const {league,eventId}=await params;if(!validLeague(league)||!/^\d{1,14}$/.test(eventId))notFound();
 return <div className="container-page py-10"><div className="mx-auto max-w-4xl space-y-6"><div className="relative grid aspect-video place-items-center overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface to-card"><div className="absolute -right-20 top-4 h-60 w-60 rounded-full bg-primary/15 blur-3xl"/><div className="relative space-y-4 px-6 text-center"><div className="text-5xl">▶</div><h1 className="text-3xl font-extrabold sm:text-4xl">Stream coming soon</h1><p className="text-sm text-muted">ArenaLive match streaming is not enabled yet. We will show an authorized stream here once broadcasting infrastructure and rights are configured.</p><span className="chip">No video available yet</span></div></div><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-semibold">{LEAGUES[league].label} · Match coverage</h2><p className="text-sm text-muted">Follow the score and team statistics while streaming is unavailable.</p></div><Link className="btn-primary" href={`/scores/espn/${league}/${eventId}`}>View match score & stats</Link></div></div></div>;
}

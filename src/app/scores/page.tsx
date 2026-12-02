import type { Metadata } from "next";
import Link from "next/link";
import { PublicFeedSection } from "@/components/ProviderMatches";
export const metadata:Metadata={title:"Match Centre · Scores & Fixtures"};
export const dynamic="force-dynamic";
export default async function ScoresPage() {
 return <div className="container-page py-8">
   <div className="card p-5 sm:p-8"><p className="text-xs font-semibold uppercase tracking-widest text-accent">ArenaLive Match Centre</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Scores, fixtures & player stats</h1>
   <p className="mt-3 text-sm text-muted">Real events returned by TheSportsDB. This public free feed has limited event coverage and delayed updates, not a guaranteed minute-by-minute live scoreboard.</p>
   <Link href="/standings" className="mt-4 inline-block text-sm text-accent underline">Football standings (partial top five)</Link></div>
   <PublicFeedSection title="Matches in progress · as reported by the feed" mode="today" limit={9}/>
   <PublicFeedSection title="Upcoming fixtures" mode="upcoming" limit={12}/>
   <PublicFeedSection title="Recently completed matches" mode="results" limit={12}/>
 </div>;
}

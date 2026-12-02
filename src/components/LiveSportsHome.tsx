import Link from "next/link";
import { mixedScores } from "@/lib/sports/mixed";
import { LiveSportsHomeClient } from "@/components/LiveSportsHomeClient";

export async function LiveSportsHome() {
  const {events,feed} = await mixedScores();
  return <section className="mt-9 space-y-4">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold sm:text-2xl">Live scores &amp; today’s results</h2><Link href="/scores" className="text-sm font-semibold text-accent">All scores →</Link></div>
    <LiveSportsHomeClient initial={events} initialFeed={feed} />
  </section>;
}

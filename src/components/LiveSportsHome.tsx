import Link from "next/link";
import { scoreboard, todayKey, type LeagueKey } from "@/lib/sports/espn";
import { LiveSportsHomeClient } from "@/components/LiveSportsHomeClient";

const leagues: LeagueKey[] = ["nba", "nhl", "premier-league", "la-liga", "nfl"];
export async function LiveSportsHome() {
  const reports = await Promise.all(leagues.map(l => scoreboard(l, todayKey())));
  return <section className="mt-9 space-y-4">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold sm:text-2xl">Live scores & match centre</h2><Link href="/scores" className="text-sm font-semibold text-accent">All scores →</Link></div>
    <LiveSportsHomeClient initial={reports.flat()} leagues={leagues} />
  </section>;
}

import Link from "next/link";
import { PageHeader } from "@/components/blocks";
import { LEAGUES, LEAGUE_KEYS } from "@/lib/sports/espn";

export const metadata = { title: "Standings & Leagues | ArenaLive" };

const sports = [
  ["soccer", "Football"], ["basketball", "Basketball"], ["football", "American football"],
  ["hockey", "Ice hockey"], ["baseball", "Baseball"],
] as const;

export default function StandingsIndex() {
  return (
    <div className="container-page py-8">
      <PageHeader title="Leagues & standings" description="Choose a league to see standings, teams, player rosters and fixtures. Coverage varies by provider." />
      <div className="standings-directory">
        {sports.map(([key, label]) => (
          <section key={key}>
            <h2>{label}</h2>
            <ul>
              {LEAGUE_KEYS.filter(id => LEAGUES[id].sport === key).map(id => (
                <li key={id}><Link href={`/leagues/${id}`}>{LEAGUES[id].label}<span aria-hidden>→</span></Link></li>
              ))}
            </ul>
          </section>
        ))}
        <section><h2>Esports</h2><ul><li><Link href="/pubg-mobile">PUBG Mobile · PMGC 2026<span aria-hidden>→</span></Link></li></ul></section>
      </div>
    </div>
  );
}

import type { Match } from "@/lib/types";
import { computeTeamForms, estimateMatch } from "@/lib/sports/analysis";
import { TeamCountryFlag } from "@/components/TeamCountryFlag";

/** Only imported, completed results count. A partial form table is never called official standings. */
export function TeamFormLeaderboard({ matches, sport }: { matches: Match[]; sport: string }) {
  if (sport === "esports") return null; // battle royale needs placement/kill ranking, not binary win/loss
  const rows = computeTeamForms(matches).filter((t) => t.played >= 2).slice(0, 8);
  if (rows.length < 2) return null;
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-line px-4 py-4 sm:px-5">
        <h2 className="text-lg font-semibold">Team form leaderboard</h2>
        <p className="mt-1 text-xs text-muted">Recent imported results (up to eight per team). Partial form ranking, NOT official league standings.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-muted"><tr><th className="p-3">Team</th><th className="p-3 text-center">P</th><th className="p-3 text-center">W</th><th className="p-3 text-center">D</th><th className="p-3 text-center">L</th><th className="p-3 text-right">Form</th></tr></thead>
          <tbody>{rows.map((t, i) => <tr className="border-b border-line/60 last:border-b-0" key={t.id}>
            <td className="p-3 font-medium"><span className="mr-3 text-muted">{i + 1}</span><TeamCountryFlag teamName={t.name} /> <span className="ml-1">{t.name}</span></td><td className="p-3 text-center tabular-nums">{t.played}</td><td className="p-3 text-center tabular-nums">{t.wins}</td><td className="p-3 text-center tabular-nums">{t.draws}</td><td className="p-3 text-center tabular-nums">{t.losses}</td>
            <td className="p-3 text-right"><div className="flex justify-end gap-1">{t.recent.slice(0, 5).map((mark, n) => <span key={n} className={`grid h-6 w-6 place-items-center rounded text-[11px] font-bold ${mark === "W" ? "bg-green-500/20 text-green-300" : mark === "D" ? "bg-slate-500/30 text-slate-200" : "bg-red-500/20 text-red-300"}`}>{mark}</span>)}</div></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

export function MatchProbability({ match, recentMatches }: { match: Match; recentMatches: Match[] }) {
  if (match.status !== "scheduled" || !match.home_team || !match.away_team) return null;
  const forms = computeTeamForms(recentMatches);
  const prob = estimateMatch(forms.find((t) => t.id === match.home_team?.id), forms.find((t) => t.id === match.away_team?.id), match.sport?.slug);
  if (!prob) return null;
  return (
    <section className="card mt-5 p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Experimental match prediction</h2>
      <p className="mt-1 text-xs text-muted">A simple team-form estimate using imported historical results; not a bookmaker price, guarantee or official probability.</p>
      <div className="mt-5 flex h-3 overflow-hidden rounded-full" aria-label="Estimated outcome distribution">
        <div className="bg-primary" style={{ width: `${prob.home}%` }} />
        <div className="bg-slate-500" style={{ width: `${prob.draw}%` }} />
        <div className="bg-sky-400" style={{ width: `${prob.away}%` }} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs sm:text-sm">
        <div><p className="font-bold text-fg">{prob.home}%</p><p className="flex items-center justify-center gap-1 text-muted" title={match.home_team.name}><TeamCountryFlag country={match.home_team.country} teamName={match.home_team.name} /><span className="truncate">{match.home_team.name}</span></p></div>
        <div><p className="font-bold text-fg">{prob.draw}%</p><p className="text-muted">Draw</p></div>
        <div><p className="font-bold text-fg">{prob.away}%</p><p className="flex items-center justify-center gap-1 text-muted" title={match.away_team.name}><TeamCountryFlag country={match.away_team.country} teamName={match.away_team.name} /><span className="truncate">{match.away_team.name}</span></p></div>
      </div>
      <p className="mt-4 text-xs text-muted">Only shown when both teams have at least three recent imported results. Not used for PUBG Mobile.</p>
    </section>
  );
}

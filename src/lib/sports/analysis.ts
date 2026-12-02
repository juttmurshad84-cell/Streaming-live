import type { Match } from "@/lib/types";

/** Analytical summaries of imported results; these are NOT official league tables or odds. */
export type FormMark = "W" | "D" | "L";
export type TeamForm = {
  id: string;
  name: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  scored: number;
  conceded: number;
  points: number;
  recent: FormMark[];
};

export function computeTeamForms(matches: Match[], maxGames = 8): TeamForm[] {
  const teams = new Map<string, TeamForm>();
  const valid = matches
    .filter((m) => m.provider === "thesportsdb" && !m.isFixture && m.status === "finished"
      && m.home_team && m.away_team && m.home_score != null && m.away_score != null)
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  const get = (id: string, name: string): TeamForm => {
    if (!teams.has(id)) teams.set(id, { id, name, played: 0, wins: 0, draws: 0, losses: 0, scored: 0, conceded: 0, points: 0, recent: [] });
    return teams.get(id)!;
  };
  for (const match of valid) {
    const pairs = [
      { team: match.home_team!, scored: match.home_score!, conceded: match.away_score! },
      { team: match.away_team!, scored: match.away_score!, conceded: match.home_score! },
    ];
    for (const { team, scored, conceded } of pairs) {
      const row = get(team.id, team.name);
      if (row.played >= maxGames) continue;
      const mark: FormMark = scored > conceded ? "W" : scored === conceded ? "D" : "L";
      row.played++;
      row.wins += Number(mark === "W");
      row.draws += Number(mark === "D");
      row.losses += Number(mark === "L");
      row.scored += scored;
      row.conceded += conceded;
      row.points += mark === "W" ? 3 : mark === "D" ? 1 : 0;
      row.recent.push(mark);
    }
  }
  return Array.from(teams.values()).sort((a, b) =>
    (b.points / Math.max(b.played, 1)) - (a.points / Math.max(a.played, 1)) ||
    (b.scored - b.conceded) - (a.scored - a.conceded));
}

/** Experimental estimate from 8-or-fewer imported results per team, only with adequate samples. */
export function estimateMatch(home: TeamForm | undefined, away: TeamForm | undefined, sportSlug: string | undefined) {
  if (!home || !away || home.played < 3 || away.played < 3) return null;
  if (!new Set(["football", "basketball", "hockey", "rugby", "baseball", "volleyball"]).has(sportSlug ?? "")) return null;
  const drawProbability = sportSlug === "football" ? 0.24 : sportSlug === "rugby" ? 0.06 : 0;
  const hStrength = home.points / (home.played * 3);
  const aStrength = away.points / (away.played * 3);
  const margin = Math.max(-0.8, Math.min(0.8, (hStrength - aStrength) * 1.65 + 0.12));
  const homeShare = 1 / (1 + Math.exp(-margin * 1.6));
  const h = Math.round((1 - drawProbability) * homeShare * 100);
  const d = Math.round(drawProbability * 100);
  return { home: h, draw: d, away: 100 - h - d, sample: Math.min(home.played, away.played) };
}

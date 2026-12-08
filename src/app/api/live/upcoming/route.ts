import { NextResponse } from "next/server";
import { scoreboard, todayKey, type LeagueKey } from "@/lib/sports/espn";
import { getUpcomingFeed } from "@/lib/sports/public-feed";
import { sportmonksCricketMatches } from "@/lib/sports/sportmonks-cricket";
import { mixSports } from "@/lib/sports/match-order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type UpcomingLiveNowMatch = {
  id: string;
  sport: string;
  competition: string;
  home: string;
  away: string;
  homeLogo: string | null;
  awayLogo: string | null;
  startsAt: string;
  href: string;
  source: "ESPN" | "TheSportsDB" | "Sportmonks";
};

const espnLeagues: LeagueKey[] = [
  "premier-league", "la-liga", "champions-league", "nba", "nfl", "nhl",
];

function cleanTeams(home: string, away: string): string {
  return [home, away].map(s => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()).sort().join("|");
}

function uniqueUpcoming(rows: UpcomingLiveNowMatch[], now: number, max = 24): UpcomingLiveNowMatch[] {
  const ids = new Set<string>();
  const teamsByDay = new Set<string>();
  const valid = rows.filter(m => {
    const timestamp = Date.parse(m.startsAt);
    // Do not present a started or expired game as UPCOMING.
    return Number.isFinite(timestamp) && timestamp > now && timestamp < now + 30 * 86400_000
      && m.home.trim() !== "" && m.away.trim() !== "";
  }).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const deduped: UpcomingLiveNowMatch[] = [];
  for (const m of valid) {
    const key = `${m.sport}|${m.startsAt.slice(0, 10)}|${cleanTeams(m.home, m.away)}`;
    if (ids.has(m.id) || teamsByDay.has(key)) continue;
    ids.add(m.id);
    teamsByDay.add(key);
    deduped.push(m);
  }
  // Balance sports, while preserving chronological order within each sport.
  return mixSports(deduped, match => match.sport, max);
}

async function loadUpcoming(): Promise<UpcomingLiveNowMatch[]> {
  const now = Date.now();
  // All sources are read-only data; no external video URL is invented or scraped.
  const [publicResult, espnResult, cricketResult] = await Promise.all([
    getUpcomingFeed(32).catch(() => []),
    Promise.all(espnLeagues.flatMap(league => [undefined, todayKey(0), todayKey(1), todayKey(2)]
      .map(date => scoreboard(league, date).catch(() => [])))).then(items => items.flat()).catch(() => []),
    sportmonksCricketMatches().catch(() => null),
  ]);

  const rows: UpcomingLiveNowMatch[] = [];
  for (const match of espnResult) {
    if (match.state !== "scheduled") continue;
    rows.push({
      id: `espn:${match.league}:${match.id}`,
      sport: match.sport || "other", competition: match.leagueName,
      home: match.home.name, away: match.away.name,
      homeLogo: match.home.logo, awayLogo: match.away.logo,
      startsAt: match.date, href: `/scores/espn/${match.league}/${match.id}`, source: "ESPN",
    });
  }
  for (const match of publicResult) {
    if (match.status !== "scheduled") continue;
    const names = match.title.split(/\s+(?:vs?\.?|versus)\s+/i);
    rows.push({
      id: `db:${match.externalId}`, sport: match.sportSlug,
      competition: match.league?.name || match.sportSlug,
      home: match.home?.name || names[0] || "Team TBC",
      away: match.away?.name || names[1] || "Team TBC",
      homeLogo: match.home?.logo || null, awayLogo: match.away?.logo || null,
      startsAt: match.startsAt, href: `/scores/${encodeURIComponent(match.externalId)}`, source: "TheSportsDB",
    });
  }
  if (cricketResult?.available) {
    for (const match of cricketResult.upcoming) {
      rows.push({
        id: `sportmonks:${match.id}`, sport: "cricket", competition: match.leagueName,
        home: match.local.name, away: match.visitor.name,
        homeLogo: null, awayLogo: null,
        startsAt: match.startsAt, href: "/sports/cricket#sportmonks-cricket", source: "Sportmonks",
      });
    }
  }
  return uniqueUpcoming(rows, now);
}

export async function GET() {
  try {
    const matches = await loadUpcoming();
    return NextResponse.json({ matches, updatedAt: new Date().toISOString() }, {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=90, stale-while-revalidate=60" },
    });
  } catch {
    return NextResponse.json({ matches: [], error: "Fixtures temporarily unavailable" }, { status: 503 });
  }
}

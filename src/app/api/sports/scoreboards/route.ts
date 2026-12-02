import { NextRequest, NextResponse } from "next/server";
import { scoreboard, validLeague, type LeagueKey } from "@/lib/sports/espn";

export const dynamic = "force-dynamic";

// One API call for the homepage instead of five simultaneous browser requests.
const ALLOWED = ["nba", "nhl", "premier-league", "la-liga", "nfl"];
export async function GET(request: NextRequest) {
  const leagues = (request.nextUrl.searchParams.get("leagues") || ALLOWED.join(",")).split(",");
  if (leagues.length > 5 || leagues.length === 0 || leagues.some(k => !ALLOWED.includes(k) || !validLeague(k)) || new Set(leagues).size !== leagues.length) {
    return NextResponse.json({ error: "Invalid leagues" }, { status: 400 });
  }
  const date = request.nextUrl.searchParams.get("date") || "";
  if (date && !/^\d{8}$/.test(date)) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  const data = await Promise.all(leagues.map(k => scoreboard(k as LeagueKey, date || undefined)));
  return NextResponse.json({ events: data.flat(), updatedAt: new Date().toISOString() }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}

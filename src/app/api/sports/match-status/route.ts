import { NextRequest, NextResponse } from "next/server";
import { matchSummary, validLeague, asObject, asArray, asText } from "@/lib/sports/espn";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const league = request.nextUrl.searchParams.get("league") || "";
  const eventId = request.nextUrl.searchParams.get("eventId") || "";
  if (!validLeague(league) || !/^\d{1,14}$/.test(eventId)) return NextResponse.json({ error: "Invalid match" }, { status: 400 });
  const json = await matchSummary(league, eventId);
  if (!json) return NextResponse.json({ error: "Match unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const header = asObject(json.header);
  const competition = asObject(asArray(header.competitions)[0]);
  const status = asObject(competition.status);
  const type = asObject(status.type);
  const stateValue = asText(type.state).toLowerCase();
  const name = asText(type.name).toLowerCase();
  const state = name.includes("postpon") || name.includes("cancel") ? "postponed" : stateValue === "in" ? "live" : stateValue === "post" ? "final" : "scheduled";
  const teams = asArray(competition.competitors).map(asObject);
  const home = teams.find(t => t.homeAway === "home") || {};
  const away = teams.find(t => t.homeAway === "away") || {};
  // Null for missing source scores; never invent 0–0.
  const getScore = (t: Record<string, unknown>) => t.score === null || t.score === undefined || t.score === "" ? null : asText(t.score);
  return NextResponse.json({
    match: { state, statusText: asText(type.shortDetail || type.detail || type.description || type.name), period: asText(status.period), clock: asText(status.displayClock), homeScore: getScore(home), awayScore: getScore(away) },
    updatedAt: new Date().toISOString(),
  }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}

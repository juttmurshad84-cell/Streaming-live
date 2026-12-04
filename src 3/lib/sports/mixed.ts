import { scoreboard, todayKey, LEAGUE_KEYS } from "./espn";
import { getPublicMatches } from "./public-feed";

export async function mixedScores() {
  const date = todayKey();
  const [reports,feed] = await Promise.all([
    Promise.all(LEAGUE_KEYS.map(k => scoreboard(k,date))),
    getPublicMatches({mode:"today",limit:100}),
  ]);
  const events = reports.flat().filter(m => m.state === "live" || m.date.slice(0,10).replace(/-/g,"") === date);
  return {events,feed};
}

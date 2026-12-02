import { scoreboard, todayKey, LEAGUE_KEYS } from "./espn";
import { normalizeEvent, type ProviderEvent } from "./thesportsdb";
import { getPublicMatches, providerJson, type FeedMatch } from "./public-feed";

export async function nextLeagueCricket(): Promise<FeedMatch[]> {
  const directory = await providerJson<{countries?:{idLeague:string}[]|null}>("search_all_leagues",{s:"Cricket"},86400);
  const leagues = (directory?.countries || []).filter(l=>/^\d+$/.test(l.idLeague)).slice(0,6);
  const batches = await Promise.all(leagues.map(l=>providerJson<{events?:ProviderEvent[]}>("eventsnextleague",{id:l.idLeague},3600)));
  return batches.flatMap(batch=>(batch?.events || []).flatMap(raw=>{
    const m = normalizeEvent(raw);
    return m && m.status==="scheduled" && Date.parse(m.startsAt)>Date.now()
      ? [{...m,sportSlug:"cricket",providerName:"TheSportsDB"}] : [];
  })).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)).slice(0,1);
}

export async function mixedScores() {
  const date = todayKey();
  const [reports,feed,cricketFixtures] = await Promise.all([
    Promise.all(LEAGUE_KEYS.map(k => scoreboard(k,date))),
    getPublicMatches({mode:"today",limit:100}),
    getPublicMatches({sport:"cricket",mode:"upcoming",limit:1}),
  ]);
  const events = reports.flat().filter(m => m.state === "live" || m.date.slice(0,10).replace(/-/g,"") === date);
  if (feed.some(m=>m.sportSlug==="cricket")) return {events,feed};
  const cricket = cricketFixtures.length ? cricketFixtures : await nextLeagueCricket();
  return {events,feed:[...feed,...cricket]};
}

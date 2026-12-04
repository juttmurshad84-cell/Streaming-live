import "server-only";
import { mixSports } from "./match-order";
import { env } from "@/lib/env";
import { normalizeEvent, type NormalizedMatch, type ProviderEvent } from "@/lib/sports/thesportsdb";

// Read-only, server-side fallback: no Supabase rows or CRON_SECRET required.
// The public v1 `123` key is a trial/feed key with severe result limits.
// Deliberately cached so public traffic does not exhaust the provider's 30/min rate cap.
const KEY = env.sportsApiKey || "123";
const API = `https://www.thesportsdb.com/api/v1/json/${encodeURIComponent(KEY)}`;

export async function providerJson<T extends object>(path: string, params: Record<string, string>, revalidate = 900): Promise<T | null> {
  const query = new URLSearchParams(params);
  try {
    const res = await fetch(`${API}/${path}.php?${query.toString()}`, { next: { revalidate }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch { return null; }
}

export type FeedSport = "football" | "cricket" | "basketball" | "tennis" | "hockey" | "baseball" | "rugby" | "volleyball" | "badminton";
const SPORT_NAMES: Record<FeedSport, string> = {
  football:"Soccer", cricket:"Cricket", basketball:"Basketball", tennis:"Tennis", hockey:"Ice Hockey",
  baseball:"Baseball", rugby:"Rugby", volleyball:"Volleyball", badminton:"Badminton",
};
export type FeedMatch = NormalizedMatch & { sportSlug: string; providerName: string; resultText?: string };
const dateUTC = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0,10);

/** Up to three events per sport+day on public free key; NEVER present as complete coverage. */
export async function getPublicMatches(opts: { sport?: string; mode?: "upcoming" | "results" | "today"; limit?: number } = {}): Promise<FeedMatch[]> {
  if (opts.sport && !(opts.sport in SPORT_NAMES)) return [];
  const list: FeedSport[] = opts.sport ? [opts.sport as FeedSport] : Object.keys(SPORT_NAMES) as FeedSport[];
  const offsets = opts.mode === "results" ? [-3,-2,-1,0] : opts.mode === "today" ? [0] : opts.sport ? [0,1,2,3] : [0,1];
  const jobs = list.flatMap(s => offsets.map(offset => ({ s, day: dateUTC(offset) })));
  // Cache identical calendar queries across homepage, scores and upcoming.
  const payloads = await Promise.all(jobs.map(async ({ s, day }) => {
    const data = await providerJson<{events?: ProviderEvent[]|null}>("eventsday", { d:day, s:SPORT_NAMES[s] });
    return (data?.events ?? []).flatMap(raw => {
      const event = normalizeEvent(raw);
      if (!event) return [];
      const extra = raw as ProviderEvent & {strResult?:string; strDescriptionEN?:string};
      const names = [raw.strHomeTeam,raw.strAwayTeam].filter((n): n is string => Boolean(n));
      const sentences = (extra.strDescriptionEN || "").split(/[.!?\n]/);
      const verdict = sentences.map(line => line.trim()).find(line => names.some(n => line.toLowerCase().startsWith(n.toLowerCase()+" won by ")) && line.length < 160);
      const resultText = extra.strResult || verdict || raw.strStatus || "";
      const explicitResult = /won by|match drawn|match tied|no result/i.test(resultText);
      if (opts.mode === "today" && event.status === "finished" && !explicitResult && !/^(ft|aet|pen|aot|ap|match finished|finished|after overtime|final|ended)$/i.test(raw.strStatus || "")) return [];
      if (explicitResult) event.status = "finished";
      return [{...event, sportSlug:s, providerName:"TheSportsDB", resultText}];
    });
  }));
  const unique = new Map<string, FeedMatch>();
  for (const ev of payloads.flat()) unique.set(ev.externalId, ev);
  const now = Date.now();
  return mixSports(Array.from(unique.values()).filter(e => {
    if (opts.mode === "results") return e.status === "finished";
    if (opts.mode === "today") return e.status === "live" || e.status === "finished";
    // Do not show matches which already ended as future fixtures.
    return e.status === "scheduled" && new Date(e.startsAt).getTime() >= now;
  }).sort((a,b) => opts.mode === "results" ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt)), e => e.sportSlug, opts.limit ?? 18);
}

export async function getPublicEvent(id: string): Promise<ProviderEvent | null> {
  if (!/^\d{1,16}$/.test(id)) return null;
  const j = await providerJson<{ events?: ProviderEvent[]|null }>("lookupevent",{id}, 300);
  return j?.events?.find(e=>e.idEvent===id) ?? null;
}
export interface EventStat { strStat?:string; intHome?:string|null; intAway?:string|null }
export interface LineupEntry { idPlayer?:string; strPlayer?:string; strTeam?:string; strPosition?:string; intSquadNumber?:string; strSubstitute?:string; strThumb?:string }
export interface FeedPlayer { idPlayer?:string; strPlayer?:string; strTeam?:string; strPosition?:string; strNumber?:string; strNationality?:string; strStatus?:string; strThumb?:string; dateBorn?:string }
export interface FeedPlayerStat { strStatistic?:string; strValue?:string; strSeason?:string; strLeague?:string }
export interface FeedStanding { intRank?:string; strTeam?:string; intPlayed?:string; intWin?:string; intDraw?:string; intLoss?:string; intGoalDifference?:string; intPoints?:string; strDescription?:string; dateUpdated?:string; strSeason?:string }

export async function getEventExtras(id: string) {
  if (!/^\d{1,16}$/.test(id)) return { stats:[], lineup:[] };
  const [s,l] = await Promise.all([
    providerJson<{eventstats?:EventStat[]|null}>("lookupeventstats",{id},600),
    providerJson<{lineup?:LineupEntry[]|null}>("lookuplineup",{id},600),
  ]);
  return { stats:s?.eventstats??[], lineup:l?.lineup??[] };
}
export async function getTeamPlayers(id: string): Promise<FeedPlayer[]> {
  if (!/^\d{1,16}$/.test(id)) return [];
  const json = await providerJson<{ player?:FeedPlayer[]|null }>("lookup_all_players",{id},21600);
  return (json?.player??[]).filter(p=>p.strPlayer && p.strStatus !== "Coaching").slice(0,10);
}
export async function getPlayerDetails(id: string) {
  if (!/^\d{1,16}$/.test(id)) return { player:null as FeedPlayer|null, stats:[] as FeedPlayerStat[] };
  const [info,stat] = await Promise.all([
    providerJson<{players?:FeedPlayer[]|null}>("lookupplayer",{id},21600),
    providerJson<{playerstats?:FeedPlayerStat[]|null}>("lookupplayerstats",{id},21600),
  ]);
  return { player:info?.players?.[0]??null, stats:stat?.playerstats??[] };
}
export async function getFootballStandings(): Promise<FeedStanding[]> {
  const j=await providerJson<{table?:FeedStanding[]|null}>("lookuptable",{l:"4328"},3600);
  return j?.table??[];
}


/**
 * Wider genuine fixture fallback for the homepage and /upcoming page.
 * The free TheSportsDB key returns only ONE upcoming event per league and
 * THREE events per day. We merge both feeds and never generate fake games.
 */
const NEXT_LEAGUES = [
  {id:"4328", sportSlug:"football"}, // English Premier League
  {id:"4335", sportSlug:"football"}, // La Liga
  {id:"4331", sportSlug:"football"}, // Bundesliga
  {id:"4332", sportSlug:"football"}, // Serie A
  {id:"4334", sportSlug:"football"}, // Ligue 1
  {id:"4387", sportSlug:"basketball"}, // NBA
] as const;
export async function getUpcomingFeed(limit=9, sport?: string): Promise<FeedMatch[]> {
  const selected = NEXT_LEAGUES.filter(l=>!sport || l.sportSlug === sport);
  const [calendar, ...leagueEvents] = await Promise.all([
    getPublicMatches({sport,mode:"upcoming",limit:24}),
    ...selected.map(async l => {
      const j=await providerJson<{events?:ProviderEvent[]|null}>("eventsnextleague",{id:l.id},900);
      return (j?.events??[]).flatMap(raw=>{
        const ev=normalizeEvent(raw);
        return ev ? [{...ev,sportSlug:l.sportSlug,providerName:"TheSportsDB"} as FeedMatch] : [];
      });
    }),
  ]);
  const now = Date.now();
  const byId = new Map<string,FeedMatch>();
  for(const m of [...calendar,...leagueEvents.flat()]) {
    if(m.status === "scheduled" && Date.parse(m.startsAt) >= now) byId.set(m.externalId,m);
  }
  return mixSports([...byId.values()].sort((a,b)=>a.startsAt.localeCompare(b.startsAt)), e => e.sportSlug, limit);
}

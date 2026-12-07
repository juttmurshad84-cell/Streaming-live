import "server-only";

/** Sportmonks Cricket v2: scores/fixtures only, NEVER video/stream URLs. */
const API = "https://cricket.sportmonks.com/api/v2.0";
const FREE_LEAGUES: Record<number, string> = {
  3: "Twenty20 International",
  5: "Big Bash League",
  10: "CSA T20 Challenge",
};

export type CricketStatus = "live" | "scheduled" | "finished" | "cancelled";
export type CricketTeam = { id: number | null; name: string; score: string | null };
export type CricketFixture = {
  id: number;
  leagueId: number;
  leagueName: string;
  startsAt: string;
  status: CricketStatus;
  statusText: string;
  note: string | null;
  local: CricketTeam;
  visitor: CricketTeam;
};
export type CricketApiData = {
  configured: boolean;
  available: boolean;
  leagues: { id: number; name: string }[];
  live: CricketFixture[];
  upcoming: CricketFixture[];
  recent: CricketFixture[];
  checkedAt: string;
};

type Wrapped<T> = T | { data?: T | null } | null | undefined;
type RawTeam = { id?: number; name?: string; code?: string };
type RawInning = {
  team_id?: number;
  score?: number | string | null;
  wickets?: number | string | null;
  overs?: number | string | null;
  inning?: string;
};
type RawFixture = {
  id?: number;
  league_id?: number;
  localteam_id?: number;
  visitorteam_id?: number;
  starting_at?: string;
  status?: string | null;
  live?: boolean | number | null;
  note?: string | null;
  localteam?: Wrapped<RawTeam>;
  visitorteam?: Wrapped<RawTeam>;
  runs?: Wrapped<RawInning[]>;
};
type ApiResult = { data?: RawFixture[] | null };

function unwrap<T>(value: Wrapped<T>): T | null {
  if (!value) return null;
  if (typeof value === "object" && "data" in value) return value.data ?? null;
  return value as T;
}
function numeric(value: unknown): number | null {
  const n = Number(value);
  return value != null && value !== "" && Number.isFinite(n) ? n : null;
}
function matchStatus(raw: RawFixture): CricketStatus {
  const state = (raw.status || "").toLowerCase().trim();
  // Provider's live boolean can remain true on completed fixtures: status wins.
  if (/finished|completed|final|result|draw|won|lost/.test(state)) return "finished";
  if (/abandon|^aban\.?$|^abd\.?$|cancel|postpon|no.result|no result|walkover/.test(state)) return "cancelled";
  if (/not started|scheduled|fixture|ns|tbd/.test(state)) return "scheduled";
  if (/live|in progress|ongoing|innings|stumps|break|day [1-5]|playing/.test(state)) return "live";
  if (raw.live === true || raw.live === 1) return "live";
  return "scheduled"; // never infer LIVE just because kickoff time passed
}
function inningsLabel(innings: RawInning[], teamId: number | null): string | null {
  if (teamId === null) return null;
  const relevant = innings.filter(row => numeric(row.team_id) === teamId && numeric(row.score) !== null);
  const last = relevant[relevant.length - 1];
  if (!last) return null;
  const runs = numeric(last.score);
  const wickets = numeric(last.wickets);
  const overs = numeric(last.overs);
  if (runs === null) return null;
  return `${runs}${wickets === null ? "" : `/${wickets}`}${overs === null ? "" : ` (${overs} ov)`}`;
}

/** Exported for pure fixture-normalization tests. */
export function normalizeCricketFixture(raw: RawFixture): CricketFixture | null {
  if (typeof raw.id !== "number" || !Number.isSafeInteger(raw.id) || !raw.league_id || !FREE_LEAGUES[raw.league_id]) return null;
  const start = raw.starting_at ? new Date(raw.starting_at) : null;
  if (!start || Number.isNaN(start.getTime())) return null;
  const home = unwrap(raw.localteam);
  const away = unwrap(raw.visitorteam);
  const runs = unwrap(raw.runs) ?? [];
  const localId = numeric(raw.localteam_id ?? home?.id);
  const visitorId = numeric(raw.visitorteam_id ?? away?.id);
  const status = matchStatus(raw);
  return {
    id: raw.id!, leagueId: raw.league_id, leagueName: FREE_LEAGUES[raw.league_id],
    startsAt: start.toISOString(), status, statusText: raw.status?.trim() || (status === "live" ? "In progress" : "Scheduled"),
    note: raw.note?.trim() || null,
    local: { id: localId, name: home?.name || home?.code || "Team TBC", score: inningsLabel(runs, localId) },
    visitor: { id: visitorId, name: away?.name || away?.code || "Team TBC", score: inningsLabel(runs, visitorId) },
  };
}

function isoDay(offset: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

async function getCricketFixtures(path: string, query: Record<string, string>, ttlSeconds: number): Promise<RawFixture[] | null> {
  const token = process.env.SPORTMONKS_CRICKET_API_TOKEN?.trim();
  if (!token) return null;
  const url = new URL(`${API}/${path}`);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value);
  url.searchParams.set("api_token", token);
  try {
    const response = await fetch(url.toString(), {
      next: { revalidate: ttlSeconds },
      signal: AbortSignal.timeout(10000),
    });
    // Never throw a URL or response body into logs: those may contain the token.
    if (!response.ok) return null;
    const payload = (await response.json()) as ApiResult;
    return Array.isArray(payload.data) ? payload.data : null;
  } catch {
    return null;
  }
}

export async function sportmonksCricketMatches(): Promise<CricketApiData> {
  const configured = Boolean(process.env.SPORTMONKS_CRICKET_API_TOKEN?.trim());
  const empty = {
    configured, available: false,
    leagues: Object.entries(FREE_LEAGUES).map(([id, name]) => ({ id: Number(id), name })),
    live: [] as CricketFixture[], upcoming: [] as CricketFixture[], recent: [] as CricketFixture[],
    checkedAt: new Date().toISOString(),
  };
  if (!configured) return empty;

  const [lives, fixtures] = await Promise.all([
    getCricketFixtures("livescores", { include: "localteam,visitorteam,runs" }, 45),
    getCricketFixtures("fixtures", {
      "filter[starts_between]": `${isoDay(-4)},${isoDay(21)}`,
      include: "localteam,visitorteam,runs",
      sort: "starting_at",
    }, 420),
  ]);
  if (lives === null && fixtures === null) return empty;
  const all = new Map<number, CricketFixture>();
  // Prefer the fresher live endpoint when the same fixture exists in both results.
  for (const raw of [...(fixtures ?? []), ...(lives ?? [])]) {
    const game = normalizeCricketFixture(raw);
    if (game) all.set(game.id, game);
  }
  const now = Date.now();
  const items = [...all.values()];
  return {
    ...empty, available: true,
    live: items.filter(m => m.status === "live").sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 12),
    upcoming: items.filter(m => m.status === "scheduled" && Date.parse(m.startsAt) >= now - 60_000).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 12),
    recent: items.filter(m => m.status === "finished" || m.status === "cancelled").sort((a, b) => b.startsAt.localeCompare(a.startsAt)).slice(0, 10),
  };
}

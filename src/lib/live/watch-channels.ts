/**
 * Operator-configured watch-only channels.
 * No scraping, user input, or third-party embedded players.
 * The URL is sent to viewers as an ordinary HLS playback URL: NEVER use an ingest key here.
 */
export type WatchSport = "cricket" | "football" | "pubg-mobile" | "basketball" | "hockey" | "tennis" | "motorsport" | "other";
export type WatchChannel = {
  id: string;
  title: string;
  sport: WatchSport;
  competition?: string;
  home?: string;
  away?: string;
  artwork: string;
  hlsUrl: string;
};

const SPORTS: ReadonlySet<string> = new Set(["cricket", "football", "pubg-mobile", "basketball", "hockey", "tennis", "motorsport", "other"]);
const ART: Record<WatchSport, string> = {
  cricket: "/sports/cricket.webp",
  football: "/sports/football.webp",
  "pubg-mobile": "/sports/pubg-mobile.webp",
  basketball: "/sports/basketball.webp",
  hockey: "/sports/hockey.webp",
  tennis: "/sports/tennis.webp",
  motorsport: "/sports/other.webp",
  other: "/sports/other.webp",
};

function cleanText(value: unknown, max = 100): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function cleanUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.hash || !url.pathname.toLowerCase().endsWith(".m3u8")) return null;
    // The URL is played directly in the viewer's browser, without server-side fetch/proxy.
    return url.href;
  } catch { return null; }
}
function cleanArtwork(value: unknown, sport: WatchSport): string {
  const valueString = cleanText(value, 160);
  // Keep images same-origin; no third-party image tracking or remote artwork requirements.
  return /^\/(?:sports|banners)\/[a-zA-Z0-9/_-]+\.(?:webp|png|jpe?g)$/.test(valueString) ? valueString : ART[sport];
}

/** Config is read on server at request time; this module never runs in a client component. */
export function getWatchChannels(): WatchChannel[] {
  let entries: unknown = [];
  try { entries = JSON.parse(process.env.ARENALIVE_WATCH_CHANNELS_JSON || "[]"); } catch { entries = []; }
  const output: WatchChannel[] = [];
  const ids = new Set<string>();
  for (const value of Array.isArray(entries) ? entries.slice(0, 24) : []) {
    if (!value || typeof value !== "object") continue;
    const item = value as Record<string, unknown>;
    if (item.enabled === false || item.rightsConfirmed !== true) continue;
    const id = cleanText(item.id, 48);
    const title = cleanText(item.title, 110);
    const sportStr = cleanText(item.sport, 32);
    const sport: WatchSport = SPORTS.has(sportStr) ? sportStr as WatchSport : "other";
    const hlsUrl = cleanUrl(item.hlsUrl);
    if (!/^[a-z0-9][a-z0-9-]{1,47}$/.test(id) || ids.has(id) || !title || !hlsUrl) continue;
    ids.add(id);
    output.push({
      id, title, sport, hlsUrl,
      competition: cleanText(item.competition, 80) || undefined,
      home: cleanText(item.home, 70) || undefined,
      away: cleanText(item.away, 70) || undefined,
      artwork: cleanArtwork(item.artwork, sport),
    });
  }

  // Backward compatibility with the previously supplied single-channel configuration.
  const legacyUrl = cleanUrl(process.env.ARENALIVE_BROADCAST_HLS_URL);
  if (legacyUrl && !ids.has("arena-official")) {
    const rawSport = cleanText(process.env.ARENALIVE_BROADCAST_SPORT, 32).toLowerCase();
    const sport: WatchSport = SPORTS.has(rawSport) ? rawSport as WatchSport : "other";
    output.push({
      id: "arena-official", title: cleanText(process.env.ARENALIVE_BROADCAST_TITLE, 110) || "ArenaLive official broadcast",
      sport, artwork: ART[sport], hlsUrl: legacyUrl,
    });
  }
  return output;
}

export function watchSportLabel(sport: WatchSport): string {
  return ({ cricket:"Cricket", football:"Football", "pubg-mobile":"PUBG Mobile", basketball:"Basketball", hockey:"Hockey", tennis:"Tennis", motorsport:"Motorsport", other:"Other sports" } as Record<WatchSport,string>)[sport];
}

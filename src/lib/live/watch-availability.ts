import "server-only";
import { isIP } from "node:net";
import { getWatchChannels, type WatchChannel } from "./watch-channels";

/**
 * These are operator-approved playback URLs, not URLs received from visitors.
 * Probe only HTTPS hosts controlled/configured by the operator, do not follow redirects,
 * and never proxy the playlist or its segments through ArenaLive.
 *
 * A master HLS playlist is not proof that live media is playing: inspect a media
 * rendition instead. An ended/empty playlist means the channel is offline.
 */
const TTL_MS = 20_000;
const TIMEOUT_MS = 3_500;
const MAX_PLAYLIST_BYTES = 128 * 1024;
const cache = new Map<string, { at: number; online: boolean }>();
const pending = new Map<string, Promise<boolean>>();

function safeHost(url: URL): boolean {
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (url.protocol !== "https:" || url.username || url.password || url.hash) return false;
  if (url.port && url.port !== "443") return false;
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || isIP(host)) return false;
  return true;
}

function allowedRendition(url: URL, origin: URL): boolean {
  if (!safeHost(url) || !url.pathname.toLowerCase().endsWith(".m3u8")) return false;
  const allow = (process.env.ARENALIVE_HLS_RENDITION_HOSTS || "")
    .split(",").map(h => h.trim().toLowerCase()).filter(Boolean);
  return url.hostname.toLowerCase() === origin.hostname.toLowerCase() || allow.includes(url.hostname.toLowerCase());
}

async function readPlaylist(url: URL): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url.toString(), {
      cache: "no-store",
      redirect: "manual",
      signal: controller.signal,
      headers: { Accept: "application/vnd.apple.mpegurl, application/x-mpegURL, text/plain" },
    });
    if (!res.ok || !res.body) return null;
    const declared = Number(res.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_PLAYLIST_BYTES) return null;
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let used = 0;
    while (used < MAX_PLAYLIST_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      used += value.byteLength;
      if (used > MAX_PLAYLIST_BYTES) return null;
      chunks.push(value);
    }
    const bytes = new Uint8Array(used);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const text = new TextDecoder().decode(bytes);
    return text.trimStart().startsWith("#EXTM3U") ? text : null;
  } catch { return null; }
  finally { clearTimeout(timeout); controller.abort(); }
}

function isFreshMediaPlaylist(text: string): boolean {
  if (text.includes("#EXT-X-ENDLIST")) return false;
  if (!text.includes("#EXTINF:")) return false;
  const segments = text.split(/\r?\n/).map(x => x.trim()).filter(x => x && !x.startsWith("#"));
  if (!segments.length) return false;
  // If a broadcaster includes program timestamps, use them to reject a stale
  // playlist left online after a stream ends. A modest allowance avoids clock skew.
  const programTimes = [...text.matchAll(/#EXT-X-PROGRAM-DATE-TIME:([^\r\n]+)/g)]
    .map(m => Date.parse(m[1].trim())).filter(Number.isFinite);
  if (programTimes.length) {
    const last = Math.max(...programTimes);
    if (Date.now() - last > 180_000 || last > Date.now() + 180_000) return false;
  }
  return true;
}

async function probe(urlText: string): Promise<boolean> {
  try {
    const origin = new URL(urlText);
    if (!safeHost(origin) || !origin.pathname.toLowerCase().endsWith(".m3u8")) return false;
    const body = await readPlaylist(origin);
    if (!body) return false;
    if (!body.includes("#EXT-X-STREAM-INF:")) return isFreshMediaPlaylist(body);
    const lines = body.split(/\r?\n/).map(l => l.trim());
    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].startsWith("#EXT-X-STREAM-INF:")) continue;
      const candidate = lines.slice(i + 1).find(line => line && !line.startsWith("#"));
      if (!candidate) continue;
      const rendition = new URL(candidate, origin);
      if (!allowedRendition(rendition, origin)) continue;
      const media = await readPlaylist(rendition);
      if (media && isFreshMediaPlaylist(media)) return true;
    }
    return false;
  } catch { return false; }
}

export async function isWatchChannelOnline(channel: Pick<WatchChannel, "hlsUrl">): Promise<boolean> {
  const key = channel.hlsUrl;
  const value = cache.get(key);
  if (value && Date.now() - value.at < TTL_MS) return value.online;
  const running = pending.get(key);
  if (running) return running;
  const current = probe(key).then(online => {
    cache.set(key, { at: Date.now(), online });
    return online;
  }).catch(() => false).finally(() => pending.delete(key));
  pending.set(key, current);
  return current;
}

/** Online-only list; failed/unknown probes stay hidden, not labeled LIVE. */
export async function getOnlineWatchChannels(): Promise<WatchChannel[]> {
  const all = getWatchChannels();
  const checks = await Promise.all(all.map(async channel => ({ channel, online: await isWatchChannelOnline(channel) })));
  return checks.filter(entry => entry.online).map(entry => entry.channel);
}

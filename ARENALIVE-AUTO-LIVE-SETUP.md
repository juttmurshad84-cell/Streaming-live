# ArenaLive · Automated live discovery and offline channel visibility

## What this update actually enables

1. **Live match discovery (automatic):** The homepage Live Now section and `/live` discover matches explicitly marked `LIVE` by the existing ESPN / TheSportsDB match-score feeds. The browser refreshes about every 25 seconds while the tab is visible. These are **scores/fixtures**, not unauthorized TV/video stream URLs. The feeds are best-effort; free providers are not comprehensive and may be delayed.
2. **Offline live-video cards hidden (automatic):** ArenaLive's own authorized HLS channels are checked on the server. A channel appears only while its HLS media playlist is reachable and looks active. The browser rechecks every ~22 seconds. If an upstream feed becomes unavailable, its card disappears on the next refresh. No LIVE label is shown for unverified feeds.
3. **Playback:** Clicking a verified online channel opens the existing ArenaLive native HLS player. No YouTube/Twitch embed is added. The player's success still depends on the CDN's HTTPS/CORS support and the viewer's connection.
4. **Watch-only:** No new public streaming or upload features are enabled.

## Deployment

Unzip and drag the **`src` folder** onto the GitHub repository *root*, verifying paths begin `src/` before committing. Do not upload `app` or `components` at repository root. Render auto-deploy should then build these changes.

Existing environment variable `ARENALIVE_WATCH_CHANNELS_JSON` still holds authorized HLS channels. Example:

```json
[
  {
    "id": "cricket-one",
    "title": "Cricket live channel",
    "sport": "cricket",
    "competition": "Example competition",
    "hlsUrl": "https://your-authorized-cdn.example/live/cricket/index.m3u8",
    "rightsConfirmed": true
  }
]
```

The sample URL is an **example**, not a working stream. An actual authorized running feed must be connected. Backward-compatible single-feed config `ARENALIVE_BROADCAST_HLS_URL` is also supported.

### HLS details

- Status check reads HTTPS `.m3u8` playlist(s), **never downloads or rehosts video segments**.
- For a master playlist, ArenaLive checks a media rendition; renditions must be on the same host as the master by default. If the broadcaster intentionally uses a different CDN hostname, add that exact trusted hostname to the comma-separated `ARENALIVE_HLS_RENDITION_HOSTS` Render environment variable.
- Empty/unavailable, ended (`#EXT-X-ENDLIST`), invalid, or stale (when program date metadata exists) feeds count as offline.
- No live stream is listed unless the configured feed returns an active playlist. Host checks may miss a stream if it is geo-restricted or blocks Render's network.
- Allow about 20–25 seconds for changes to appear while the tab is open; reload to force an immediate check. HLS health is not a guarantee that playback works on a viewer's browser; the CDN must allow HLS segments via correct CORS headers.
- Configure the publishing host separately; uploading this ZIP alone **does not create a live match broadcast or obtain footage**.

## Files changed

- `src/lib/live/watch-availability.ts` **new** — online/ended HLS health checks with short caching
- `src/app/api/live/channels/route.ts` **new** — active-only JSON channel status
- `src/components/WatchOnlyChannels.tsx` — foreground refresh and hide offline cards
- `src/components/AutoDiscoveredLiveMatches.tsx` **new** — in-progress match discovery from existing feeds
- `src/app/page.tsx` — active channels + live match discovery on homepage
- `src/app/live/page.tsx` — watch-only listing, removing old unverified/public stream cards
- `src/app/live/watch/[channelId]/page.tsx` — offline state for direct links
- `src/app/api/sports/mixed/route.ts` — disables HTTP caching of status response

All video feeds require authorization. Discovery of public match schedules does not grant broadcast rights and does not discover rebroadcastable video URLs.

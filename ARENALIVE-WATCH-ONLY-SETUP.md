# ArenaLive — Phase 1: Watch-only live sports

**What this patch changes**

- `/live` lists multiple ArenaLive-connected HLS sports channels and opens each inside a native player.
- `/live/watch/<id>` gives every channel a dedicated responsive watch page.
- Homepage `Live now` shows connected ArenaLive channels before generic public listings or previews.
- Existing account, scores, upcoming fixtures, videos, hero, shared navbar, database, and streaming backend are not rewritten.
- No YouTube iframe, YouTube scraping, paywall/DRM bypass, or watermarked-source restreaming is involved.
- Public/user broadcasting is **not** implemented or enabled by this patch; it can be added as a separate phase.

## Deploy

1. Extract the ZIP.
2. From the GitHub **repository root**, upload the extracted `src` folder. Verify preview paths begin `src/app/`, `src/components/`, and `src/lib/`. Never upload `app` directly at the root.
3. Commit; Render auto-deploys if enabled.

## Connect a real match source (required for actual playback)

In Render → your ArenaLive Web Service → **Environment**, set `ARENALIVE_WATCH_CHANNELS_JSON` to a JSON array like this. **Replace the example URL with an HTTPS HLS playback URL you have permission to distribute.** Do not copy this placeholder as a working feed.

```json
[
  {
    "id": "cricket-main",
    "title": "International Cricket — Live Coverage",
    "sport": "cricket",
    "competition": "Tournament name",
    "home": "Team A",
    "away": "Team B",
    "hlsUrl": "https://YOUR-AUTHORIZED-VIDEO-HOST.example/live/cricket/master.m3u8",
    "artwork": "/sports/cricket.webp",
    "rightsConfirmed": true,
    "enabled": true
  }
]
```

For additional channels (football, PUBG, basketball, etc.) add more objects with **unique IDs**. Recognized `sport` values: `cricket`, `football`, `pubg-mobile`, `basketball`, `hockey`, `tennis`, `motorsport`, `other`.

The older `ARENALIVE_BROADCAST_HLS_URL` works as a **single fallback channel** (`/live/watch/arena-official`), with optional `ARENALIVE_BROADCAST_TITLE` and `ARENALIVE_BROADCAST_SPORT`.

**Do not use your RTMP ingest key or private admin password as a playback URL.** A viewer's browser must receive the HLS playback URL. Authorization to redistribute the footage is required. The video host must allow cross-origin HLS GET requests (`Access-Control-Allow-Origin`) and support HTTPS. Keep the `.m3u8` manifest and all its segments available to viewers.

## Checking it

- Go to `/live`. A configured channel should appear as a sports card.
- Click the card. The native player should display `CONNECTING`, then `LIVE` only when video actually plays.
- Without a source or if the source is offline, no match footage appears; this is expected and avoids fake streams.
- A schedule or live score alone is *not* a video source.

## Phase 2 (not included)

Public broadcasting signup, OBS setup for users, ingest keys, channel approval, recording and user streaming dashboards can be implemented later separately.

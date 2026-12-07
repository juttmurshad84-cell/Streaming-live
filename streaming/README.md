# ArenaLive — authorized, self-hosted live video

**This project does not provide rights to show professional sports footage.**
Use only (1) self-produced footage/commentary/score graphics that you are allowed
 to publish, or (2) streams that an authorized broadcaster has licensed to you.
Do not extract, scrape, proxy, watermark-strip, or rebroadcast protected feeds.

## What is included
- An **optional** page at `/live/broadcast` on ArenaLive with a native, unbranded
  HLS `<video>` player, play/pause/volume/fullscreen/reconnect, and a genuine
  playing-state LIVE label. The page displays an honest offline message when
  no source is configured.
- The existing `/live` page gets an "ArenaLive broadcast" link **only when** an
  HTTPS stream URL has been configured.
- Separate Docker Compose setup for Owncast (free and open-source) + Caddy
  HTTPS reverse proxy. Hosting and outgoing bandwidth are **not necessarily free**.

## Setup (separate Docker-capable host)
1. Point a DNS record such as `stream.your-domain.com` at your streaming host.
2. Copy `streaming/owncast/.env.example` to `.env`, set `STREAM_HOST`, then in
   `streaming/owncast/` run `docker compose up -d`.
3. Open `https://stream.your-domain.com/admin`. Immediately **change BOTH**
   the admin password AND the stream key; Owncast's initial defaults are unsafe.
4. Install OBS Studio on your broadcast computer. In OBS -> Settings -> Stream:
   - Service: Custom
   - Server: `rtmp://stream.your-domain.com:1935/live`
   - Stream key: your NEW private Owncast key (never put this in GitHub).
   - Use H.264 + AAC, 2-second keyframes. Broadcast only your owned/licensed content.
5. In your **Render web service environment** (not GitHub), set:
   - `ARENALIVE_BROADCAST_HLS_URL=https://stream.your-domain.com/hls/stream.m3u8`
   - `ARENALIVE_BROADCAST_TITLE=ArenaLive Sports Show` (optional)
   - `ARENALIVE_BROADCAST_SPORT=Multi-sport` (optional)
6. Redeploy ArenaLive and open `/live/broadcast`. With OBS broadcasting, the
   player shows LIVE only after playback actually begins.

**Important**: Owncast's HLS is a cross-origin source when hosted on a different
subdomain. The supplied Caddyfile sends CORS headers for the `ARENALIVE_ORIGIN` you set
in the streaming host `.env`. If your ArenaLive domain changes, update that
origin and restart Caddy. If browser playback fails, check Network/Console. The source must
use HTTPS to play on the HTTPS ArenaLive website.

One Owncast instance provides one active ingest/channel at a time. Multiple
simultaneous independently-produced matches require multiple channel instances
or a multi-channel streaming provider and adequate hardware/bandwidth.

## Confirmed limits
- Uploading this ZIP alone does **not** start a live match.
- Live footage, audio and rights are not supplied by this package.
- Professional broadcasts like ICC, UEFA, IPL, NBA, and many esports events
  have their own distribution rights. Free viewing is not permission to rehost.
- YouTube/Twitch embedded streams may show provider branding; native playback
  of your own properly licensed HLS feed does not add a third-party watermark.
- Existing match scores, highlights, user channels and homepage design are unchanged.

## Sources
- Owncast official container install: https://owncast.online/docs/getting-started/install/container/
- Owncast OBS broadcasting: https://owncast.online/docs/broadcasting/
- Owncast HLS embed: https://owncast.online/docs/embed/
- MediaMTX open-source alternative: https://mediamtx.org/docs/read/web-browsers

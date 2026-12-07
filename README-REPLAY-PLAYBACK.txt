ArenaLive: Official replay playback safety/UX fix

What's changed
- Publisher-only YouTube videos no longer open a broken embedded YouTube verification modal.
- They link directly to their official source, clearly labeled.
- Authorized self-hosted MP4/HLS videos can play inside ArenaLive without YouTube branding or third-party player ads.
- Category filters, titles, published dates, thumbnails and all existing video selections remain intact.

How to activate native playback for an authorized replay
1) Host a file you own or are permitted to distribute (HTTPS MP4 or HTTPS HLS .m3u8) on a streaming-compatible host.
2) In src/lib/videos/official-catalog.ts, add directUrl: "https://your-authorized-host.example/replays/my-replay.mp4" to that replay's catalog entry.
3) Make sure the video host supports browser CORS for HLS and enough bandwidth; standard MP4 is simplest.
4) Update the title/publisher/source accurately and verify rights, then commit.

No authorized match footage or HLS URLs were supplied here, so none have been invented or copied from YouTube. A URL with permission is necessary before an actual sports replay can play natively.

Installation: extract the ZIP and upload its `src` folder from repository root, keeping paths intact. README is informational only.

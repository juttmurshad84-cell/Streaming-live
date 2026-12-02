# ArenaLive — Premium UI Update (Dark + Light)

## What this adds
- Original ArenaLive homepage hero with new optimized sports montage (/public/banners/arena-hero.webp).
- Responsive Live now section: four clearly-labeled Coming Soon preview cards when no real broadcasts are available. Actual live streams take priority. Previews link to /streaming-soon, not a fake playback page.
- Sports directory, sport category and PUBG Mobile tournament banners use existing /public/sports premium imagery. Existing thumbnails are NOT included in these ZIPs.
- Persistent dark/light toggle in navbar. Default remains original dark look.
- Team logos plus country flags whenever the team/source has a reliable country (or is explicitly a national-team name); no invented nationalities for clubs and esports rosters.
- Existing database, authentication, match APIs, player stats and watch routes unchanged.

## Upload to GitHub
1. Extract the ZIP on your Mac.
2. At your GitHub repository ROOT (not within the existing src folder), upload the extracted src and public folders preserving paths.
3. Verify that the destination paths start src/app, src/components, src/lib and public/banners, NOT src/src or public/public.
4. Commit and let Render automatically deploy.
5. Test /, /sports, /sports/football, /pubg-mobile, /streaming-soon and the light-mode button in the top header.

## Which ZIP?
- UI-ONLY: for an ArenaLive repo where the previous Sports Platform V2 patch is already present.
- V2 + UI: includes V2 pages/data in addition to this UI update, useful if the earlier upload failed or was incomplete.
  The new banner is the only image in both ZIPs; sports thumbnails are intentionally omitted.

## Limitations
- This is a UI update, not a live-stream ingest service. Demo cards intentionally say Coming Soon.
- Flags are shown where a country is genuinely known; team logos are shown where data providers supply them.
- Live scores/standings still depend on availability and permission for upstream sports data.
- Parsed TypeScript syntax, but no complete Next.js production build or live deployment has been verified here.

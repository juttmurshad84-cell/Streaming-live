# ArenaLive — Sportmonks Cricket API integration

This is a **changes-only** patch. It uses the existing `SPORTMONKS_CRICKET_API_TOKEN` environment variable already configured in Render.

## Files

- `src/lib/sports/sportmonks-cricket.ts` — server-only Sportmonks Cricket API v2 connector with feed normalization and cache.
- `src/app/api/sports/cricket/route.ts` — token-free public JSON response.
- `src/components/SportmonksCricketBoard.tsx` — live/upcoming/recent scorecard UI; automatically refreshes approximately every 60 seconds while page is active.
- `src/app/page.tsx` — adds compact cricket data board to homepage.
- `src/app/live/page.tsx` — adds cricket data board to Live page.
- `src/app/scores/page.tsx` — adds cricket data board to Scores page.
- `src/app/sports/[slug]/page.tsx` — adds cricket data board to Cricket sport page only.

## Covered competitions

- T20I / Twenty20 International: league ID `3`
- Big Bash League: league ID `5`
- CSA T20 Challenge: league ID `10`

The API is requested on the server and the token is not returned to the browser. No client-facing secret, no YouTube/Twitch player, and no changes to existing streaming routes.

## Install

1. Extract the ZIP.
2. Upload the **`src` folder as a folder into your GitHub repository root**. Preserve `src/app/...`, `src/lib/...`, and `src/components/...` paths; overwrite the existing four page files and add the three new ones. Do not move `app` to the repository root or create duplicate `app` directories.
3. Commit. Render will deploy if connected to GitHub auto-deploy.
4. Verify Render still has `SPORTMONKS_CRICKET_API_TOKEN` set and the deploy succeeds. No further environment variables required.
5. Visit `/api/sports/cricket` and check `configured:true`, `available:true`. The `live`, `upcoming`, `recent` arrays can legitimately be empty outside the three leagues' activity windows.
6. Visit `/sports/cricket`, `/live`, `/scores`, and the homepage to view cricket cards.

## Technical details

- Upstream: `https://cricket.sportmonks.com/api/v2.0/livescores` (45s server cache) and `/fixtures` filtered to the current date window (420s server cache).
- Supported media: **none**. Sportmonks is a sports-data API, not a video broadcast source.
- If API returns 401/403/429 or the network is unavailable, the user sees a non-sensitive unavailable message. The API token is never exposed in browser JSON.
- Live polling happens every 60s; browser visibility is respected. Upstream server requests are cached so multiple viewers do not individually consume Sportmonks quotas.
- Some data may be missing because of free-plan coverage, provider response fields, or fixture-page pagination. A missing score is shown as `—`, not invented.

## Validation performed

- All seven TypeScript/TSX source files transpiled without syntax errors.
- Strict isolated type-check passed for the server connector; full Next.js typecheck/build wasn't possible because local dependencies aren't populated.
- Mocked successful/error responses tested: three-league allowlist, LIVE, Upcoming, Finished overrides stale `live=true`, abandoned matches, score formatting, dedupe, and token absent from response.
- No live calls to the user's API were made (the token is stored only in Render).

Documentation:
- https://docs.sportmonks.com/v2/cricket-api/our-api/introduction-to-our-api
- https://docs.sportmonks.com/v2/cricket-api/our-api/fixtures/get-all-fixtures
- https://docs.sportmonks.com/v2/cricket-api/relationships/scoreboards

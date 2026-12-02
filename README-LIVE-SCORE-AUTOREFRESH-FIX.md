# ArenaLive — Live Score Auto-Refresh + Seconds Clock Patch

## Install

Unzip this file and upload the included `src/` tree to the **root** of the existing GitHub `Streaming-live` repository on the `main` branch. Replace the same-named files. Do not put `src/` inside `src/` (avoid `src/src`). No SQL changes, new dependencies, or environment variables are needed. Existing thumbnails and profile/banner files are not included.

## Fixes

- Match Centre (`/scores`), sports category scoreboards, league scoreboards and upcoming page: browser automatically fetches fresh source-reported scores approximately every 20 seconds while tab is visible. Refreshes on return to tab, on focus and reconnection. Failed source calls retain last known scores instead of showing fake zeros.
- Homepage and Live page sports score cards: auto-refresh approximately every 25 seconds via one consolidated endpoint for the five existing featured leagues.
- Individual ESPN match details (`/scores/espn/[league]/[eventId]`): score, match state, status and time auto-refresh approximately every 20 seconds.
- Football/soccer: displayed clock uses `~MM:SS` and ticks each second based on the last provider-reported minute. `~` means the seconds are *estimated*, not an official second-accurate clock. This clock pauses for halftime, timeouts, stale feed, and special stoppage-time notation (where it shows the original provider string). Other sports show the provider-reported clock unchanged; games with clock stoppages must not be extrapolated.
- API responses have no browser caching, and ESPN backend cache revalidation for scoreboards and match summary is reduced to 15 seconds. Provider delays and availability remain outside the site's control.

## Files

- `src/components/LiveMatchClock.tsx` (new)
- `src/components/EspnLiveBoard.tsx` (updated)
- `src/components/LiveSportsHome.tsx` (updated)
- `src/components/LiveSportsHomeClient.tsx` (new)
- `src/components/EspnMatchLiveStatus.tsx` (new)
- `src/lib/sports/espn.ts` (updated)
- `src/app/api/sports/scoreboard/route.ts` (updated)
- `src/app/api/sports/scoreboards/route.ts` (new)
- `src/app/api/sports/match-status/route.ts` (new)
- `src/app/scores/espn/[league]/[eventId]/page.tsx` (updated)

## Verification

1. Deploy on Render and open `/scores?league=premier-league` while an **actual** football match is reported live by the feed.
2. A clock such as `~53:01` should tick every second when the provider gives a minute value. Score only updates when ESPN reports a new score.
3. Open `/scores/espn/LEAGUE/MATCH_ID` and check the central score and clock; `Watch Stream` is still Coming Soon.
4. Keep the homepage open during a match and watch the cards re-fetch every ~25 seconds; use browser developer tools Network requests to check `/api/sports/scoreboards`.
5. If no real live match is reported, it cannot be demonstrated using fake live data. The browser will keep honest scheduled/final status.

## Limitations

The ESPN public website feed is undocumented and is not an officially licensed low-latency sports data service. It may delay or omit changes, be rate-limited or fail. The frontend cannot guarantee second-accurate match timing or score immediacy. The `~` indicator is deliberately displayed for estimated soccer seconds.

## Checks

- TypeScript/TSX syntax of all project source files: passed.
- Clock formatter: seven test cases passed.
- Full Render production build and live provider behavior: **not tested here**; confirm after deployment.

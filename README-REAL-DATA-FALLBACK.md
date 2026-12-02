# ArenaLive · Sports Data Recovery Patch (v1)

## Diagnosis (confirmed in code)

- The homepage/upcoming/sports counters query Supabase `matches`; without seed/sync they show zero.
- The previous update shipped a GitHub Actions job but the env vars + secrets had not been set up; updating code alone cannot start scheduled sync.
- TheSportsDB free v1 `123` provides **3 events per date** and a partial 5-team Premier League table, *not* complete league coverage or guaranteed real-time scores.
- The old project did not implement player profiles or match statistical detail.

## What this patch ACTUALLY does

- Adds a **Scores** navigation item and `/scores` Match Centre for source-provided in-progress (delayed), upcoming and recent results.
- Adds **read-only provider-backed fixtures** on the homepage (when local upcoming is empty), Upcoming and Sport detail pages. No SQL/cron needed for this public fallback.
- Match cards open `/scores/<provider-id>` with verified title, kickoff time, scores when available, match event stats, lineup, up to ten rostered players per team (provider free-tier limits).
- Player links `/players/<provider-id>` display partial historical player statistics when the API returns them.
- `/standings` shows **English Premier League TOP FIVE ONLY**, never advertised as the complete table.
- Sports thumbnails and original dark UI are left untouched; changes are append-only cards and zero-count copy.
- Uses provider feed server-side caching for 15 minutes; it is **not a live scoring service** and does not offer reliable minute-by-minute updates.

## How to apply

Apply this ZIP as a path-preserving patch on top of your last deployed ArenaLive repository (do not delete existing files). Commit and deploy to Render. Then visit `/upcoming`, `/sports/football`, `/standings`. If TheSportsDB does not return coverage for your dates, those pages transparently say so instead of displaying fake data.

For real reliable live scores, full qualification standings, season-wide player stats and PUBG Mobile kill/placement tracking, an approved feed/API with coverage & license is STILL NEEDED. GitHub cron + Supabase integration separately still needs setup.

PUBG Mobile: The esports calendar shows an explicitly dated 2 December 2026 snapshot of ten Grand Final qualifiers (six Gauntlet, three Group Green and host ULF Esports), attributed to TalkEsport; it does not auto-update qualification.

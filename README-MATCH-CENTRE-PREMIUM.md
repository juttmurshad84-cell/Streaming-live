# ArenaLive — Premium Sports Cards + Match Centre

This is a **code-only package**. It does not change the database schema, original site layout, or existing authenticated features.

## What changes
- 12 premium 720×540 local WebP sports category images generated for this project, including PUBG Mobile.
- `SportCard` displays local category artwork, preserving its 4:3 size, label, links, and count.
- The sport detail page displays a partial **team form leaderboard** computed from historical finished matches actually imported from TheSportsDB. It is **not** an official league table.
- The match detail page shows an **experimental estimate** only for eligible two-team sports with at least 3 verified results for each team. This is not an official or bookmaker probability.
- `/sports/esports` shows the **confirmed PMGC 2026 tournament stage dates**, with a link to official PUBG Mobile Esports. Standings/kill points and live state are **not** generated or invented.
- A GitHub Actions cron invokes the existing `/api/cron/sync-sports` endpoint every 6 hours for scores and fixtures **as supplied by TheSportsDB** (not guaranteed real-time). GitHub scheduler may run late or skip congested runs.

## Setup
1. Keep a GitHub backup or branch of your current live code. Apply the PATCH ZIP *with paths preserved*, committing the changes to `main`. The FULL ZIP is based on the most recent local project snapshot; use PATCH if your current code has additional edits.
2. Render > Environment: `SPORTS_API_KEY=123` (TheSportsDB public free-test key; can be replaced with your own), plus a randomly generated 32-byte `CRON_SECRET` (example shell command `openssl rand -hex 32`). Keep the existing Supabase vars. Save and deploy.
3. GitHub repo > Settings > Secrets and variables > Actions > New repository secret: add `ARENALIVE_SITE_URL` = your actual `https://...onrender.com` base URL, and `CRON_SECRET` = the SAME string you set in Render.
4. OPTIONAL: In Supabase > SQL Editor run `ADD-PUBG-MOBILE-SPORT.sql` to add PUBG Mobile as its own sports category; this does not create any fake match data.
5. GitHub > Actions > `Update ArenaLive match fixtures and results` > Run workflow. Check the run log for a JSON summary with `matches` > 0; a zero count can mean no events returned for the sampled days, and the provider has limited free coverage.
6. Visit `/sports`, a `/sports/[slug]` page, `/upcoming` and a match page. Counts and fixture details appear only after actual data is synchronized.

## Important limitations
- Free TheSportsDB event-by-day API is periodic, not real-time live scores, and does not provide full verified official standings for every competition. This app does **not** claim otherwise. Native league standings require a licensed feed with standings rights and endpoint coverage.
- `listMatches` currently reads existing Supabase rows. If your Supabase RLS blocks public reads, existing database permissions must be fixed independently. Do not disable RLS globally.
- PUBG Mobile kill/placement point standings and auto-updating predictions are **not** offered by TheSportsDB; the PMGC card links to official source rather than fabricating values. A PUBG-specific approved feed could later populate dedicated tables.
- The weekly six-hour sync cadence can be changed, but TheSportsDB's free `123` key has limited request rate and result count. Avoid overpolling.
- No video stream, copyright content, YouTube video, payment gateway or login keys are modified by this patch.

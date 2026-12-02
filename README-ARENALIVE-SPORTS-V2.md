# ArenaLive — Sports Data v2 / PUBG Mobile Match Centre

**Build prepared 2026-12-02.** This is a path-preserving patch for the last ArenaLive version using Next.js App Router, original dark UI and Supabase. Does not change your user accounts, streaming ingest, database schema or OAuth.

## Implemented in source code

- `/scores` interactive scoreboard for 13 selected ESPN public-website leagues (NBA, WNBA, NCAA basketball, NFL, NHL, MLB, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, MLS). League/date tabs. Displays only explicitly source-reported in-progress scores as LIVE. Scores are refreshed by the browser every 45 seconds while the tab is active; server caches source requests ~45 seconds. The provider may report delayed data and has no uptime guarantee. It is an **undocumented ESPN website feed**, not an official commercial API; review data licensing and permissions before commercial launch.
- `/leagues/<slug>` league standings (where returned), team directory, fixture scoreboard; `/teams/<league>/<id>` team information and roster; `/athletes/<league>/<id>` player overview and available stats; `/scores/espn/<league>/<id>` event page with source-provided team and individual box scores.
- `/standings` league picker, replacing the previous top-five-only EPL page.
- Updated `/`, `/live`, `/upcoming`, and existing `/sports/<slug>` routes with these league/scores links and widgets.
- For cricket, rugby, volleyball, badminton and tennis: country-limited, capped team directories from TheSportsDB free v1 on their sport pages, opening `/teams/source/<id>` and existing `/players/<id>` pages. Many sources do NOT provide all teams, players, official tables or true live scores for those sports. This cap is intentional and disclosed in UI.
- Clicking **Watch stream** on a sport match navigates to a branded ArenaLive **Coming Soon** page (not to a YouTube embed or dummy stream). This also applies to legacy imported matches, TheSportsDB match cards and PUBG Mobile.
- `/pubg-mobile`: PMGC 2026 schedule, 39 real listed teams (5 reported players per team), roster search, 16-team completed Gauntlet table, Group Red after-four-matches **dated partial snapshot**, qualification tracker as of 2 Dec, individual statistics for **21 players in the completed Gauntlet**. Team pages `/pubg-mobile/teams/<slug>` and player pages `/pubg-mobile/players/<team>/<player>`. The roster/score snapshots are **NOT automatically synchronized live**.
- Existing sports category thumbnails preserved (12 local WebP files included in patch as fallback).

## Sources and boundaries

PUBG Mobile rosters / player stats as of 2026-12-02: https://esportstats.in/tournaments/PMGC2026
Gauntlet final standings: https://phoneocean.in/esports/pubg-mobile-global-championship/standings
PMGC phases and Group Red snapshot after four matches: https://www.esportsverse.live/tournaments/pubg-mobile/pubg-mobile-global-championship-2026
Official PUBG Mobile esports: https://esports.pubgmobile.com/

For reliable *all-leagues, all-sports* live scores, full player season statistics, PUBG Mobile elimination/placement rankings that update as each map finishes, and official qualification tables, you **still need a provider with that coverage and a license**. No free client-side patch can guarantee all that. ESPN is an undocumented public website API; it may break or have usage restrictions. No live broadcast licenses or video rights are included. Do not represent the snapshot stats as real time.

## Apply patch

1. Extract `ArenaLive-Sports-Platform-V2-PATCH.zip` locally.
2. Copy every included `src/` file to the **same relative path** in the existing GitHub repo (replace same-named files). Copy included `public/sports` images if needed. **Do not delete the existing repo** or upload an enclosing folder as the project root.
3. Commit to GitHub and let Render build/deploy.
4. Visit `/scores?league=nba`, `/leagues/premier-league`, `/sports/football`, `/pubg-mobile`, `/pubg-mobile/teams/team-soul`, `/pubg-mobile/players/team-soul/goblin`, `/pubg-mobile/watch`.
5. Verify that your deployment has internet egress to `site.api.espn.com`, `site.web.api.espn.com`, and `thesportsdb.com`. Data may be missing if the public websites reject the server IP or alter their response shape.

**No SQL, new ENV variables or cron scheduler required for these new read-only pages.** Original Sports/Watch/Go Live design and functionality are preserved.

## Validation actually performed

- TypeScript / TSX syntax transpilations across all source files: passed.
- All local `@/` imports checked for matching source files: passed.
- PUBG team list contains 39 unique slugs, all with five listed names: passed.
- Gauntlet and Group Red score table entries: 16 each; all teams linked and totals = finishes + placement: passed.
- 21 player stat records mapped to Gauntlet rosters: passed.
- **Full `next build` and live Render runtime validation were not possible in this environment** because installed package contents were not available and the execution sandbox cannot reach those public APIs. Do not treat this as verified production deployment. Check Render logs if compilation or source access fails.

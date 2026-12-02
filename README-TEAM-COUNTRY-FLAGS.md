# ArenaLive — Team Country Flags (UI-only patch)

This patch adds compact, consistently sized 24×20px country-flag badges beside team names across ESPN match boards, selected league standings, team pages, local/imported match cards, search, watch page, TheSportsDB directory, and PUBG Mobile tournament/team/player pages.

## Scope

- Existing team logos, thumbnails, sport category backgrounds, profile images, banner layering, scores, and light/dark theme are NOT changed.
- Source country fields are passed through from ESPN, TheSportsDB, and the existing Supabase `teams.country` column. The local match select statement now includes that column.
- ESPN domestic clubs whose country is omitted by the feed use their home league country, with known cross-border exceptions (e.g. Toronto Raptors, Canadian NHL teams, Monaco). UEFA Champions League clubs use source metadata or explicit, reviewed club mappings; country is never assumed from match venue.
- PMGC 2026: 39/39 existing team profiles have an affiliation country from published team lists; note these are CLUB countries, not necessarily the citizenship of individual players. Published regional qualifiers can differ from the actual club country.
- If a source cannot establish a team's country and no validated mapping exists, the UI shows a muted globe and 'Team country not verified' tooltip instead of a fabricated flag.
- No external flag icon/CDN dependency; country emojis are rendered by the viewer's OS.

## GitHub browser install

1. Extract this ZIP.
2. Open the root of your existing Streaming-live GitHub repository on branch `main`.
3. Upload the extracted `src/` folder into the repository root. Paths must begin with `src/...`; do not nest `src/src/`.
4. Commit. Render should redeploy the new commit.
5. Verify /pubg-mobile, /scores, /standings and any team page.

No SQL, new env variables, package changes or re-uploads of `public/sports` are required.

## Verification and limitations

TS/TSX transpilation syntax checked and 39/39 PUBG country mappings asserted; production Next.js/Render build was not run here, and live external sports feeds were not tested in the deployed environment.

Sources for manually mapped 2026 PMGC club affiliations:
- https://www.esportfilter.com/story/pmgc-2026-qualified-teams-list
- https://liquipedia.net/pubgmobile/XForce_Rejects
- https://www.tokogame.com/en-id/posts/pmgc-2026
Some affiliation classifications may change over time and should be revalidated when the tournament updates.

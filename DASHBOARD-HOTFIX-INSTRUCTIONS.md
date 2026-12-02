# ArenaLive — Dashboard / Streamer Access Hotfix

## Scope
This package addresses server-side dashboard failures after Google login and the viewer-to-streamer upgrade. **No UI redesign**, new sports feeds, or YouTube discovery is included.

Code updates:
- Dashboard: failing notifications, recordings, followers or streams queries no longer crash the entire page; unavailable statistics are labelled rather than shown as zero.
- Become a streamer: checks rights agreement, logs database RPC failure, lands on `/dashboard?streamer=enabled` on success instead of immediately loading the stream editor.
- Go Live / My Streams: DB read failures are shown as helpful notices instead of generic Next.js errors.
- New Stream and edit form: partial sports/match/recording data failure no longer takes down the page. When no platform provider is configured, External URL is selected by default.
- Following / Favorites / Notifications: DB access failures are shown rather than falsely reporting empty lists.
- Database migration grants only necessary dashboard permissions to `authenticated`; original RLS policies remain in place.

## Installation order
1. **Backup the GitHub repo first**: create a temporary branch, or download a ZIP of the current `main` branch.
2. **Supabase**: open SQL Editor, new query, paste entire `supabase/migrations/0005_dashboard_access.sql`, Run. It should return one row with four `true` privilege checks. This is re-runnable. No tables are dropped or data deleted.
3. **GitHub**: upload the contents of this patch at the repository root, preserving `src/...` folder paths. Commit to `main`. Uploading the separate full-project ZIP is an alternative; do not upload both versions.
4. **Render**: wait for the auto-deployment to finish. If needed use Manual Deploy → Deploy latest commit.
5. **Test**: sign in via Google, visit `/dashboard`, accept rights under `/dashboard/become-streamer` if not streamer, then visit `/dashboard/go-live`, `/dashboard/streams`, `/dashboard/streams/new`, `/dashboard/following`, `/dashboard/favorites`, `/dashboard/notifications`.
6. **If any page fails**: Render Logs near the failing request; search `dashboard data load failed`, `become_streamer RPC failed`, `go-live stream query failed`. Hide personal identifiers and secrets before sharing logs.

## Important constraints
- `/api/health` returning `ok` confirms the health query, **not** all dashboard queries or streaming readiness.
- This hotfix does not enable video ingest. Your existing Render setup reports the Cloudflare Stream integration as missing. Without a streaming provider, OBS and browser live broadcast cannot actually start; the page must tell the truth rather than simulating streaming. Setting up a free YouTube-based broadcast flow is a separate phase.
- `NEXT_PUBLIC_SITE_URL` must be your **actual deployed HTTPS Render origin**, not localhost or `0.0.0.0:10000`.
- Do not publish Supabase service key, Google OAuth client secret, or stream keys in GitHub or screenshots.
- Full production typecheck/build and live Supabase E2E could not be run here because npm packages were not available in this execution environment; source syntax was checked with the TypeScript compiler parser. Confirm Render build success before considering deployment complete.

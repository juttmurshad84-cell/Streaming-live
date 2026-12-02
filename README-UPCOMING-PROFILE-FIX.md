# ArenaLive — Upcoming Fixtures + Custom Profile Images Fix

Only changed files; no duplicated category thumbnails, no logos, no SQL in the ZIP.

## Fixes
1. Homepage "Upcoming matches" falls back to **real** TheSportsDB fixtures inside the SAME section when imported Supabase events are empty. The public free key returns only 1 match per league and up to 3 per sport/day; coverage is not exhaustive. Matches are NOT invented.
2. `/upcoming` gets the same enhanced public fixture feed.
3. Settings `/settings`: custom profile photo and channel/banner upload, image previews, HTTPS image-URL option and remove controls. Files 5 MB max, PNG/JPG/WebP. Both images are processed to WebP and stored in the existing Supabase `thumbnails` public bucket.
4. Images now upload with the actual logged-in user's Supabase session + RLS (no service-role secret required). Next.js Server Actions upload body limit raised to 12MB to accommodate both files.
5. Action confirms that the profile row was actually updated and refreshes user-visible UI.
6. Includes the earlier fixtures.ts TypeScript country fix for compatibility.

## Installation (GitHub browser)
- Extract the ZIP and upload `src` and `next.config.ts` at the **repository root**; keep existing paths. Commit changes.
- Do NOT upload ZIP directly and do NOT delete any existing folders.
- No new SQL migration is required if `0002_storage_realtime.sql` was successfully run earlier. If profile upload reports "bucket missing" or "permission denied", check that migration and its bucket/RLS policies in Supabase.
- No new Render environment variable is required if Supabase Auth already works.

## Limitations
- SportsDB free API may return zero events in some regions/dates; no fake results are substituted. Live-score source integration is independent.
- Confirm operation on your Render deployment by editing a profile, saving, and refreshing `/streamer/<username>`.
- Render production build has not been verified here.

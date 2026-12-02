ARENA LIVE - Watch Page 404 Fix (no visual changes)

Problem: Existing edit page successfully loads a stream, but View page (/watch/<UUID>) returns 404 for owners and even published streams. The watch query picks the service/admin key first and silently converts lookup failures into 'not found'.

Change: One code file - src/lib/data/streams.ts
 - Try cookie-authenticated Supabase lookup first (same database context as Edit stream).
 - Fallback to service-role lookup when necessary (e.g., unlisted shared links).
 - Keep canViewStream authorization intact: private and unpublished streams cannot leak to unauthorized viewers.
 - Log lookup errors in Render server logs for debugging.
 - NO design change, NO database modification, NO need to re-run migrations.

How to deploy:
1. Extract this zip locally.
2. Open your GitHub ArenaLive repository. Navigate to src/lib/data/streams.ts.
3. Replace just this file with the version inside this ZIP. Commit to main.
4. Wait for Render auto-deploy to report Live.
5. Signed in as the owner, visit Dashboard > My Streams > Edit > View page.
6. If still 404, check Render Logs for 'watch stream lookup failed' and share only the sanitized error text (never secrets).

Notes:
 - Source code was inspected against the previous ArenaLive Dashboard-GoLive project archive. If your live repository has diverged, compare this file before replacing it.
 - TypeScript syntax/transpilation checked. Complete build and deployed runtime were not tested here.

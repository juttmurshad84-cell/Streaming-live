# ArenaLive — Profile Banner / Avatar Header Fix

## Changed files
- `src/app/streamer/[username]/page.tsx`

## What this fixes
- Prevents the light theme from washing out an uploaded cover banner by fading to a dark, consistent overlay rather than `var(--color-bg)`.
- Places the profile details and overlapping avatar in a higher stacking layer (`relative z-10`) so the image is not hidden behind the banner.
- Adds a framed, visible profile photo and balanced responsive banner heights.
- Preserves custom banner/avatar URLs, profile data, buttons and other page sections.

## Upload
Open GitHub repo root and replace the exact file `src/app/streamer/[username]/page.tsx`. Do not upload the parent `src` inside `src`, or replace unrelated files. Commit and check your Render deployment.

No SQL, extra dependencies, assets or environment changes are required.

## Verification
Open your streamer profile page in both light and dark themes. Check the complete avatar circle appears in front of the banner and the cover photo remains visible.

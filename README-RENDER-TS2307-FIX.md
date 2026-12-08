# ArenaLive — Render TypeScript TS2307 fix

**Fix:** `src/components/UpcomingLiveNowMatches.tsx(5,43): Cannot find module '@/app/api/live/upcoming/route'`.

## What was wrong
The last thumbnails-only ZIP replaced `src/components/UpcomingLiveNowMatches.tsx` but did not include its required `src/app/api/live/upcoming/route.ts` API route. The component also imported a TypeScript type directly from the route file, which is a fragile dependency.

## Install
1. Extract this ZIP.
2. At the **GitHub repository ROOT**, upload its `src` folder. This preserves `src/components/`, `src/app/api/live/upcoming/`, and `src/lib/sports/`.
3. **Replace** files with the same names. Do NOT upload `components` or `app` as folders at repository root. Do NOT upload the ZIP file itself.
4. Commit and check Render's new build log.

## Included files
- `src/components/UpcomingLiveNowMatches.tsx`: keeps all four image-thumbnail mappings, removes the missing module's type import, and declares the API response type locally.
- `src/app/api/live/upcoming/route.ts`: provides the missing endpoint, merging scheduled matches from ESPN, TheSportsDB and available Sportmonks cricket leagues. The type export was made internal (Next.js route convention).
- `src/lib/sports/sportmonks-cricket.ts`: previous server-side Sportmonks integration included as a dependency safeguard. It reads `SPORTMONKS_CRICKET_API_TOKEN` only on the server.

**No image assets are duplicated**. Keep the four `.webp` images from your previous thumbnail ZIP under `public/images/upcoming/`.

## Notes
- The `9 vulnerabilities (8 moderate, 1 critical)` is a separate npm audit report, not the shown TS2307 compile failure. Review with `npm audit`; do not run `npm audit fix --force` blindly.
- This patch provides match metadata and thumbnails, not sports video streams.
- This ZIP passed file, import-path and TypeScript/TSX syntax checks. Full Render production build was not run locally.

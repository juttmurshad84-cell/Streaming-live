# ArenaLive — Designed upcoming thumbnails (GitHub-ready)

## Installation
Upload the **src** and **public** folders in this ZIP to the root of your ArenaLive GitHub repository (do not upload their child folders directly to root). Commit; Render will rebuild automatically if auto-deploy is enabled.

## Changes
- `src/components/UpcomingLiveNowMatches.tsx`: replaces stock artwork with designed, 16:9 ArenaLive thumbnail images for matching UEFA, NBA, international cricket and PMGC fixtures.
- `public/images/upcoming/*.webp`: optimized 1280×720 branded covers.
- Other sports retain original image mapping.
- Existing live video streaming, API calls, schedules, scores, navigation and other sections are untouched.
- No overlay on designed covers, avoiding duplicate UPCOMING tags and darkening of the baked-in typography.

## Accuracy
The UEFA image is used only for UEFA/Champions/Europa/Conference fixture metadata; NBA only for NBA; ICC only for international/T20I/ICC; PMGC only for PMGC. The illustrations are promotional, not verified match footage or photos of the actual participating teams. Matches use their original API-supplied names and competition text below the image.

## Testing
Image file sizes/dimensions and ZIP integrity checked. Source JSX syntax validation performed where build tooling is available. Full Render production build and live website QA not performed.

# ArenaLive — video hero + duplicate-navbar fix

## Why the navbar was overlapping

`src/app/layout.tsx` already renders the shared site `Navbar`. The old
`HomeSportsHero.tsx` also rendered its own header/navigation. After making the
site navbar overlay the homepage, both navigations occupied the same place.

## Exact change

- `src/components/HomeSportsHero.tsx`: replaces the entire 5-slide carousel with
  **one** full-width looping video hero; completely removes its duplicate
  navbar, old slide selector, sports artwork rail and old slider timeline.
- `src/components/HomeSportsHero.css`: isolated styling for the new video hero,
  responsive spacing and positioning of the **existing shared navbar**.
- Keeps the exported prop types used by the existing `src/app/page.tsx`.
- Keeps page sections, authentication and existing profile dropdown unchanged.
- Motion-sensitive visitors receive the static poster rather than video playback.

## How to upload

1. Make sure the video/poster files from the previous banner ZIP are already
   in the repository (the screenshot indicates the video is already loading):
   - `public/banners/arenalive-hero-video.mp4`
   - `public/banners/arenalive-hero-poster.webp`
2. Extract this ZIP and upload the `src` folder at the GitHub repository ROOT.
   Keep the `src/components/` path; **do not** upload a second `src` folder inside `src`.
3. Commit and let Render redeploy. Hard-refresh the homepage after deployment.

If the two media files are missing, upload them from the previous
`ArenaLive-Homepage-Banner-Video-GitHub-Ready.zip` as well.

## QA notes

- This patch is intentionally only two source files, not a replacement of
  the current global CSS or Navbar account/profile logic.
- It has been statically checked for duplicate nav markup, video asset paths,
  and TSX syntax. Full production Render build has not been independently run.

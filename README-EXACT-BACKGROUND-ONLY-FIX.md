# ArenaLive — Exact Hero Background-Only Correction

This is a minimal replacement for the last single-video-hero update, which mistakenly removed the sport cards and enlarged/changed the heading.

## Exact correction

- Restores **the original 5-state hero presentation**: same category/heading/description, CTA buttons, 4 image cards, card labels, arrows, segmented timeline, touch selection, spacing and typography. The source was restored from the previous ArenaLive video banner hero component, not the wrongly redesigned single-video version.
- Only the **rotating background image slider** is removed. The supplied sports video is the **one permanent** muted, looping background across all card selections; it uses the existing poster as fallback.
- Keeps the **single global Navbar**, with its exact original spacer in the hero. No duplicate links or secondary header.
- No global CSS, Navbar, account settings, other sections or new banner images are changed.
- Accessible reduced-motion fallback shows the existing poster instead of video.

## GitHub upload

1. The previous video banner package should already have `public/banners/arenalive-hero-video.mp4` and `public/banners/arenalive-hero-poster.webp` deployed. They were visible in your screenshot, so **do not upload or replace them again**.
2. Extract this ZIP, upload the `src` folder at the GitHub repository **root** and overwrite **only** `src/components/HomeSportsHero.tsx`.
3. Commit changes, let Render redeploy, then hard refresh.

The previous `src/components/HomeSportsHero.css` can remain in GitHub: the corrected component **does not import it**, so it won't affect the hero's style. The original ArenaLive style from `src/app/globals.css` is used.

## QA
Source checks verify original card/story/footer structures, no old rotating background maps, no duplicate nav markup, and direct video/poster URLs. TypeScript syntax is validated separately; full production build may require your repo dependencies and Render environment.

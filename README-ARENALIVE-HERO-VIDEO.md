# ArenaLive homepage hero video update

Only 3 website files changed/added:

- `src/components/HomeSportsHero.tsx` — video behind the **first** ArenaLive hero slide, with static fallback and pause handling.
- `public/banners/arenalive-hero-video.mp4` — optimized from your uploaded video; approximately 5.3 MB, 1600x900 H.264, muted/background-only.
- `public/banners/arenalive-hero-poster.webp` — poster image (also serves as fallback).

## GitHub upload
Extract the ZIP, open your existing repository **root** in GitHub and upload the extracted `src` and `public` folders, preserving their nested folder paths; replace the existing `HomeSportsHero.tsx` when prompted. Do not upload a new outer folder or overwrite your entire existing project.

## Behavior
- Video autoplays silently and loops on the first home hero slide, visible for 25 seconds.
- Other four sports slides retain their existing images and normal ~9.8-second transitions.
- Video pauses on other slides, hidden tabs, paused slider, menu open or zoom transition.
- Browsers set to *reduced motion* get the poster image without video.
- Existing hero text, cards, links, controls and account UI preserved.

Note: supplied video may contain third-party sports footage and trademarks. Confirm you have permission to publish it on ArenaLive.

Checks: media encode verified; source transpilation and ZIP structure validated. Full Render build not verified.

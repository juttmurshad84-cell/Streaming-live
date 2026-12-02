# ArenaLive — YouTube Embed Compatibility Test

This is a minimal compatibility patch intended to try to resolve embedded YouTube sign-in / anti-bot prompts.
It does NOT bypass YouTube access controls or guarantee playback. YouTube may still block a particular viewer or video.

## What is changed
- `src/components/Player.tsx` only.
- For YouTube sources, uses `www.youtube.com/embed/VIDEO_ID` instead of the `youtube-nocookie.com` privacy-enhanced host stored by old records.
- Removes restrictive iframe sandbox only for recognized YouTube sources, enabling standard YouTube authentication navigation.
- Keeps sandbox for other third-party embedded content.
- No design, styling, database, source URLs, or schema changes.

## Deploy
1. Back up current GitHub project (already done).
2. Unzip this file and replace `src/components/Player.tsx` in the GitHub repo.
3. Commit, wait for Render successful deploy, and retry the same stream.
4. If YouTube still says `Sign in to confirm that you're not a bot`, this is a YouTube-side verification restriction; try an owned/embeddable video, and use a `Watch on YouTube` fallback for affected viewers.

## Security note
Only the trusted YouTube case has the iframe sandbox removed. All generic third-party embeds stay sandboxed.

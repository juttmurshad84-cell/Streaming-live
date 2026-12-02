# ArenaLive — Clean country flags (visual-only patch)

Replace the three files at exactly these paths:
- `src/components/TeamCountryFlag.tsx`
- `src/components/LiveSportsHomeClient.tsx`
- `src/components/EspnLiveBoard.tsx`

Changes: no large grey boxes, compact 18×14 flag with subtle styling, England flag (St George cross) for English Premier League clubs instead of repeated Union Jacks, same relative alignment in light/dark mode, flags beside team names instead of crowded between logo and name, hide unknown country rather than display an incorrect flag. Welsh and Scottish clubs are not automatically labelled as English.

No SQL, no new dependencies, no score API changes, no sports thumbnails. Existing logos and rest of design stay the same. ZIP is for GitHub repo root. Deployed Render build/runtime still needs verification.

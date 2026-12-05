# Handoff note: 2026-12-05, T54 Badges and personal bests (kept small)

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort · **Branch / pull request:** claude/t54-badges-bests, #190 (a robot run)

## In simple words (for the owner)
You chose small badges and "personal bests" in T72, and now they exist. At the bottom of the Heatmap tab there is a quiet "Badges and bests" card. It shows your longest streak and your best day of XP (they only go up, even if a streak breaks), a badge for every unit you finish, and a gold-star badge for the final exam. It's like the record board in a gym: it just sits there and shows what you've done.

## What was done
- `app/src/gamify.ts`: `Game` has two optional numbers, `bestStreak` and `bestDayXp`. `recordDay` raises them; `bestStreak(g)` and `bestDayXp(g)` read them and also count the current streak, the lost streak and today's XP, so an old save starts with the right numbers (no migration).
- `app/electron/store.cjs`: `normalize` keeps the two numbers when they are good and leaves them out when missing (without this the save file would have thrown them away on every load). Older saves and the older tests are unchanged.
- `app/src/badges.ts`: one badge per unit (every lesson finished), plus the final-exam badge (the last lesson of the last unit, when it is a test). Worked out from `progress` each time, so no save field.
- `app/src/Records.tsx`: the card (static; no animation or sound). Each badge says "Earned" or "Not yet" in words and in its icon (check, lock; the exam has a solid star), so colour is never the only clue. The exam badge spans the full width so "Final exam" doesn't wrap on a 360 px window.
- `app/src/HeatMapScreen.tsx` (new optional `records` prop, card at the bottom) and `app/src/main.tsx` (passes it).
- Tests: `app/src/t54.test.ts` (14: bests, freeze and repair, best XP day is a whole day, old save, finish functions, a real save and reload, badges, a missed test earns nothing, sample paths); `app/tests/records.spec.ts` (4 click tests in the real app: fresh start, old save with a finished unit, all 11 badges, 360 px in Night and Day). Also run and passing: the whole `vitest` suite (377), `tsc`, and the click tests `heatmap`, `sizes`, `lookcontrast`, `save`. Not run: the rest of the click suite (no other screen changed); GitHub's run on the pull request is the full check. I looked at the 360 px pictures in Night and Day.
- Docs: TASKS (T54 moved to Done), PROGRESS-LOG, DECISIONS (1 row), PRD 4d (built note), GLOSSARY (Badge, Personal best), `panel/live.json` and `panel/index.html`.

## What's next
- Nothing obvious is left for the robot. Remaining Claude rows are small leftovers: T26 (more photos; Wikimedia often answers 429), T33 and T35 (optional extras that wait on T47's open rows or T26). The redesign (T59) stays paused until the owner types `Resume the redesign`.
- Owner rows still open: T47's AT&T page links, T60, T68 to T71, T74, T81.

## Decisions made (also added to docs/DECISIONS.md)
- Badges are derived from progress, bests are two optional save numbers, the card is static and sits on the Heatmap tab.
- A unit 10 "Test out" counts for the final exam badge (it is a pass-mark quiz of that unit).

## Questions for the owner
- Should the final-exam badge need the unit 10 checkpoint itself, not the Test out? Today either one earns it. No answer is needed for anything to move on.
- Is the Heatmap tab the right home for the card? It was the least crowded place; a trophy icon in the top bar or a row in Settings are the other options. Tell any chat if you want it moved.

## New words (also added to GLOSSARY.md)
- Badge, Personal best.

## Notes for the next Claude
- Nothing asked for approval and nothing was blocked. Panel not republished (robot run); `panel/live.json` and `panel/index.html` are updated.
- The badge art is plain on purpose (our check, lock and star icons). A drawn badge would be a new icon in `app/src/theme/icons.ts` (the icon tests list them).
- The heatmap gallery pictures (`tools/gallery.mjs`) were not regenerated, so `docs/redesign/gallery/latest/` doesn't show the new card yet.
- Cloud click tests: `cd app && npm ci && npm run build && xvfb-run -a npx playwright test <files> --trace off`. The first run downloads Electron, so the first test can fail on a race: run it again.

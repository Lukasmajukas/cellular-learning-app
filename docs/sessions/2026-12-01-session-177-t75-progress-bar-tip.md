# Handoff note: 2026-12-01, T75 fix the progress bar's tip

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort (a robot run) · **Branch / pull request:** claude/robot-t75-progress-bar, pull request #182

## In simple words (for the owner)
You told us one progress bar had a dark round "bite" at its right end. The bite came from the dark strip that slides off the bar: its end was round, so it pushed a dent into the colour, like a thumb pressed into the end of a stick of clay. Now the colour ends in a round tip that bulges outward, like the end of a pill. All three bars (the lesson, the daily goal, and the example on the blocks page) share one part, so all three are fixed, in Night and Day.

## What was done
- Claimed T75 (nothing else was busy; no other open pull requests). The first job in order that was Claude's to do: T59 is paused, and T68, T69, T39, T60, T70, T71, T74, T81 all wait for the owner.
- Found the cause in `app/src/ui/ProgressBar.tsx`: the cover (the dark strip that slides off the colour) had `borderRadius` on its left corners, so its round end bit into the fill at every value.
- Fix: the cover has square corners; a small `data-tip` piece rides inside it, just left of its edge, and paints the track colour everywhere except inside a circle (a gradient with a half-pixel soft edge), so the fill ends in a half circle. It is 1 px wider than half the bar's height so no hairline can show between it and the cover. It moves with the cover's one `transform`, so the spring, the lit stub (I89) and the spark (I44) are unchanged and nothing changes width or clip.
- New click test `app/tests/progresstip.spec.ts`: opens the blocks page in the real app (Night and Day), takes a real picture of the example bar at 42%, 67%, 92%, 100%, 8% and 33%, and reads the pixels: the fill must reach further right at the middle rows than at the rows near the top and bottom, and the tip must sit at the value. It fails on the old code (the dent read `123 122 121 120 120 120 120 121 122 124`) and passes on the new.
- Pictures at exactly 30%, 90%, 97% and 100%, plus the lesson bar's lit stub at 0%, in Night and Day: `docs/sessions/2026-12-01-session-177-t75-progress-bar-tip.webp` (Night left, Day right). They show a round outward tip everywhere. They came from a throwaway page (deleted again) that draws the real bar part with the app's own colours.
- Checked in the cloud (with `xvfb-run -a`): type check clean; 326 unit tests pass; 23 click tests pass (blocks, top bar, lesson motion, contrast on the real screens, Day look, and the new one).
- Ideas board: I99 ticked. `docs/redesign/DESIGN.md` has a line about the tip. The redesign stays paused (this was a bug fix).
- Panel: `panel/live.json` updated and `panel/index.html` rebuilt; panel not republished (robot run). Nothing asked for approval; nothing was blocked.

## What's next
- Owner: nothing new for this task. To see it: install the next Latest build (or let the app update itself once T81 step 1 is done) and look at the lesson bar and the daily goal bar.
- Next robot job: T79 (check the review timing and make the plan say what the app does).

## Decisions made (also added to docs/DECISIONS.md)
- The round tip is a straight-edged cover plus a small tip piece (a gradient cutout), not a clip or mask that changes size, so the bar still moves with one `transform`.

## Questions for the owner
- None.

## New words (also added to GLOSSARY.md)
- None.

## Notes for the next Claude
- The test measures rows 1 to h-2 of the bar's picture, not the very top and bottom rows: the bar sits at a fraction of a pixel, so the outermost rows are half card colour.
- In the cloud, Playwright's own Chromium isn't installed for the project's version. The click tests use Electron (`node app/node_modules/electron/install.js` after `npm ci --ignore-scripts`). For a plain browser picture, use `executablePath: '/opt/pw-browsers/chromium'` with `--no-sandbox`.

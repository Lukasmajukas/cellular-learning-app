# Handoff note: 2026-12-01, T77 a pass mark for tests

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort (a robot run) · **Branch / pull request:** claude/robot-t77-pass-mark, pull request #183

## In simple words (for the owner)
You chose a pass mark for the tests (T72). Now ordinary lessons are still kind: they always open the next one. But a unit's checkpoint and the final exam need about 7 of 10 right the first time. If you miss it, the screen says "Not quite there yet", tells you what you needed and what you got, says nothing is lost, and makes "Try again" the big button. Your XP, streak and review dates still count. Pass it later and the next part opens.

## What was done
- Claimed T77 (nothing else was busy; no other open pull requests). It was the first task in order that was Claude's to do: T39, T60, T68, T69, T70, T71, T74 and T81 wait for the owner, and T59 is paused.
- `app/src/lesson.ts`: `passMark(total)` is `ceil(total * 7 / 10)` in whole numbers (`10 * 0.7` is `7.000000000000001` in computer decimals, which would round up to 8). `outcome(test, right, total)` gives `{ passed, need, stars }`: ordinary lessons always pass; a missed test earns 0 stars.
- `app/src/path.ts`: a `Lesson` can have `test: true`. `app/src/units.ts` sets it for every lesson whose id ends in `-check` (each unit's last lesson; unit 10's is the final exam). A tiny `SAMPLE_TEST_PATH` (ordinary lesson, test lesson, ordinary lesson) exists for tests only: `CELL_SAMPLE_PATH=test` (`app/electron/preload.cjs`, `app/src/main.tsx`).
- `app/src/finish.ts`: a result with `passed: false` still saves review dates, XP and the streak, but doesn't record the lesson as finished, so the next lesson stays closed. A result with no `passed` (older callers, the daily review) counts as passed, so saves and the review need no change.
- `app/src/LessonPlayer.tsx` / `LessonComplete.tsx`: for a test the result screen has a plain note ("This is a test. You need N of M right the first time to open what comes next. You got K. Nothing is lost, so try again whenever you like."; "Test passed!" and "You needed N of M, and you got K." when passed). A missed test says "Not quite there yet", has no stars and no burst, Beacon thinks (`thinking` face, line "So close. Try it again!" etc., `retry` in `app/src/questionScreen.ts`), plays the "not quite" sound, the top row has no green tick (blue instead), and "Try again" is the main button (Enter) with "Back to the path" quiet. `main.tsx`: the path's "coming on air" moment only plays for a passed lesson.
- Tests: `app/src/lesson.test.ts` (pass-mark maths) and the new `app/src/t77.test.ts` (which real lessons are tests; every real test's mark is reachable and at least 70%; a missed test keeps the next lesson closed but keeps XP/reviews/streak; passing later works and a later miss never takes a pass away; Beacon's retry line). New click test `app/tests/passmark.spec.ts` (2 tests, on the tiny test path): an ordinary lesson with 0 right still opens the next one; a missed test shows the plain words, no stars/burst, "Try again" main, next lesson closed; Enter restarts it; passing it shows "Test passed!", 3 stars, the burst, and opens the next lesson; a 360 x 560 and 360 x 640 window have nothing sideways.
- Checked in the cloud (with `xvfb-run -a`, after `npm run build`): type check clean; 340 unit tests pass (326 before); content checker OK (253 facts, 635 questions); click tests pass: passmark (2), complete (4), beaconreacts (4), keyboard (4), lesson, real, lessonmotion (7), pathmap (8), sizes (5), lookcontrast (3), units89 (3). Pictures of the missed and passed screens were looked at by eye (`test-results/t77-missed.png`, `t77-passed.png`, not saved in git).
- PRD 4d, `docs/DECISIONS.md`, `GLOSSARY.md` and `TASKS.md` (T77 moved to Done, T78's note updated) are updated. New idea I102 on `docs/redesign/IDEAS.md`.
- Panel: `panel/live.json` updated and `panel/index.html` rebuilt; panel not republished (robot run). Nothing asked for approval; nothing was blocked.

## What's next
- Owner: nothing needed for this task. To see it: after the next Latest build (or the app's self-update once T81 step 1 is done), play a checkpoint and miss it on purpose.
- Next robot job: T78 (a "Test out" quiz per unit; it reuses `passMark` and `outcome`) or T79 (check the review timing).

## Decisions made (also added to docs/DECISIONS.md)
- A test is any lesson whose id ends in `-check`; a missed test is simply not saved as finished (no new save-file field), so nothing about older saves or the daily review changes.

## Questions for the owner
- None.

## New words (also added to GLOSSARY.md)
- "Test (lesson)", and the existing "Pass mark" was reworded now that it is built.

## Notes for the next Claude
- On a 360 px wide window a missed test's screen is about 737 px tall, so it scrolls a little (the ordinary lesson-complete screen fits 360 x 640). Nothing goes sideways and both buttons stay whole. Idea I102 covers a marker on a test's circle and a line before you start.
- The path map and the question screen don't say a lesson is a test before you start it. That's I102, not done here.
- In the cloud the click tests need `npm run build` first (the app loads `app/dist`), then `xvfb-run -a npx playwright test <files> --trace off`; Electron needs `node app/node_modules/electron/install.js` after `npm ci --ignore-scripts`.
- T78 (Test out): a skipped unit would need its own `passed` rule; `outcome()` and `Lesson.test` are the places to start.

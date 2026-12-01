# Handoff note: 2026-12-01, T78 a "Test out" for each unit

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort (a robot run) · **Branch / pull request:** claude/robot-t78-test-out, pull request #184

## In simple words (for the owner)
You chose a "Test out" for each unit (T72). It's like a placement test at the start of a class: if you already know the stuff, you take a short quiz and move up. Every unit that isn't done now has a small **Test out** button under its name. It starts a 10-question quiz from that unit, with no hints. Get about 7 of 10 right the first time and the whole unit counts as done, so the next one opens. Miss it and nothing is lost: you keep your XP and streak, and you can try again.

## What was done
- Claimed T78 (nothing else was busy; no other open pull requests; it was the first task in order that was Claude's to do: T39, T60, T68, T69, T70, T71, T74 and T81 wait for the owner, T59 is paused). Put away 2 old owner chats ("Continue bot", "T72 multi-choice planning form"): idle for more than 2 hours and nothing unsaved.
- Settled the open questions the task row left to Claude (all in `docs/DECISIONS.md`): **10 questions**; **the same pass mark as T77** (`passMark`, about 7 of 10, first time); **skipped lessons get 1 star** (finished lessons keep their own stars); **only the questions asked get review timers**, XP and the streak count either way; the button shows on **every unit that isn't done**, also units not reached yet.
- `app/src/testout.ts` (new, pure code): `buildTestOut(unit, seed)` makes the quiz (scored questions only, a question id counts once, one question from each lesson in turn starting at a seeded lesson, shuffled; a small seeded random-number maker so tests can repeat a quiz); `canTestOut`, `skipUnit`, `testOutId` / `testOutUnitId` (the quiz's id is `testout:<unitId>`), `TESTOUT_SIZE`, `SKIP_STARS`. It returns a `Lesson` with `test: true`, so `LessonPlayer`, `outcome()` and the result screen from T77 are reused as they are.
- `app/src/finish.ts`: `finishTestOut(state, unit, result, now)`: review dates, XP and streak like any lesson; a pass runs `skipUnit` on the progress; a miss (`passed: false`) leaves the progress alone.
- `app/src/main.tsx`: `playing` can be `testout:<unitId>`; the quiz is built from a seed taken when the button is pressed (a ref, so every redraw shows the same questions). On finish it calls `finishTestOut`; the top bar's "wait for the path's moment" (`handOver`) is off for a Test out, because the path's "coming on air" moment only fits one new lesson (`onAirMoment` already gives none when several lessons are new).
- `app/src/PathMap.tsx`, `app/src/ui/UnitBanner.tsx`: a quiet "Test out" button (our own `target` icon) under the unit's name when `onTestOut` is given and `canTestOut`; test ids `testout-<unitId>`.
- `app/src/LessonComplete.tsx`, `LessonPlayer.tsx`: `TestResult.skip` changes the plain words for a Test out ("...right the first time to count this whole unit as done..."; "The whole unit counts as done. Replay any lesson to earn more stars.").
- Tests: `app/src/testout.test.ts` (15: the id helpers; learn cards left out and repeats counted once; fewer than ten questions; same seed gives the same quiz; every real unit gives 10 unique scored questions from every lesson with a pass mark of 7; who can test out; a pass finishes the unit, keeps earlier stars, opens the next unit, saves reviews/XP/streak; a miss changes nothing on the path; a later unit tested out of order; a real unit). New click test `app/tests/testout.spec.ts` (2): on the tiny test path a miss ("Not quite there yet", no stars, path unchanged, can try again) and then a pass ("Test passed!", 3 stars, burst, all three lessons done with 1 star, the unit banner done, the button gone); on the real path 10 buttons, they fit a 360 x 640 window, one opens a 10-question quiz without learn cards, and leaving it changes nothing.
- Checked in the cloud (`npm ci --ignore-scripts`, `node node_modules/electron/install.js`, `npm run build`, then `xvfb-run -a npx playwright test <files> --trace off`): type check clean; 355 unit tests pass (340 before); content checker OK (253 facts, 635 questions); click tests passed: testout (2), passmark (2), pathmap (8), pathmotion (7), real, sizes (5), lookcontrast (3); complete (4), beaconreacts (4), topbar (4), daylook, heatmap, units89 (3), lesson, dailyreview, reviewscreen, notices, firststart, frame, save, blocks, and keyboard (4) after one fix. **The old keyboard test caught a real bug**: the unit banner clips anything that sticks out (`overflow: hidden`), so the new button's keyboard focus ring was cut off at the bottom ("ring cut off by DIV banner-u2"). Fixed with a few pixels of room under the button (`UnitBanner.tsx`); keyboard, testout, pathmap, sizes and daylook were re-run and pass. Pictures of the path with the button and of the passed screen were looked at by eye (`test-results/t78-path.png`, `t78-passed.png`, not saved in git).
- PRD 4d, `docs/DECISIONS.md`, `GLOSSARY.md`, `TASKS.md` (T78 moved to Done), `docs/PROGRESS-LOG.md` and `docs/redesign/IDEAS.md` (new idea I103) are updated. Panel: `panel/live.json` updated and `panel/index.html` rebuilt; panel not republished (robot run). Nothing asked for approval; nothing was blocked.

## What's next
- Owner: nothing needed. To see it: after the next Latest build (or the app's self-update once T81 step 1 is done), look at the path: each unit not done has a Test out button; try one.
- Next robot job: T79 (check the review timing against the real `ts-fsrs` library).

## Decisions made (also added to docs/DECISIONS.md)
- See the T78 row of `docs/DECISIONS.md`: 10 questions, pass mark as T77, 1 star for skipped lessons, review timers only for questions asked, the button on every unit not done.

## Questions for the owner
- None. (The numbers above were left to Claude; the owner can change any of them, in `TESTOUT_SIZE` and `SKIP_STARS` in `app/src/testout.ts`.)

## New words (also added to GLOSSARY.md)
- "Test out".

## Notes for the next Claude
- Testing out of a later unit while an earlier one isn't done leaves two lessons "current" at once (the first lesson after each finished stretch). `lessonStatus` allows it and `focusLessonId` opens the path at the first one. Not a bug, but a look worth a gallery picture (I103).
- A skipped lesson has 1 star, the same as a lesson played with many misses; the path can't tell them apart. If that matters, add a field to the save file (older saves would need to load without it) or show it in idea I103.
- `restart()` in `LessonPlayer` replays the same 10 questions ("Try again"); a new quiz comes from pressing the unit's button again.
- The Test out reuses `Lesson.test`, so its result screen says "This is a test."; the Heatmap and the daily review only look at real lessons (`PATH`), so they ignore the quiz.

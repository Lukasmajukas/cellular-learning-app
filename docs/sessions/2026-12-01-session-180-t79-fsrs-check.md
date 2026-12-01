# Handoff note: 2026-12-01, T79 Check the review timing against the real library

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort · **Branch / pull request:** claude/t79-fsrs-check, #185 (a robot run)

## In simple words (for the owner)
The app decides when a question comes back with a formula we copied by hand. A copy can have typos, so I made a test that gives the same answers to our copy and to the real library, and compares the numbers. They did not match. The copy mixed two versions of the recipe, so it thought every new question was "very easy" and pushed it too far away: a question you got right twice was due in 23 days when the real library says 4. I fixed the copy. Now they match on 540 made-up cases and on whole runs of answers.

## What was done
- Added the real library `ts-fsrs` **3.5.7** as a test-only add (`devDependency`, exact version; it is not in the built app, checked). Version 3.5.7 is the FSRS-4.5 release, which is the version our copy follows. Newer releases (4.x = FSRS-5, 5.x/6.x = FSRS-6) use other formulas, so they can't be compared with this copy.
- New test `app/src/fsrs.vs-library.test.ts` (6 tests): same weights; same forgetting curve; first answers (right or wrong); 540 later answers over a grid of difficulty, stability and waiting time (whole and part days); five whole runs of answers, on time and late; the 100-year limit. It fails on the old formula (5 of 6 fail) and passes now.
- Fixed `app/src/fsrs.ts` (found by the test):
  1. **Starting difficulty** used FSRS-5's formula with FSRS-4.5's weights, so every new question started at difficulty 1 ("easiest"), and gaps grew far too fast (2nd review of two right answers: 23 days instead of 4; 3rd: 109 instead of 47). Now `w4 − (grade − 3) × w5`, like the library.
  2. **After a wrong answer** the copy never let stability go above its old value (an FSRS-5 rule). The library version doesn't have it. Removed.
  3. **Weights:** the copy had an older, unofficial set. Now the library's own FSRS-4.5 defaults (exported as `FSRS_WEIGHTS` and tested equal).
  4. **Whole days:** the library counts whole days since the last answer; the copy counted parts of days. Now `review()` counts whole days. The heatmap's `retrievability()` still counts parts of a day (smooth glow).
  5. **Good is at least 1 day after Hard** in the library (it always works out a "Hard" gap too). The copy skipped that, so a right answer on a low-stability question could get 1 day where the library gives 2. Now copied.
  6. **100-year limit** (36,500 days), like the library.
- Full check: 361 unit tests pass (was 355; +6), `tsc` clean, the app builds and the bundle has no `ts-fsrs`.

## What's next
- Next task: none for the robot right now (the redesign is paused; T47, T07 and others need the owner). The owner can pick T68, T69, T74, T81 or others.

## Decisions made (also added to docs/DECISIONS.md)
- Follow the library 3.5.7 (FSRS-4.5) exactly, including its default weights, with the two on-purpose differences (no 10-minute learning step; two grades). Existing saved review numbers stay as they are: they will simply follow the corrected formula from the next answer on.

## Questions for the owner
- None needed. FYI: questions you already answered in the last weeks were scheduled with the old, too-generous gaps; nothing to do, the next answer to each fixes its own timing, and wrong answers pull gaps in.

## New words (also added to GLOSSARY.md)
- Test-only add, Weights, Difficulty (FSRS)

## Notes for the next Claude
- Not copied on purpose: the library's 10-minute learning step (a first answer schedules 1+ days) and `lapses` counting (the library counts a lapse only when a question already in review is missed; the copy also counts a first-time miss; nothing reads `lapses` except the save file's checks).
- If a future task moves to FSRS-5/6 (`ts-fsrs` 4.x+ / 5.x+), change the copy and the test's library version together: they use 19 or 21 weights and different starting-difficulty and short-term formulas.
- The library rounds difficulty/stability to 8 decimals every step; the test compares by size (1 in a million), not exact.
- Panel not republished (robot run).

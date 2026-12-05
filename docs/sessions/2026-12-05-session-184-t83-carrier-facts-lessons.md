# Handoff note: 2026-12-05, T83 Put the newly checked carrier facts into lessons

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort · **Branch / pull request:** claude/t83-carrier-facts-lessons, #189 (a robot run)

## In simple words (for the owner)
Last time the robot checked which carrier uses which band against the carriers' own pages. This time those checked facts went into the lessons, like adding the answers to a quiz once the answer key has been checked. Units 2 and 3 now teach and ask who uses B12, B13, B14, B5, n5, B2 and B66. The grey "not checked yet" card about B13 and B14 is a normal card now. Where the proof is weak (AT&T's rows rest on a 2023 device document, Verizon's on device datasheets), the card says so.

## What was done
- **12 new steps, 12 new question ids (locked with `--update-ids`; no old id touched):**
  - Unit 2 lesson 1: the n71 card also says T-Mobile lists B71 as "Extended Range 4G LTE" (no new step).
  - Unit 2 lesson 2: card `u2-b12-who-learn-01`, question `u2-b12-carriers-01` (B12: both T-Mobile and AT&T).
  - Unit 2 lesson 3: the grey card `u2-upper700-learn-02` (id kept) now reads "Who uses B13 and B14"; new questions `u2-b14-firstnet-01`, `u2-b13-verizon-01`.
  - Unit 2 lesson 4: card `u2-b5-who-learn-01`, questions `u2-n5-carriers-01` (Verizon and AT&T), `u2-b5-carriers-01` (T-Mobile and Verizon).
  - Unit 3 lesson 1: card `u3-pcs-who-learn-01` (B2: Verizon, AT&T).
  - Unit 3 lesson 2: card `u3-aws-who-learn-01`, questions `u3-aws-carriers-01` (B66: T-Mobile and Verizon), `u3-aws-tmo-01` (T-Mobile's page lists n25 under "Ultra Capacity 5G"; "Extended Range 5G" is n71).
  - Unit 3 lesson 4: question `u3-mixed-pcs-carriers-01` (B2: AT&T and Verizon). It first sat in lesson 1, which then ran 5.1 minutes, so it moved to the review lesson.
- Every carrier question is "Only X / Only Y / Both" with "Both" right, so no wrong choice rests on an unchecked row (D2). Every fact used is CURRENT (the checker enforces it).
- Left out on purpose (rows still UNVERIFIED): AT&T B5, B17, B29, B30, B66; Verizon B4; T-Mobile B2, B25, B41, n66. The "After T47" lines for these in `docs/curriculum/units-1-3.md` say so.
- Timing (`content/tools/lesson_timing.py`): all 49 lessons are 3 to 5 minutes; the longest touched ones are unit 3 lesson 1 (4.7) and lesson 2 (4.8).
- Tests: `check_content.py` OK (264 facts, 665 questions); content tests 54 pass; app `vitest` 364 pass; `tsc` clean. Real-app click tests (run with `xvfb-run -a`, needed because the cloud box has no screen): `real`, `lesson`, `testout`, `passmark`, and real units 8, 9, 10 all pass (9 of 9). I did not run the whole click suite; no app code changed, and GitHub's run on the pull request is the full check.
- Docs: TASKS (T83 moved to Done; T33 and T47 rows updated), PROGRESS-LOG, DECISIONS (2 rows), `docs/curriculum/units-1-3.md` (section 7 table and the "After T47" lines), `panel/live.json` and `panel/index.html`. No new glossary words.

## What's next
- Next robot job: **T54** (badges and personal bests, kept small; the owner said yes in T72). It is app code and `docs/PRD.md` is signed off. Medium (Sonnet), Medium effort.
- Still needs the owner: AT&T page link or PDF (T47) so AT&T B5, B17, B29, B30, B66 can be checked; T60, T68 to T71, T74, T81. After more T47 rows turn CURRENT, a later chat adds questions for them (same pattern).

## Decisions made (also added to docs/DECISIONS.md)
- Carrier questions use "Only X / Only Y / Both" so no wrong choice rests on an unchecked row; cards say how weak AT&T's and Verizon's proof is.
- When a lesson would pass 5 minutes, the new review question goes to the mixed lesson; old ids are never cut.

## Questions for the owner
- None new. The open one is still the AT&T page link in T47.

## New words (also added to GLOSSARY.md)
- None.

## Notes for the next Claude
- Nothing asked for approval and nothing was blocked. Panel not republished (robot run); `panel/live.json` and `panel/index.html` are updated.
- Click tests in the cloud need a virtual screen: `cd app && npm run build && xvfb-run -a npx playwright test <file> --trace off`. Without it every test fails with "Missing X server".
- `app/node_modules` was missing at the start of earlier runs; `npm ci` takes seconds.
- The Verizon and AT&T cards word their proof carefully ("Verizon's pages list B2", "AT&T's own device rules (2023) require it"). Keep that wording if you add more, and re-read the T-Mobile page at the 3-month "Keep it fresh" check, because the T-Mobile grouping questions (n25 in "Ultra Capacity 5G") depend on it.

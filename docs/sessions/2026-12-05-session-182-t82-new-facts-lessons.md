# Handoff note: 2026-12-05, T82 Put the newly checked facts into lessons

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort · **Branch / pull request:** claude/t82-new-facts-into-lessons, #187 (a robot run)

## In simple words (for the owner)
Last time (T07) we checked our band numbers against the official rule books and found some new facts. This time I put those facts into the lessons, so the app can quiz you on them. You now meet the channel-number ranges of nine more bands, the 5G PCI range next to 4G's, the "fence" the US puts around the big n77 band, and the two halves of mmWave. It's like adding new pages to a workbook after the answer key was checked.

## What was done
- **Channel numbers (cell-ID facts, nine bands):**
  - Unit 9 lesson 3 ("Channel number to band"): new card `u9-ear-learn-03` (B2, B25, B4, B5, and the point that B2 and B25 share almost the same radio waves but have far-apart channel numbers) and 4 questions (`u9-ear-band-06` B2, `-07` B5, `-08` B25, `u9-ear-same-01`).
  - Unit 10 lesson 1 ("One clue at a time"): new card `u10-chan-learn-01` (B14, B17, B30, B41, B48) and `u10-chan-04` to `-07` (B41, B17, B30, B4).
  - Unit 10 lesson 3 ("Read the phone screen"): `u10-scr-chan-05` (B48) and `-06` (B14). (The ids `-03`/`-04` were skipped on purpose: `u10-scr-chan-03` already exists.)
  - Result: B2, B4, B5, B14, B17, B25, B30, B41 and B48 are each asked at least once.
- **5G PCI:** unit 9 lesson 4 gets `u9-scr-learn-02` (4G's 0 to 503 next to 5G's 0 to 1007), `u9-scr-pci-02` ("could a 4G cell show PCI 800?") and `u9-scr-pci-03` (number: the biggest 5G PCI, `answer_from: cellid:nr:pci.pci_high`, `tolerance_mhz: 0` so only 1007 is right).
- **n77's US limit:** unit 3 lesson 1 gets `u3-mid-n77us-learn-01` and `u3-mid-n77us-01` (3600 MHz falls in the gap, which is B48's space).
- **FR2-1 / FR2-2:** one optional question `u1-fr-split-01` in unit 1 lesson 2 (n260 sits in FR2-1).
- **Plumbing (needed for the above):**
  - `content/tools/build_bands.py` gives the n77 row `values.us_low1_mhz` (3450), `us_high1_mhz` (3550), `us_low2_mhz` (3700), `us_high2_mhz` (3980); `content/bands.json` rebuilt (that is the only difference in it).
  - `app/src/templates.ts`: new fact kind `range:` (`{range:FR2-1.high_mhz}`) reading `frequency_ranges` from `bands.json`.
  - `content/lessons.json` rebuilt; 18 new question ids locked in `content/question-ids.json`; no old id changed.
- **Time check** (`content/tools/lesson_timing.py`): all 49 lessons still 3 to 5 minutes. Changed lessons now: unit01-l2 3.8, unit03-l1 4.5, unit09-l3 4.8 (the longest; a 5th band question had to go to unit 10 to stay under 5), unit09-l4 4.0, unit10-l1 4.3, unit10-l3 4.4.
- **Tests added:** 6 content tests (`NewFactDrills` in `test_check_content.py`: every "channel N. Which band is that?" number sits in exactly the answer band's range, all nine bands are asked, n77's numbers match the official note's text, and the n77 gap, FR2 and PCI questions are right) and 3 app checks (`units.test.ts` "T82", plus the `range:` and n77 fill-ins in `t32.test.ts`). A wrong drill number was tried on purpose and both the old and the new test failed.
- **Checks run:** `check_content.py` OK (264 facts, 653 questions, was 635); content tests 51 pass (was 45); app `vitest` 364 pass (was 361), `tsc` clean; **real-app click tests** (Playwright under `xvfb-run -a`, `--trace off`): `real`, `units89` (plays real unit 8, 9 and 10 lessons), `testout` and `passmark` all pass. The full click-test set was not run; the GitHub run on this pull request is the real Windows check.
- Updated: TASKS (T82 done), PROGRESS-LOG, DECISIONS (4 rows), GLOSSARY (PCI row now gives both ranges), `content/README.md` (fill-ins), `panel/live.json` and `panel/index.html`.

## What's next
- Next task: nothing is left that the robot can do alone, except the photo downloads in T26 (Wikimedia refuses them from the cloud most of the time; earlier robot runs advised stopping). Open rows that need the owner: T47 (official carrier page links: the big gap, 52 of 68 carrier rows still UNVERIFIED), T60, T68 to T71, T74, T81, T39.
- Model and effort for the owner's next chat: Medium (Sonnet), Medium effort for T68 or T69 (type `Do task T68` or `Do task T69`); the robot still waits for the owner's answer to review question 5.

## Decisions made (also added to docs/DECISIONS.md)
- Where each card lives (nine channel ranges split across unit 9 l3 and unit 10 l1/l3; no new lesson file).
- n77's US numbers are number fields in `bands.json`, checked against the official note by a test; the app gained the `range:` fill-in.
- The FR2 question is about n260, optional, one question, all numbers in MHz from data.
- A test now checks every "channel N. Which band is that?" drill.

## Questions for the owner
- None needed.

## New words (also added to GLOSSARY.md)
- None new. The PCI row now says 4G's range (0 to 503) and 5G's (0 to 1007).

## Notes for the next Claude
- Nothing asked for approval and nothing was blocked. Panel not republished (robot run); `panel/live.json` and `panel/index.html` are updated.
- Electron needs a screen in the cloud: run click tests as `cd app && npm run build && xvfb-run -a npx playwright test <files> --trace off`.
- `app/node_modules` was already present in this container (git ignores it).
- Unit 9 lesson 3 is at 4.8 minutes (limit 5): adding more there means moving something out. The two TDD bands (B41, B48) are taught on the unit 10 card, not in unit 9.
- The old hand-typed ranges in older unit 10 questions (e.g. "66436 to 67335" in `u10-chan-01`) were left alone: ids are locked and the text is correct; a later tidy could turn them into fill-ins.
- Not done on purpose: no number question for the other bands' EARFCN-to-MHz formula (the checker's `calc` only knows `mhz_b66`), and nothing for `lte:enb-id-sizes` (teach-only).

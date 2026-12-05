# Handoff note: 2026-12-05, T47 Check the carrier facts units 2-3 need (second try)

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort · **Branch / pull request:** claude/t47-carrier-facts-retry, #188 (a robot run)

## In simple words (for the owner)
On Nov 1 the carriers' own web pages were locked to the robot, so this task stopped. Today T-Mobile's, Verizon's and FirstNet's pages open, so I read them and checked which carrier uses which band, like asking each shop what it sells instead of asking a neighbour. 22 more carrier facts are now trusted (38 of 68, was 16). AT&T's own site is still locked, so some AT&T bands stay unchecked.

## What was done
- Probed the sites first: firstnet.com, t-mobile.com and verizon.com answer (200); att.com, about.att.com and fcc.gov still give 403.
- Read the pages (kept in the scratchpad, not committed; the quotes are in the `source` text of each row): T-Mobile's "T-Mobile network" support page; Verizon's Business Internet Gateway datasheet and TCL LINKZONE 5G UW page; AT&T's IoT radiated-performance requirements v1.8 (2023-04-16, still hosted on att.com's IoT site); FirstNet's "Dedicated connectivity" page.
- `content/tools/build_bands.py`: new `OFFICIAL` / `OFFICIAL_ONLY` blocks (`T47` constants, source texts) upgrade rows to CURRENT with `as_of` 2026-12-05 and a source that quotes the page; a grouped research row only upgrades the split bands the page names (the rest get a note). `bands.md` header text updated. Rebuilt `content/bands.json` and `content/bands.md`; only `carrier_use` rows changed (25 rows touched, 22 now CURRENT, 3 only got a note). `spectrum_changes`, `bands` and `lessons.json` are unchanged.
- **Now CURRENT:** T-Mobile B12, B5, B4, B66, B71, n2, n25, n258; Verizon B2, B5, B13, B48, B66, n2, n5, n66; AT&T B2, B4, B12, B14 (FirstNet), n5, n260.
- **Left UNVERIFIED on purpose:** AT&T B5, B17, B29, B30, B66 (only a 3.5-year-old device document, "highly desired" or table-only); Verizon B4 (one page only); T-Mobile B2, B25, B41, n66, n77, B17 (the page does not list them); all C Spire and Cellcom rows (no page read). Verizon's phone pages were not used: a phone lists what it can do, not what Verizon runs.
- Tests: 3 new content tests (`CarrierPagesT47`: the upgraded rows are CURRENT with a page as source and the new date; the not-named bands stay UNVERIFIED; exactly 38 trusted rows). Run: `check_content.py` OK (264 facts, 653 questions); content tests 54 pass (was 51); app `vitest` 364 pass; `tsc` clean. No app code changed, so no click tests run; the GitHub run on the pull request is the real Windows check.
- Wrote `docs/research/notes/carrier_pages_check_2026-12-05.md` (pages, quotes, what was left out and why, honest limits). Updated TASKS (T47 row, new T83), PROGRESS-LOG, DECISIONS (4 rows), `docs/curriculum/units-1-3.md` section 7 (a dated update note), `panel/live.json` and `panel/index.html`.

## What's next
- Next task: **T83** (put the newly checked carrier facts into units 2 and 3), Medium (Sonnet), Medium effort. A robot run can do it.
- Still needs the owner: AT&T B5/B17/B29/B30/B66 and the C Spire and Cellcom rows (T47): paste a current AT&T band page address or upload a PDF; plus T60, T68 to T71, T74, T81.

## Decisions made (also added to docs/DECISIONS.md)
- A carrier row is CURRENT only when the carrier's own page, datasheet or requirements document names the band; phone spec lists don't count.
- AT&T's 2023 document upgrades only "required" bands and n260.
- Grouped rows upgrade only the bands the page names.
- Upgraded rows carry their own as-of date.

## Questions for the owner
- Not blocking: can you paste the address of a current AT&T page listing its LTE and 5G bands (or a PDF)? Without it AT&T B5, B17, B29, B30 and B66 stay unchecked. (In TASKS.md, row T47.)

## New words (also added to GLOSSARY.md)
- None.

## Notes for the next Claude
- Nothing asked for approval and nothing was blocked. Panel not republished (robot run); `panel/live.json` and `panel/index.html` are updated.
- `app/node_modules` was missing in this container; `cd app && npm ci` took 5 seconds.
- To re-check later: the T-Mobile and FirstNet pages are live and can change; re-read them and the `OFFICIAL` block in `build_bands.py` at the "Keep it fresh" check. The Verizon datasheet filename has no date.
- T83 must use only rows that are CURRENT in `content/bands.json`; the grey "not checked yet" lines come from status at build time in the app's fact lookup (check how before editing lessons). The old plan's "After T47" questions are in `docs/curriculum/units-1-3.md`.
- AT&T n2 and n66 (5G) are "required" in AT&T's document, but `bands.json` has no AT&T n2 or n66 rows; adding rows would change the 68-row count that the new test pins (38 trusted of 68).

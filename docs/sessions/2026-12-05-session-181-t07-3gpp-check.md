# Handoff note: 2026-12-05, T07 Check the band numbers against the official 3GPP documents

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort · **Branch / pull request:** claude/t07-3gpp-check, #186 (a robot run)

## In simple words (for the owner)
Our band numbers were copied from Wikipedia, which copies the official 3GPP rule books. T07 was waiting for someone to compare them with the originals. etsi.org (where the originals live) said "blocked" on Nov 1 but answers now, so I read the originals and compared. All 83 bands match: no number was wrong. The originals also gave a few new facts (the US limit on n77, mmWave's two halves, channel-number ranges for nine more US bands), and now a small program and tests repeat the comparison, so a wrong number could never slip in unnoticed.

## What was done
- **Read ETSI's free copies (Release 19)** of TS 36.101 (V19.6.0), 36.102, 38.101-1 (V19.7.0), 38.101-2, 38.101-5, 36.211, 38.211, 23.003, 36.413, 38.413. Versions, dates and links are in `docs/research/notes/3gpp_official_bands.json`.
- **`content/tools/extract_3gpp_official.py`** reads the tables from the spec text (PDFs turned into text with `pdftotext -layout`) into that JSON. The rows the program can't read (4 wrapped LTE rows; the 15 satellite rows) are typed in the script from the printed tables and still go through the comparison.
- **`content/tools/check_bands_3gpp.py`** compares the JSON with `bands.json` and `cell-ids.json`: uplink, downlink, duplex for all 83 bands; duplex spacing; the frequency ranges; the channel-number table against the band table and against our rows; PCI, ECI, NCI and eNB/gNB ID sizes. Exits 1 on any difference. Four new unit tests (`OfficialBands` in `test_check_content.py`) run it, pin known numbers, and prove a wrong number is caught.
- **Result: all 83 bands match** (LTE 31, FR1 30, FR2 7, satellite 15). One label differs, not a number: B29 is "SDL" here; the spec prints "FDD" with a downlink-only note (explicit `LABELS` list in the checker). Also checked by a one-off script, not in the repeatable checker: LTE channel widths (all match; B70 and B103 footnotes now settled).
- **`build_bands.py`:** every band row now says `checked against 3GPP TS … V… Table … (ETSI copy, date) on 2026-12-05`, its `source` is the spec and link, `as_of` is 2026-12-05, the old Wikipedia text is kept as `wikipedia_check` / `wikipedia_source`; new `official_notes` field (n77's US limit, B29, B66, B70, B46, B49, B103, B23); B70/B103 channel-width text fixed; new ranges `FR2-1` and `FR2-2`; `bands.md` text updated (header, known problems, new section 6). Carrier rows, spectrum changes and carrier codes are byte-for-byte unchanged.
- **`build_cell_ids.py`:** official sources for `lte:eci`, `lte:pci`, `nr:nci`, the formula and the four existing channel ranges (as_of 2026-12-05); `lte:earfcn-other` (a gap) replaced by nine CURRENT rows (B2, B4, B5, B14, B17, B25, B30, B41, B48); `nr:pci` is CURRENT (0 to 1007); new teach-only row `lte:enb-id-sizes`.
- Rebuilt `content/lessons.json` (it embeds the cell-ID rows). Two old tests that encoded the old state were updated on purpose.
- **Checks run:** `check_content.py` OK (264 facts, was 253, 635 questions); content unit tests 45 pass (was 41); app `vitest` 361 pass, `tsc` clean. The click tests (Playwright) were not run: no app code changed, only data files the app already reads. The GitHub run on this pull request is the real Windows check.
- Wrote `docs/research/notes/3gpp_check_2026-12-05.md` (method, matches, finds, what was not covered), DECISIONS (6 rows), GLOSSARY (ETSI, TS, Release 19, FR2-1/FR2-2), PROGRESS-LOG, TASKS (T07 done, new T82).

## What's next
- Next task: **T82** (put the newly checked facts into lessons), model: Medium (Sonnet), effort: Medium, type: `Do the next task in TASKS.md`. A robot run can do it.
- Still blocked on the owner: T47 (carrier facts; needs official carrier/FCC page links), plus the owner rows listed in TASKS.md. T47 is the big gap left in the "facts" level: 52 of 68 carrier rows are still UNVERIFIED.

## Decisions made (also added to docs/DECISIONS.md)
- Official 3GPP tables are now the source for band numbers; Wikipedia text kept as `wikipedia_check`.
- B29 keeps "SDL"; FR2-1 and FR2-2 added; decision G5 lifted (nine channel ranges and the 5G PCI range are CURRENT); `lte:enb-id-sizes` is teach-only; B70 and B103 channel-width text.

## Questions for the owner
- None needed. FYI: the 5G channel widths (they depend on subcarrier spacing), 5G duplex spacing and band nicknames ("600 MHz", "C-band") were not compared; the nicknames have no official source, only Wikipedia.

## New words (also added to GLOSSARY.md)
- ETSI, TS (technical specification), Release 19, FR2-1 / FR2-2

## Notes for the next Claude
- Nothing asked for approval and nothing was blocked. Panel not republished (robot run); `panel/live.json` and `panel/index.html` are updated.
- To redo the check after a new 3GPP release: download the PDFs (folders and versions in `SPECS` in `extract_3gpp_official.py`; the file names there must be changed to the new version), `pdftotext -layout` each, run the extractor with the text folder, then `check_bands_3gpp.py`. Update `build_bands.py` / `build_cell_ids.py` only if the checker reports differences.
- The extractor has a rule for footnote digits glued to band numbers ("231" is band 23 + note 1): the band is the shortest start of the token that is bigger than the previous band. FR2 starts at 256 because its first band is n257.
- Downloaded PDFs and text were kept in the scratchpad (not committed). The JSON holds the numbers and the lines read.
- `app/node_modules` was installed for the test run (git ignores it).
- Etsi.org is reachable from the robot's network now (200). If it blocks again, T47-style checks that need it will need the same fix.

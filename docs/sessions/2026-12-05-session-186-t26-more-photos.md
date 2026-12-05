# Handoff note: 2026-12-05, T26 more photos (small cells)

**Status:** DONE
**Model used:** Medium, Medium effort (Sonnet, a robot run) · **Branch / pull request:** claude/t26-more-photos, PR #191

## In simple words (for the owner)
Wikimedia answered today, so I added two more pictures of small cells (the little radios on street poles). I looked at each one: no faces, and I cropped out the car number plates in one. They are saved with their credits, ready for a lesson to use.

## What was done
- Added `small-cell-pole-04` (McKinney TX street pole, CC0, by Ranch9613; the bottom 475 px cropped away because two number plates showed) and `small-cell-pole-05` (Minneapolis lamp post, CC BY-SA 2.0, by Tony Webster) to `app/public/photos/` and `content/photos/credits.yaml`. Licences read from Commons' own data today.
- Rebuilt `content/lessons.json`.
- Checks: content checker OK (29 photos), 54 content tests, 378 app unit tests pass. No click tests run (no screen changed).
- Nothing asked for approval; nothing was blocked. `panel/live.json` and `panel/index.html` updated; panel not republished (robot run).

## What's next
- Optional leftovers for T26: Flickr photos, fake-tree-02 (still 429 before; not tried today).
- A later lesson task could use pole-04 and pole-05 (unit 6 lesson 3 has only two small-cell photos so far). Question ids are locked, so only add new ones.

## Decisions made (also added to docs/DECISIONS.md)
- None.

## Questions for the owner
- None.

## New words (also added to GLOSSARY.md)
- None.

## Notes for the next Claude
Download that worked: `curl -L -A "<generic UA>" "https://commons.wikimedia.org/wiki/Special:FilePath/<name>?width=1280"`, with 30 to 45 s between calls; category listing calls hit the API rate limit after about 3 quick calls. The Commons search finds mostly PDFs for "small cell"; browse categories or name files directly instead.

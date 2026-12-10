# Handoff note: 2026-12-10, T35 questions for the four new Flickr photos

**Status:** DONE
**Model used:** Medium, Medium effort (Sonnet, a robot run) · **Branch / pull request:** claude/robot-t35-flickr-questions, PR #195

## In simple words (for the owner)
Earlier today the robot found four new real photos on Flickr (two lattice towers and two small cells on poles), but no lesson used them yet. Now they do, like putting four new picture cards into the flash-card box. Unit 6 asks you to name the two lattice towers and to tap the lattice tower (not the wooden pole beside it), and shows a small-cell close-up. Unit 7 asks you to tap the little blue radio-wave sign on a street pole and what that sign is for. No band or carrier fact was touched.

## What was done
- Six new questions, all with new ids (no old id touched):
  - `content/lessons/unit-06/lesson-1.yaml` (lattice towers): `u6-tall-real-01` (site-lattice-01, "What type of tower is in this photo?", with an outline box), `u6-tall-real-02` (site-lattice-02, "What type of towers are these two?"), `u6-tall-tap-01` (tap the lattice tower, not the wooden utility pole beside it).
  - `content/lessons/unit-06/lesson-3.yaml` (small cells): `u6-small-photo-07` (small-cell-pole-07 close-up, "Which site type is fitted to the top of this street pole?").
  - `content/lessons/unit-07/lesson-2.yaml` (signs): `u7-sign-tap-05` (tap the small blue sign with the radio-wave symbol on small-cell-pole-06) and `u7-sign-photo-01` (what is that sign for? It warns that radio waves are near the antennas; it does not name a carrier).
- Wording is honest: the facts used are only `site:type:lattice`, `site:type:small-cell` and `site:sign:rf-warning` (all CURRENT). Every `alt` text was written after looking at the picture. Neither pole photo is used to ask about a vendor or a carrier (the credits notes say their brands are not visible). The sign question says the small print is too small to read.
- Rebuilt `content/lessons.json`; locked the 6 new ids in `content/question-ids.json`. (Three of my first id choices already existed, so I renamed them before locking; the checker caught it.)
- New click test `app/tests/flickrphotos.spec.ts`: plays the three real lessons in the real app and checks each new question shows, its picture loads with a credit line, and tapping the right spot on the two tap questions gives a green dot.
- Lesson lengths (middle estimate, rule is 3 to 5 minutes): unit06-l1 3.2 -> 3.9, unit06-l3 4.2 -> 4.4, unit07-l2 3.2 -> 3.8. 49 lessons, none outside the range.
- Checks: content checker OK (264 facts, 33 photos, **674 questions**, was 668); 54 content tests; type check (part of the build); 378 app unit tests; click tests `flickrphotos` (3) and `unit6photos` pass under a virtual screen (the app had to be built first: `npm ci --ignore-scripts` then `npm run build` in `app/`).
- Nothing asked for approval; nothing was blocked. `panel/live.json` updated and `panel/index.html` rebuilt; panel not republished (robot run).

## What's next
- Nothing more for the robot: T26's leftovers (fake-tree-02, a photo with a readable vendor name) are optional and best from the owner's PC; T47 waits for AT&T page links; T68/T69 wait for the owner's answer to review question 5; T59 is paused; T39, T60, T70, T71, T74 and T81 need the owner.
- Photos not yet in any lesson: `small-cell-pole-06` is now used only in unit 7 lesson 2 (not yet in unit 6).

## Decisions made (also added to docs/DECISIONS.md)
- None.

## Questions for the owner
- None new. (Still open: review question 5, "may the robot do T68 and T69 by itself?")

## New words (also added to GLOSSARY.md)
- None.

## Notes for the next Claude
Question ids that start `u6-tall-photo-` and `u7-sign-tap-` already go up to -03 and -04, so check before inventing a new one (the checker reports a duplicate). The tap boxes are fractions of the picture: lattice-01 `{x:0.58,y:0.30,w:0.16,h:0.65}`, pole-06 sign `{x:0.39,y:0.82,w:0.13,h:0.13}` (the sign itself is about 7% wide, so the box is padded). Ignored pull requests: none.

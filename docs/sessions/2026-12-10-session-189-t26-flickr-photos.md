# Handoff note: 2026-12-10, T26 Flickr photos (first four, from Flickr)

**Status:** DONE
**Model used:** Medium, Medium effort (Sonnet, a robot run) · **Branch / pull request:** claude/t26-flickr-photos, PR #194

## In simple words (for the owner)
Until now every photo came from Wikimedia. The robot tried Flickr, the second photo place on the list, which nobody had searched. Flickr is like a second library: some photographers there let anyone reuse their pictures if they are credited. The robot found four good ones: two real lattice towers (before, there was only a drawing), a small cell on a street pole with a blue radio-waves "NOTICE" sign, and a close-up of the top of a small-cell pole. It checked the sticker (licence) on each photo's own page and looked at each picture. It did NOT find a photo where an equipment brand's name can be read, so the biggest gap (unit 8, vendor brands) is still open.

## What was done
- Searched Flickr three ways. Flickr's search page loads its results with a key meant for its own website, so I did not use that. Instead I used Flickr's public tag feed (no key) to find candidates, then read each photo's licence on its own page (the rule in `docs/research/photo-sources.md`).
- About 30 candidates looked at; most were NC (non-commercial) or ND (no changes), which we can't use: for example CommScope's own pictures (BY-NC-ND), the Ericsson gear on a lift (BY-NC) and the T-Mobile monopole (BY-NC). Kept only CC BY, CC BY-SA, CC0 and public domain.
- Added 4 photos to `content/photos/credits.yaml` and `app/public/photos/` (WebP, longest side 1024 px): `site-lattice-01` (Jeffrey City, Wyoming, CC BY-SA 4.0), `site-lattice-02` (two lattice towers and a fenced compound near Lander, Wyoming, CC BY-SA 4.0), `small-cell-pole-06` (DC street pole with a small cell and a blue NOTICE sign, CC BY 4.0), `small-cell-pole-07` (a close-up of a pole-top small cell, CC BY-SA 2.0). All by Tony Webster or Ted Eytan, credited by name.
- Looked at every picture by eye: no faces, no readable plates, no readable logos.
- Wording kept honest: two photographers name a carrier or vendor in their title or tags (Union Telephone, Verizon, Nokia), but none of those names is visible in the pictures, so the notes say "do not use for identify, brand or carrier questions".
- Checks: content checker OK (264 facts, **33 photos**, 668 questions); 54 content tests pass. No lesson uses the new photos yet, so no app test could change. Not run: the app unit and click tests (no app code changed).
- Nothing asked for approval; nothing was blocked by access. `panel/live.json` updated and `panel/index.html` rebuilt; panel not republished (robot run).

## What's next
- A later lesson task (T35's unit 6, new question ids only) can use the two lattice photos (lattice towers, the compound with fence and shelter) and the two small-cell photos (the NOTICE sign belongs in unit 7).
- Still open and optional: fake-tree-02 (Commons, 429 from the cloud; best from the owner's PC); a photo where a vendor's name can be read (unit 8): Flickr's tag feed gave none that was CC BY or CC BY-SA. The owner's own field-trip photos (T10) remain the best fix.
- Nothing else for the robot: T59 is paused; T68/T69 wait for the owner's answer to review question 5; T39, T60, T70, T71, T74 and T81 need the owner.

## Decisions made (also added to docs/DECISIONS.md)
- Flickr photos are found with the public tag feed and each licence is read on the photo's own page; a photographer's tags are never treated as proof of a brand or carrier.

## Questions for the owner
- None new. (Still open: review question 5, "may the robot do T68 and T69 by itself?")

## New words (also added to GLOSSARY.md)
- Tag feed.

## Notes for the next Claude
Candidate-finding scripts were scratch files (not kept). To repeat: `https://www.flickr.com/services/feeds/photos_public.gne?format=json&nojsoncallback=1&tagmode=all&tags=<a,b>` (20 items, newest first; some strings need `\'` replaced by `'` before JSON parsing), then open each photo page and read its `creativecommons.org/licenses/...` link (Flickr's own licence id 11 = CC BY 4.0, 12 = CC BY-SA 4.0). The photo page's `og:image` gives a `_b` (1024 px) picture. Ignored pull requests: none.

# Handoff note: 2026-12-01, T76 the app updates itself (finishing an unmerged pull request)

**Status:** DONE
**Model used:** Medium (Sonnet), Medium effort (a robot run) · **Branch / pull request:** claude/robot-t76-finish, pull request #181 (takes over #177)

## In simple words (for the owner)
Two weeks ago a chat built most of "the app updates itself". It stopped when your 5-hour limit ran out, so its work never reached the shelf. This robot run picked it up, checked that it still works, and finished it. Now the app can update itself; two small steps are left for you (TASKS.md, T81).

## What was done
- Took over #177: its chat (`get_session`) had stopped with "You've hit your 5-hour limit", so it counted as 🟡 right away (WORKFLOW A2). The only other open pull request was #177 itself.
- Merged its branch into this one. Two list conflicts (TASKS.md, DECISIONS.md) were fixed by keeping both sides; the old T72 row stayed in Done, and the newer T74 row (with the T76 notes) was kept.
- Checked in the cloud: type check clean; 326 unit tests pass; the content checker passes (253 facts, 27 photos, 635 questions); the 15 click tests for update, Settings, blocks and contrast pass, and the full click-test run passes too (137 of 137, 18 minutes). The click tests need `xvfb-run -a` in the cloud (no screen otherwise).
- Windows: the real install-and-update test and the click tests run on GitHub's Windows computer in the pull request's build (result in "Notes").
- Added a Done row for T76 and the owner's row T81, a diary line, refreshed `panel/live.json` and rebuilt `panel/index.html` (panel not republished: robot run). Nothing asked for approval; nothing was blocked.

## What's next
- Owner: TASKS.md row T81 (install the newest installer once; Cloudflare steps when they like).
- Next robot job: T75 (the progress bar's dented tip), then T79 (check the review timing).

## Decisions made (also added to docs/DECISIONS.md)
- None new. The seven T76 decisions came from the building chat.

## Questions for the owner
- None. (T81 is steps, not a question.)

## New words (also added to GLOSSARY.md)
- None new (the building chat added eight).

## Notes for the next Claude
- Publishing happens on the first build of `main` after this merge: the Windows build makes the old (0.0.1) and the real version, runs the update test, publishes `Cell-Learning-Setup.exe`, the `.nupkg` and `RELEASES`, checks the addresses, then runs a live update test. Look at that run before saying the update path works for real; the live round can only run on `main`.
- The one-copy-at-a-time lock (T69) must let "Restart now" through. T74 must keep `setupExe: 'Cell-Learning-Setup.exe'` and `noDelta: true` in `app/forge.config.cjs`.

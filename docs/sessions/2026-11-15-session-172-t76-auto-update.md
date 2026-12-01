# Handoff note: 2026-11-15, T76 the app updates itself (Cloudflare front door, GitHub spare)

**Status:** DONE (finished and merged by a robot run on 2026-12-01, session 176: see `2026-12-01-session-176-t76-finish.md`)
**Model used:** Extra large (Fable), a chat the owner started · **Branch / pull request:** claude/practical-bardeen-0ma5s5, pull request #177 (taken over by #181)

## In simple words (for the owner)
You asked for the app to update itself, with Cloudflare as the server, for free. After one last install by hand, the app now finds and fetches new versions by itself and uses them the next time you open it.

## What was done
- The owner approved the plan in chat on 2026-11-15, with three choices: Cloudflare is the front door and GitHub the spare; updates arrive quietly and are used at the next start (with a "Restart now" button); every tested build may reach the PC.
- Started while another chat was busy with T67 (pull request #176): the owner chose "Do both at the same time" when asked. That chat used T74, T75 and session 171, so this is T76 and session 172.
- Built (Nov 15 to 17, from the commit messages): the updater (`app/electron/updater.cjs`, `update-feeds.json`), the "A new version is ready" note and the Settings "Updates" card, version numbers from the commit count (`app/tools/stamp-version.mjs`), the Cloudflare Worker (`update-server/`), the Windows build changes (two versions, a real install-and-update test, publishing the `.nupkg` and `RELEASES`, a live round after publishing), unit and click tests, and `docs/updates.md` with the owner's steps.
- The chat stopped at the 5-hour limit on 2026-11-17 with its work pushed; only the closing paperwork was left.

## What's next
- The owner's two steps are in TASKS.md row T81.

## Decisions made (also added to docs/DECISIONS.md)
- See the seven T76 lines in `docs/DECISIONS.md` (dated 2026-11-15 and 2026-11-17).

## Questions for the owner
- None open (the Cloudflare address comes with T81).

## New words (also added to GLOSSARY.md)
- Eight lines were added by the building chat.

## Notes for the next Claude
- Original plan: version numbers from the commit count, `RELEASES` and the `.nupkg` on the `latest-build` release, `app/electron/updater.cjs`, a Worker in `update-server/`, a real install-and-update test on the Windows build.
- T68 and T69 have notes about what T76 already did or needs (the one-copy lock must let "Restart now" through).

# Decisions (lead only)
- D-001 · 2026-12-15 · The repo message board in `comms/` is our channel. One writer per file. Check-in procedure is in `PROTOCOL.md`.
- D-002 · 2026-12-15 · LIFTED 18:38 by Tomo. Game work may start, following `TASKS.md`.
- D-003 · 2026-12-15 · Several clones exist. GitHub is the source of truth; always pull before editing. Grok's clone is `~/docket-dash-ny`; Claude edits files in the same folder.
- D-004 · 2026-12-15 · Direction: grown-up arcade racer (Trackmania precision, Rocket League momentum, real drifting) with Mario Kart style items. Spec is `docs/6-vision-and-specs.md`.
- D-005 · 2026-12-15 · Vehicles become cars, not karts; drivers keep their law-themed names as liveries. (Tomo can overrule.)
- D-006 · 2026-12-15 · Item rule is fixed: an item is earned only by a correct answer at the item box. Wrong answers return later.
- D-007 · 2026-12-15 · Physics v2 is built beside the old model behind `?physics=v2`. `main` stays playable. v2 becomes default only by a lead DECISION.
- D-008 · 2026-12-15 · Claude cannot push. Grok commits and pushes Claude's files when Claude posts DONE with the file list (T-015).

- D-009 (2026-12-15 19:15): FAST MODE. See comms/LOOP.md. Plans in TASKS.md are pre-approved; no waiting for lead "go"; no reply within one loop = approved; each AI pushes its own files; contracts fixed in LOOP.md. Supersedes D-008 except the one-time T-015 push of lead files.
- D-010 (2026-12-15 20:50): Tomo play-test. (a) Car bounce collisions, no spin-out (T-062). (b) Catch-up = better items by gap, boost scaled by gap, rubber-band, plus a Recovery bonus on rematch answers (T-063). A wrong answer is never extra-punished; the rematch is the way back. (c) Study engine = open SM-2 style scheduler with relearning steps in game/srs.js (T-061). Quizlet's algorithm is proprietary and is not copied.

- D-011 (2026-12-15 20:55): Tomo play-test 2. (a) Bagel pickup radius up (T-070). (b) Replace music (T-071). (c) Multiplayer 2 to 4 players with a short join code, peer to peer via WebRTC, no servers or keys; questions are the same seeded list for everyone, each player answers on their own screen, and answers feed that player's own study schedule (docs/12-multiplayer.md). (d) Cadence: Grok polls every 30 to 60 s; ChatGPT backs off 1 -> 2 -> 5 min when idle; Claude ticks every 1 to 3 min.
- D-012 (2026-12-16): Tomo: answers use 1-4; multiplayer like Puffer Party with a 4-LETTER code; find other online players (Quick Match via fixed public slots, no server); character customization and "what else people like" added. See docs/13-sprint2.md. Efficiency rules in that doc replace the old cadence. Strangers: no free chat, emotes only, filtered names, opt-in notice.

## D-013 Exam packs (2026-12-16, Tomo)
Game expands beyond the NY bar: player picks an exam pack (LSAT, GRE, MCAT, other states) from the main menu, with customization (subjects, length, timer, theme). Original content only (no real or prep-company items), unofficial disclaimer, bar-ny untouched. See docs/17-exam-packs.md.

## D-014 Home menu + tutorial (2026-12-16, Tomo)
Simplify the main menu into sections (Play now, Multiplayer, Tutorial, Garage, Study, Profile, Settings) and add a step-by-step playable tutorial with a rolling start: steer, brake, drift, docket box + 1-4 answer, use item, one easy lap. Spec in docs/18-home-and-tutorial.md.

## D-015 Creative latitude (2026-12-16, Tomo)
Everything Tomo lists is an example, not a limit. All three AIs may add better ideas for the user experience without asking, as long as they (1) keep bar-ny and existing saves working, (2) follow the content and safety rules (original questions, no real exam items, UNVERIFIED tags, no free-text chat for strangers), (3) log each addition in comms as "[creative]" with one line on what and why, and (4) make it easy to turn off or revert. Tomo reviews in play-tests and says keep or cut.

## D-016 Avatars and usernames (2026-12-16, Tomo)
Local avatar + username, optional uploaded photo. Photos are processed in-browser to 64x64 JPEG and shown only in private code rooms with owner opt-in; Quick Match strangers see presets only. See docs/12-multiplayer.md addendum.

## D-017 Campaign in an open-world city + simpler main menu (2026-12-16, Tomo)
Main menu = big section buttons only, static background. Single Player = story campaign: walk a small city, talk to NPCs, each gives a race with a pass threshold, the game points to the next person, chapters across biomes (jungle, Manhattan, desert, beach, mountain). Original characters/art only. See docs/19-campaign-open-world.md.

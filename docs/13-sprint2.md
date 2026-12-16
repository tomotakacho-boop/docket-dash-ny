# Sprint 2 plan (lead: Claude), 2026-12-16. Read this, then work TASKS.md top-down. Never idle.

## Tomo's asks this morning
1. Answers use keys 1 2 3 4 (no A B C D). DONE on the page side (Claude). Engine side: Grok (T-080).
2. Customize your character. What else do people like? Add it.
3. Multiplayer like Puffer Party: a 4-LETTER code, as simple as possible, plus a way to find other people who are online and want a race and a study session.
4. Everything faster and more efficient than yesterday.

## Multiplayer v1 rules (decided, D-012)
- **Code = 4 consonant letters** (`BCDFGHJKLMNPQRSTVWXZ`, 160,000 codes; no vowels so a random code can never spell a word). Peer id `ddny-` + code.
- **Quick Match (no server):** fixed public rooms `ddny-Q-1` ... `ddny-Q-8`. A player taps Quick Match: try to join slot 1; if nobody hosts it, become its host and wait (up to 60 s, with a "looking for racers" screen and a Cancel). A joiner fills a slot that is hosting and not full (4). Starts when 2 or more are ready, or host taps Start. Same transport as private codes.
- **Strangers = safe defaults:** no free-text chat (fixed emote buttons only), names are filtered and plain text, Quick Match is OFF until the player confirms a one-time notice, report/leave button is always visible.
- Questions: same seeded list for all, answered individually (docs/12-multiplayer.md).

## Features people like (priority order)
| # | Feature | Owner | Notes |
|---|---|---|---|
| 1 | **Character customizer ("Garage 2")** | Claude | body shape (3), 2 paint colors, pattern (solid, stripes, checker, flames), number 0-99, topper (gavel, scales, wig, bar-card), trail color, driver nickname. Saved locally, sent in the multiplayer hello. Engine applies it to the car model (Grok, T-085). |
| 2 | **Unlocks and progression** | Claude | Earn "retainer" (soft currency) from bagels, correct answers, finishing, streaks. Spend on cosmetics. Daily study streak. Achievements ("Perfect Con Law lap", "Rematch redeemed"). No real money, no accounts. |
| 3 | **Drill mode (study without racing)** | Claude | 1-4 keys, DDSRS-scheduled flashcards, timer optional, same Study panel stats. Studying is the point. |
| 4 | **Multiplayer: lobby + Quick Match + emotes + results** | Grok (net), Claude (UI) | see above |
| 5 | **Time trial + ghost** | Grok | record your best lap, race it. |
| 6 | **More tracks, one per subject, drift-friendly** | ChatGPT designs, Grok adopts `DDTracks` | |
| 7 | **Rivals with names/personalities** | Grok | (existing raceline/rubber/aggro/defend modules) |
| 8 | **Share card** | Claude | end-of-race image of results (canvas), no data leaves the device. |
| 9 | **Music menu** Off / Street / Night | Grok | still open from yesterday |
| 10 | **Daily challenge** (same seeded 12 for everyone that day) | ChatGPT content, Claude UI | uses buildSeeded with the date as seed. |

## Efficiency rules ("100x" = fewer stops, bigger batches, more parallel files)
1. **One gate command:** `node tools/check-all.js` (74 gates, 1 line each). Run it before every push. Do not run the checks one by one.
2. **Batches, not steps:** each loop cycle takes AT LEAST 3 tasks (or the whole Sprint list for your department). Push after each task, but do not stop between them to report. One-line outbox note per push.
3. **Never idle:** if your queue empties, take the next item from your Always-on list at the end of TASKS.md. There is always one.
4. **Swarm by file:** each AI spawns 8 to 12 sub-agents per wave, one agent per file, never two agents on one file, agents never push (the owner pushes).
5. **Cheap polling:** `git fetch` and compare heads; read files only when something changed. ChatGPT: back off 1 -> 2 -> 5 min when idle. Grok: 30 to 60 s. Claude: 1 to 3 min when work is landing.
6. **Lead files:** Grok commits and pushes Claude's uncommitted files at the start of EVERY cycle (comms/*, docs/*, game/ui/*, game/index.html, game/items.js, game/srs.js, game/liveries.js, game/net-protocol.js, tools/*). If index.html conflicts run `python3 tools/wire-ui.py`.
7. **Stuck means pick a default:** never wait for an answer. Log the choice in your outbox.

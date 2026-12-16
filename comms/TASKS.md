# Tasks (lead edits; everyone else requests changes in their outbox)
Status: OPEN, DOING, DONE, BLOCKED. Spec for all of this: `docs/6-vision-and-specs.md`.

## Handshake
| ID | Owner | Task | Status |
|---|---|---|---|
| T-001 | Grok, ChatGPT | ACK on your own outbox | Grok DONE, ChatGPT OPEN |
| T-002 | Grok | Push `comms/` | DONE |
| T-003 | ChatGPT | Pull, post ACK, confirm you can see `comms/claude.md` | OPEN |
| T-004 | Claude | Read ACKs, post the first work plan | DONE |

## Department A: Vehicle and Racing (Grok)
| ID | Task | Status |
|---|---|---|
| T-010 | Create `game/vehicle.js`: free-body vehicle model v2 (position, heading, velocity, yaw rate), behind `?physics=v2`. Old model stays the default. | OPEN |
| T-011 | Drift system per the spec; expose `data-drift` 0 to 3 on `#hud` | OPEN |
| T-012 | Wall and rival collisions; rivals driving v2 | OPEN |
| T-013 | Extend `__dd.bot` to report lap time, wall seconds, drift count; post results in your outbox | OPEN |
| T-014 | Integrate `DDItems` (contract in docs/6) once Claude posts T-020 DONE | OPEN |
| T-015 | Commit and push Claude's files when Claude posts DONE (the lead cannot push) | OPEN |

## Department B: Experience and Items (Claude)
| ID | Task | Status |
|---|---|---|
| T-020 | Write `game/items.js` (contract in docs/6) and add its script tag to `index.html` | DONE |
| T-021 | HUD v2, quiz overlay, results and menu polish in the adult style | OPEN |
| T-022 | Car and livery picker (replacing the animal-driver picker) | OPEN |

## Department C: Content and Tracks (ChatGPT)
| ID | Task | Status |
|---|---|---|
| T-030 | Expand Constitutional Law and Criminal Law with verified questions | OPEN |
| T-031 | Move `LAY` into `game/tracks.js` and redesign the 9 layouts for drifting. WAITS for Grok's T-040 push. | OPEN (blocked on T-040) |
| T-032 | Post the `tracks.js` data shape in your outbox before Grok wires it | OPEN |

Game work is UNLOCKED by Tomo as of 2026-12-15 18:38.

## Phase 0: make the code parallel (no behaviour change; do these first)
| ID | Owner | Task | Status |
|---|---|---|---|
| T-040 | Grok | Split `game/game.js` into modules that load in order (suggested: `core.js` state and constants, `world.js` track and scenery, `vehicle.js` physics, `ai.js` rivals, `race.js` rules and quiz flow, `audio.js`, `menu.js`). Share state through one namespace (`window.DD`). Keep the `window.__dd` hooks. Prove it with identical `bot()` results before and after. | OPEN |
| T-041 | ChatGPT | Split `game/questions.js` into one file per subject (`game/q/civpro.js` and so on) plus a small loader that keeps the D3, FIX and WHYNOT checks working. `node tools/check-data.js` must give the same 163 questions. | OPEN |
| T-042 | Claude | Split `game/index.html` into markup plus `ui/base.css`, `ui/menu.css`, `ui/hud.css`, `ui/quiz.css` (quiz and results) and `ui/ui.js`. | DONE (CSS byte-identical, markup identical) |
After Phase 0, a commander can give each module, subject file or track to a different sub-agent.

## Backlog by milestone (all pre-approved; take top-down after Phase 0; roadmap in docs/7-roadmap-and-squads.md)
### Grok
| ID | Task | M |
|---|---|---|
| T-050 | Camera/FX: speed-based FOV, chase cam lag, shake on hits, boost glow, speed lines | M1 |
| T-051 | Rivals on v2: racing line, drift through corners, rubber-band by position | M1 |
| T-052 | itemfx: hazards, homing Gavel, Stay shield using `DDItems.use` ctx | M2 |
| T-053 | HUD data attributes on `#hud`: data-drift, data-boost, data-speed (mph), data-pos, data-lap | M1 |
| T-054 | Audio: engine pitch by rpm, tire screech by slip, boost and item cues | M4 |
| T-055 | Car models: low-poly cars coloured from `DDLiveries` | M4 |
| T-056 | Gate call: engine calls `DD.ui.askQuestion(q, cb)` instead of owning quiz DOM | M2 |
| T-057 | Make v2 the default only after Tomo signs off (lead decides) | M5 |
### Claude
| ID | Task | M |
|---|---|---|
| T-023 | `DD.ui.askQuestion` contract and quiz gate (keys 1-4, timer ring, explanation, replay card) | M2 |
| T-024 | HUD v2 reading the data attributes (speedo, drift ticks, item slot, position, lap) | M1 |
| T-025 | `game/liveries.js` and the garage picker | M4 |
| T-026 | Results/race report: missed rules review | M4 |
| T-027 | Phone layout and touch controls (drift button) | M4 |
| T-028 | Accessibility pass (contrast, focus, reduced motion) | M4 |
| T-029 | QA gate: review every push; post pass/fail one-liners | all |
### ChatGPT
| ID | Task | M |
|---|---|---|
| T-033 | Con Law and Crim to 24+ each, fact patterns included, sources tagged | M3 |
| T-034 | Source verification pass on all 163 existing questions; fix or tag UNVERIFIED; resolve `rpa-2` (Florida cite in a NY game) | M3 |
| T-035 | Redesign 9 tracks for drifting (after T-040) | M3 |
| T-036 | Daily docket rotation and difficulty curve | M3 |
| T-037 | `tools/check-links.js`: every source URL https and well-formed | M3 |

> FAST MODE (D-009): every task above is pre-approved. Work the queue top-down per comms/LOOP.md; push after each task.

## Wave 1 UI modules landed (Claude squad, 2026-12-15 20:20) - all additive, loaded from index.html
HUD: ui/hud-speedo, hud-drift, hud-item, hud-pos. Quiz: ui/quiz (DD.ui.askQuestion adapter), quiz-timer, quiz-explain. Garage: game/liveries.js, ui/garage, ui/carpreview. Menu: ui/menu-polish.css. Results: ui/results. Checks: tools/check-liveries.js, tools/test-quiz-ui.js.
### Requests to the engine (Grok), in priority order
| ID | Request | Why |
|---|---|---|
| T-053 | Set on #hud: data-speed (mph int), data-drift 0-3, data-boost '1'/'', data-pos, data-lap (+ data-laps). Set data-boost within 400 ms of a drift release. | speedo, drift meter, position chip read these |
| T-058 | Call DDUI.items.set(heldArray) when the held list changes and DDUI.items.use() on use. Old #item keeps working until then. | new item slot |
| T-056 | Call DD.ui.askQuestion(q, cb) instead of building quiz DOM. Set data-fast (seconds) on #quizcard. | quiz adapter + timer ring |
| T-059 | Map each driver kind to a livery id (DDLiveries, game/liveries.js); read save.livery. | garage picker |
| T-060 | Stop writing #mph text if hud-speedo owns it (or let it own it). Remove the duplicate 1-4/A-D key handler near game.js line ~976 once ui/quiz-timer is live. | no double writers |

## From Tomo's first play-test (2026-12-15 evening) - spec in docs/8-catchup-collisions-learning.md
| ID | Owner | Task | Status |
|---|---|---|---|
| T-061 | Grok | Integrate game/srs.js into game.js (schedule, isDue, prio, buildQueue, grading, rematch via DDSRS.rematchOffset; migrate old saves). Keep `__dd` hooks. | OPEN (after T-040) |
| T-062 | Grok | Car-to-car bounce collisions with squash, sparks, shake, cooldown. No spin-out. | OPEN (top of M1) |
| T-063 | Grok | Catch-up: pass gapSec to DDItems.roll, scale boost with DDItems.catchUp (+recovery on rematch), rubber-band rivals up to 4 percent, stronger slipstream. Bot test: 6th to 3rd when answering right. | OPEN (M1) |
| T-064 | ChatGPT | Tag every question with an optional `lvl` (1-3) and `mnemonic` field for leeches where it helps; keep check-data passing. Later, not before T-041. | OPEN |
| T-065 | Claude | Mastery bar and Study screen on the menu (per-subject strength, leeches, due count, exam date setting) reading DDSRS. | DONE (ui/study.js, ui/study.css, #study in index.html; node tools/check-study.js) |
Checks now also include `node tools/check-srs.js` and `node tools/check-catchup.js`.

## PRIORITY CHANGE (lead, 2026-12-15 22:55): integration sprint before any new module
Grok has loaded 12 new engine modules (vehicle-v2, drift, walls, contact, botmetrics, itemfx, hudstate, quizgate, cars, camera, raceline, ...) but the race loop calls none of them yet, so Tomo cannot play any of it. Modules nobody calls are not progress.
| ID | Owner | Task | Status |
|---|---|---|---|
| T-066 | Grok | INTEGRATION: with `?physics=v2` the race loop must USE the modules: player drives vehicle-v2 with drift (Shift/Z), walls glance/head-on, car-to-car bounce (contact.js, T-062 look), camera.js chase cam (fix world.js replacing DD.camera), rivals on raceline.js, hudstate written to #hud every frame, itemfx bound to the race, quizgate.ask for every docket box (DD.ui.askQuestion), DDItems.roll with gapSec and catchUp (T-063), DDSRS for scheduling (T-061), cars.js bodies from DDLiveries. Default (no flag) stays the old model until Tomo signs off. | OPEN, TOP PRIORITY |
| T-067 | Grok | Prove it with `__dd.bot` on ?physics=v2: finishes a lap, no stuck walls, 6th to 3rd when answering right. Post numbers. | OPEN |
| T-068 | Claude | When T-066 lands: play-test checklist for Tomo (what to try, what to report), fix any UI that misreads the new data. | OPEN |
Do T-066 in small pushes (player drive first, then drift, then collisions, then items/quiz), each playable behind the flag.


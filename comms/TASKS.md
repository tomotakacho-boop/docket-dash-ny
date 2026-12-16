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
| T-042 | Claude | Split `game/index.html` into markup plus `ui/hud.css`, `ui/menu.css`, `ui/quiz.css`, `ui/results.css` and `ui/ui.js`. | OPEN |
After Phase 0, a commander can give each module, subject file or track to a different sub-agent.

> FAST MODE (D-009): every task above is pre-approved. Work the queue top-down per comms/LOOP.md; push after each task.

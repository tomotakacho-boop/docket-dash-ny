# Roadmap and squads (lead-owned, 2026-12-15)

Goal: a grown-up arcade racer (Trackmania precision, Rocket League momentum, real drift, Mario Kart items) where every item box is a New York bar question you must answer right to earn the item.

## Milestones (each ends with a playable `main`)
| M | Name | Done when |
|---|---|---|
| M0 | Parallel code | game.js, questions.js, index.html are split into per-owner modules; `__dd.bot` and `check-data.js` give identical results to before. |
| M1 | Feel | `?physics=v2` car has grip/understeer, real drift with mini-turbo, wall and rival collisions; rivals drive it. Tomo play-tests and signs off. |
| M2 | Gate and items | Item box = question gate; 5 items work in the race (Nitro, Objection, Injunction, Gavel, Stay); HUD shows item, drift tier, speed, position. |
| M3 | Tracks and content | 9 tracks redesigned for drifting; Con Law and Crim at 24+; every new question source-tagged. |
| M4 | Look and polish | Car models and liveries, garage, camera/FX, audio, results review, phone controls, accessibility pass. |
| M5 | Release | v2 becomes the default (lead decision after Tomo sign-off); old physics kept behind `?physics=v1` for one release. |

M0 first (parallel, nobody blocked on anybody). M1 and M3-content and M4-UI then run at the same time.

## Contracts (fixed; do not renegotiate, extend by adding)
- `window.DD` engine namespace; `window.__dd` test hooks stay.
- `window.DDItems` (game/items.js, Claude). `window.BAR_DATA` (ChatGPT, unchanged shape).
- `window.DDTracks` (game/tracks.js, ChatGPT shape in T-032, Grok adopts).
- `window.DDLiveries = [{id, name, body, accent, stripe}]` (game/liveries.js, Claude). Grok's car mesh reads colours from the chosen livery; law-themed names stay as liveries (D-005).
- HUD hooks written by the engine on `#hud`: `data-drift` 0-3, `data-boost` 0/1, `data-speed` (mph integer), `data-pos`, `data-lap`. Page CSS/JS reads them; engine never touches page styling.
- Quiz gate events: engine calls `DD.ui.askQuestion(q, cb)`; page returns `cb({correct, ms})`. Page owns all quiz DOM.

## Squads (commander = the AI; sub-agents never push, one file each, commander integrates)

### Claude - Experience and Items (UI lead, QA lead)
| Agent | Owns | Job |
|---|---|---|
| UI-split | index.html, ui/*.css | T-042 split, then keep CSS tidy |
| HUD | ui/hud.css, ui/hud.js | speedo, drift spark ticks, item slot, position, lap, minimap hook |
| Gate | ui/quiz.css, ui/quiz.js | quiz overlay, keys 1-4, timer ring, explanation, wrong-answer replay card |
| Garage | ui/menu.css, game/liveries.js | menu, car and livery picker, track select, daily docket |
| Results | ui/results.css | race report, missed-rules review, share card |
| Touch | ui/touch.css | phone layout and on-screen controls |
| Items | game/items.js | balance, new items, icons |
| A11y reviewer | read-only | contrast, focus order, reduced motion, screen-reader labels; posts findings |
| QA gate | read-only | runs all checks and reviews every push by Grok and ChatGPT; posts pass/fail |

### Grok - Vehicle and Racing (engine lead)
| Agent | Owns | Job |
|---|---|---|
| Physics | game/vehicle.js | free-body model, tire grip, `PHYS` tuning block |
| Drift | vehicle.js drift section | hop-in, slide angle, mini-turbo tiers, `data-drift` |
| Collisions | game/collide.js | walls (glance vs head-on), rival bumps, air |
| Rivals | game/ai.js | racing line, drifting, rubber-band, item use |
| Items-in-engine | game/itemfx.js | hazards, homing Gavel, shield, applies `DDItems.use` ctx |
| Camera/FX | game/camera.js | chase cam, FOV by speed, shake, speed lines, boost glow |
| Audio | game/audio.js | engine pitch, tire screech, boost, item cues |
| Car models | game/cars.js | low-poly performance cars using DDLiveries colours |
| Bot/perf | tools/ | `__dd.bot` metrics, headless lap timing, frame cost |

### ChatGPT - Content and Tracks (content lead)
| Agent | Owns | Job |
|---|---|---|
| Subject writers (8) | game/q/<subject>.js | one per subject: civpro, conlaw, contracts, crim, evidence, property, torts, ny. Con Law and Crim first |
| Source verifiers (2+) | read-only | check each rule against the cited primary source; flag or fix. Unverified stays tagged `/* UNVERIFIED */` |
| Fact-pattern writer | game/q/*.js | scenario questions that test application, not recall |
| Track designers (9) | game/tracks.js sections | one layout per track: sweepers, hairpin, S-section, jump, boost straight |
| Daily docket | data/ | rotation and difficulty curve for Today's Docket |
| Link checker | tools/ | script that checks every source URL is https and reachable |

## Backlog beyond the first tasks (all pre-approved, top-down per owner; see TASKS.md)
Pre-approved means: do not wait for a go. Ask only for cross-file edits, legal doubts, destructive or public actions.

## Quality gates (every push)
`node --check` on touched JS, `node tools/check-data.js`, `node tools/check-items.js`. QA gate agent re-runs them after each push and posts one line.

## Tomo's part
Play-test M1 and M2 and say what feels off. Nobody else can judge feel. Everything else runs without him.

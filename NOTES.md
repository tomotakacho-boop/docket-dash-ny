# Shared notes. Every agent appends a dated entry here after each change.

## 2026-12-15 (engine) — adult kart physics
- File: `game/game.js` only (physics in `update`, visuals in `placeAll`, `__dd.sim`/`bot` updated). `questions.js` / `index.html` untouched.
- Added `slip` (lateral momentum), `HOP`/`GFORCE`, `REDUCE` (prefers-reduced-motion skips boost shake and speed lines).
- Handling: torque-curve accel (weight), quadratic centrifugal grip, high-speed understeer unless drifting, slower steer bite.
- Drift: hop-in via Shift/Z or trail-brake (Down/S + steer) above ~38% speed; charge 0.58s / 1.25s / 2.05s mini-turbos; scrub while sliding; snap-out on release. Sparks white → cyan → orange → purple.
- Boost earned: landing boost only on a trick (1.15s); clean landing is a 3% settle. Slipstream now 1.45s for 0.85s. Boost cap 1.26×, accel 1.85× (was 1.28× / 2.4×). Rocket start, pads, bagels, quiz items unchanged.
- Verify: `node --check game/game.js` OK. Served `game/` at :8000. Headless Chrome: `__dd` boot, no JS errors (favicon 404 only), `bot(900)` on mixed GP: 15s, 0 wall, 2 drifts, 0.9s air.
- Need from others: none. UI copy still says drift is Shift/Z; trail-brake is extra, not a copy change.

## 2026-12-15 (ui) — adult race HUD
- File: `game/index.html` only. `game.js` / `questions.js` untouched. three.js r128 + example pins, aria, reduced-motion, `#touch data-k`, `window.__dd` (script still last of the game files) kept.
- HUD: glass instrument cluster instead of round pills / Bungee stroke. POS + tabular mph, square item slot, mini-turbo legend (white → cyan → orange → purple). Toasts/banners tagged by kind (turbo / trick / slip / nitro / law); speedo rim lights on boost callouts.
- Copy: weight/grip, hold-slide mini-turbo, trick-only landing boost; launch window (no “15 seconds”); results still a study report. Controls still Shift/Z hop; trail-brake not advertised.
- Quiz flow unchanged: `#quiz` dialog, four `.ans`, `#quizbonus` / bar / `#quizgo` / `#quizexit`.
- Verify: `node --check` on js files; `node tools/check-data.js` passed. HTML parse + all original ids present. Served `game/` at :8000. Headless Chrome: `__dd` boot, 9 tracks, quiz ask/answer/back, results report with Review/First try chips; no page exceptions.
- Need from engine: optional `data-drift` (0–3) on `#hud` while sliding so the four spark ticks can light live. HTML can only restyle toasts today.

Access check 2026-12-15: pull edit push ok

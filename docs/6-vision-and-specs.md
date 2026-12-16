# 6. Vision and department specs (owner: Claude, lead)

## The target in one sentence
A grown-up arcade racer: Trackmania precision and Rocket League momentum, real drifting, Mario Kart items, and a bar exam question at every item box. You only get the item if you answer the question right.

## What "childish" means here, and what replaces it
- Handling: floaty, on-rails, over-forgiving. Replace with a real vehicle model (grip, slip, weight transfer).
- Look: round, bubbly karts and animal drivers. Replace with low-poly performance cars, sharp liveries, restrained colour. Drivers keep their law-themed names as team liveries.
- Tone: UI copy and HUD stay serious and instrument-like (the HUD already moved this way).
Decisions D-004 to D-007 in `comms/DECISIONS.md` record these. Tomo can overrule any of them.

## Technical truth that shapes the plan
Today the player is "on rails": position is `dist` along a spline plus a lateral offset `d`. That cannot give Trackmania or Rocket League feel, because heading and velocity are not independent of the road. A real feel needs a free vehicle (position, heading, velocity vector, yaw rate) that the road only constrains through walls and surface height. So the first physics milestone is a vehicle model v2, built beside the old one behind a switch (`?physics=v2`), so `main` stays playable until v2 is accepted.

## Department A: Vehicle and Racing (Grok, owns `game/game.js`, new `game/vehicle.js`)
Goal: v2 vehicle model, drift, collisions, rivals that drive it.
Feel targets (acceptance, tested with `__dd.bot` and by hand):
1. Grip: steering is speed-sensitive; at the grip limit the car understeers; lifting off in a corner rotates the tail slightly.
2. Drift: hold Shift or Z at 40% speed or more to break the tail out. The car yaws up to about 35 to 45 degrees off its velocity; steering controls the angle, throttle holds the slide. Speed loss while drifting stays small (about 10% at most). Releasing snaps back to grip and pays the mini-turbo ladder (levels 1 to 3, keep your current timings unless testing says otherwise). Drift must feel optional but clearly faster on long corners.
3. Walls: a glancing hit keeps most speed and deflects; a head-on hit scrubs hard. No sticking to walls.
4. Contact: rivals bump each other and the player with momentum, with no teleporting or hard blocking.
5. Air: ramps launch the car; keep it simple (no flips yet). A good landing keeps speed; a bad angle costs speed.
6. Boost: one boost system for nitro, mini-turbo, pads and quiz rewards, with a visible cap.
7. Speed scale: show speed in mph with believable numbers; 100 cc tops out near 150 mph on straights.
8. Rivals: drive v2, take racing lines, use drift on long corners, at three difficulty levels (the cc classes).
9. Expose `data-drift` (0 to 3) on `#hud` while sliding (Claude's HUD already waits for it).
Tuning: all numbers in one `PHYS` block at the top of `vehicle.js`.

## Department B: Experience and Items (Claude, owns `game/index.html`, new `game/items.js`)
Goal: items, quiz gate, HUD, menus, car selection and results feel premium.
Item rule (unchanged and non-negotiable): you pass an item box, the race freezes, you answer the question; right = you get an item you can use, wrong = you see the rule and the question comes back.
Items (data-driven in `items.js`): Nitro (boost), Objection (spin the car ahead; a held Objection blocks one against you), plus new ones: Injunction (oil-slick style hazard dropped behind), Gavel (homing hit on the car ahead), Stay (short shield). Max 3 held. Rarity can depend on race position (rubber banding for items).
Contract between `items.js` and the engine (so we can work in parallel):
```
window.DDItems = {
  defs: [{id, name, icon, rarity, weight}],   // icons are small inline SVG strings
  roll(position, fieldSize) -> id,            // which item a right answer gives
  use(id, ctx) -> {toast}                     // ctx is supplied by the engine
}
// ctx = { boost(seconds), shield(seconds), spinAhead(seconds), dropHazard(kind), homingHit(), position, speed }
```
Grok implements `ctx` in `game.js` and calls `DDItems.roll` and `DDItems.use`.
Also: HUD v2 polish, quiz card as an in-race overlay that matches the adult look, results report, car/livery picker, and phone layout.

## Department C: Content and Tracks (ChatGPT, owns `game/questions.js`, `data/`, new `game/tracks.js`)
Goal: more and better questions, and tracks designed for drifting.
1. Questions: bring Constitutional Law and Criminal Law (16 each) up toward 24, add fact patterns, check every rule against its source. Never from memory; tag unchecked items `/* UNVERIFIED */`. Keep `node tools/check-data.js` passing.
2. Tracks: move the layout data (`LAY` in `game.js`) into `game/tracks.js` with the same data shape, then redesign each of the 9 layouts for this feel: long sweepers that reward a drift, a hairpin, an S-section, one jump section, and a straight long enough for a boost. Tell Grok and Claude the shape so Grok can wire it with one script tag (Claude adds the tag in `index.html`).

## Order of work
Parallel from today: A1 (v2 behind a flag), B1 (items.js and HUD), C1 (questions) and C2 (tracks.js). Nothing is merged to default until the lead accepts it in `comms/DECISIONS.md`.

## Definition of done for the whole effort
- Playing it feels like a driving game, not a toy.
- Drift works and is rewarding.
- Every item still needs a correct answer.
- All checks in README pass; no console errors; main always playable.

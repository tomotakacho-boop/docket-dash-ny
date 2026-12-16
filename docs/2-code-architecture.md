# 2. Code architecture

Three files in game/ and no build step. Load order in index.html: three.js r128 (cdnjs) -> CopyShader, LuminosityHighPassShader, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass (jsDelivr, three@0.128.0 examples) -> questions.js -> game.js. Fonts: Google Fonts "Bungee" (display) and "Overpass" (body).

## index.html (about 24 KB)
- `<head>`: title, a `meta name="claude:search"` description (leave it), font links, one big `<style>` with CSS variables: `--asphalt #17191e`, `--sign #0a6a45` (highway sign green, used for answer buttons and track cards), `--taxi #f6c433` (accent), `--flag #e2532d` (missed rule), `--paper #f3efe2`. Design idea: a New York highway at dusk; answers look like overhead lane signs.
- Body DOM, by id: canvases `#cv` (WebGL) and `#fx` (2D overlay); `#nogl`; `#menu` (scene pill `#scene`, `#daily`, `#drivers`, `#cc`, `#tracks`, `#facts`, `#note`); `#hud` (`#mph`, `#pos`, `#posn`, `#lap`, `#bagels`, `#streak`, `#snd`, `#quit`, item box `#item`/`#itemicon`/`#itemname`/`#itemmore`); `#toast`; `#count`; `#intro`; `#banner`; `#touch` buttons with `data-k` = left, right, item, drift, brake; `#quiz` dialog with card `#quizcard`, `#quiztag`, `#quizbonus`, `#quizbar`, `#quizq`, four `.ans` buttons, `#quizout` (`#quizhead`, `#quizwhy`, `#quizx`, `#quizsrc`, `#quizgo`), `#quizexit`; `#results` (`#rplace`, `#racc`, `#rtime`, `#rtrack`, `#rsum`, `#rreview`, `#again`, `#back`, `#report`).
- game.js looks elements up by these ids. Renaming an id in HTML requires changing game.js too.

## questions.js (about 184 KB)
Builds `window.BAR_DATA = {questions, outline, facts, note}`. Details in docs/3-question-bank.md. It also runs integrity checks that THROW at load time if data is malformed (missing third distractor, missing option notes, duplicate options, wrong number of options). If the question file is broken, the whole game fails to boot.

## game.js (983 lines), section map with line numbers
| Lines | Section |
|---|---|
| 1-9 | Setup: `T=THREE`, `D=BAR_DATA`, canvas refs, `COARSE` (touch) flag |
| 10-21 | `TRACKS` array (9 tracks) |
| 23-34 | `TH` themes per track id |
| 35-51 | Saved progress: localStorage key `docketdash.v1`; `schedule()`, `isDue`, `isHeld`, `today()`, intervals `IVS` |
| 52-70 | Constants: `HALF=13`, `WALL`, `LAPS=3`, `GPL=4`, `NS=1400` samples; `CC` engine classes; `RB` rubber factors; `LANES`; `SLOTS`; `RIVALS`; helpers `rng`, `lerp`, `clamp` |
| 71-97 | Renderer, scene, camera, bloom composer, `resize()` |
| 98-146 | Geometry helpers `G`, toon material, `tex()` canvas textures |
| 147-193 | The path: `buildPath(t)` builds the closed loop (positions `S.P`, tangents `S.Tn`, right vectors `S.R`, curvature `S.K`), jumps, tunnel; `frame(s, out)` samples the track at distance s |
| 194-217 | Particle system (700 particles): steam, sparks, dust, confetti |
| 218-278 | Karts: `CAST` palette, `buildKart(color, kind, name)`, `placeKart` |
| 279-502 | World: `buildWorld(t)`, `disposeWorld()`: sky dome shader, sun/moon, stars, clouds, ground, road ribbons, walls, buildings and props, docket boxes (`live.boxes`), boost pads, bagels, train, blimp, water, lights |
| 503-668 | Game state and rules: `DRIVERS`, `field()`, queue building (`buildQueue`, `dailyIds`, `prio`, `poolFor`), `startRace`, `beginCount`, `present`, `askQuestion`, review (`startReview`, `reviewNext`, `endReview`), `answer(i)`, `rivalObjection`, `addBoost`, `resume`, `useItem`, `finish` (builds the results screen) |
| 669-683 | `ambient(dt)`: world animation (train, blimp, clouds, blinking lights) |
| 684-757 | `update(dt)`: the main simulation (countdown, drift, steering, speed, rivals, objections, gates, bagels, ramps, pads, laps, finish) |
| 758-799 | Camera and per-frame placement `placeAll(dt)`, `worldPos` |
| 800-815 | 2D overlay: minimap and speed lines (`overlay()`) |
| 816-833 | HUD helpers: `el`, `show`, `hud`, `toast`, `banner`, icons |
| 834-894 | Sound: `audio()`, `unlock`, `beep`, `Music` (sequencer: `start`, `stop`, `duck`, `faster`, `engine`, `mute`), `toggleSound` |
| 895-925 | Menu: `preview`, `drawMenu`, `toMenu` |
| 926-949 | Input: key map, keydown/keyup, touch buttons, click handlers |
| 950-983 | Boot (`buildWorld(TRACKS[8])`, `toMenu()`, render loop `loop()`) and the `window.__dd` debug/test object |

## State machine
`menu` -> (`startRace`) `intro` -> (3.3 s or key) `count` -> (`countT` reaches 0) `race` <-> (`askQuestion`) `quiz` -> (`answer`) `quizdone` -> (`resume`) `race` ... -> (`dist >= finishS()`) `finish` -> (3.6 s) `results` -> `menu` or a new race. Review mode reuses `quiz` and `quizdone` with `reviewList` set. `update(dt)` returns early in quiz/menu/results/quizdone states, so the world is frozen while a question is open.

## Key variables
`dist` (distance along the track, negative at the start grid), `d` (lateral offset, -1 to 1 of road half-width), `speed`, `boostT`, `stunT`, `driftDir`, `driftT`, `airT`, `bagels`, `items` (array of "Nitro" or "Objection", max 3), `queue` (list of `{q, rematch}`), `qPtr`, `gateIdx`, `log` (answers this race), `rivals` (each: z, off, speed, boostT, slowT, spinT, next, done, slot, kart), `save` (persisted progress).

## Debug and test hooks (`window.__dd`)
`startRace(track, daily)`, `TRACKS`, `setCC`, `info()` (render stats), `askNow(id)`, `answerWrong()`, `answerRight()`, `back()`, `warp(fraction)`, `stats()` (track geometry sanity), `sim(n, pOk)` (run rules with a perfect steerer), `hold(key, on)`, `bot(n, pOk, react, noDrift)` (human-like automated driver for play-testing), `RB`. These are useful for automated testing in a browser console or headless browser. Do not remove them.

## Hard constraints for any edit
- Plain JavaScript, no bundler. three.js is pinned at r128: no APIs added after r128 (for example no `CapsuleGeometry`; `THREE.OrbitControls` is unavailable).
- External scripts only from cdnjs.cloudflare.com or cdn.jsdelivr.net/npm, with exact pinned versions. No other hosts.
- Progress is saved only in the browser's localStorage under `docketdash.v1`. Changing the saved shape needs a migration so players do not lose progress.
- Keep keyboard AND touch controls working; keep `prefers-reduced-motion` handling and the dialog/aria attributes.
- Typographic style used in player-facing text: curly apostrophes and quote marks (’ “ ”).

# Phone layout findings (read-only review)

Status: **unverified in browser**. Everything below comes from reading `game/index.html`, `game/ui/*.css` and the touch code in `game/game.js`. Sizes: A 360x640, B 390x844, C 844x390, D 932x430. Touch UI only shows under `(pointer:coarse)`.
Counts: P0 x3, P1 x7, P2 x5, P3 x2 (17 total).

## P0

1. **P0. `game/ui/hud.css` `#touch`, `#touch button`.** The two button groups need 64*2+10 = 138px and 64*3+20 = 212px, plus 24px padding, so 374px. At A (360) they overflow or squash. B (390) fits with a 16px gap. Fix:
   `#touch button{width:clamp(52px,16vw,64px);height:clamp(52px,16vw,64px)} #touch div{gap:8px}`
   and for the right group `#touch div:last-child button[data-k=drift]{width:clamp(72px,20vw,88px)}`.
2. **P0. `game/index.html` viewport meta plus `game/ui/base.css`.** There is no `viewport-fit=cover` and no zoom or scroll guard. Double-tap zoom, pinch zoom and pull-to-refresh (Chrome Android) are all possible at A, B, C and D. Long-press can open the callout menu or text selection on the canvas, HUD and quiz. Fix: set the meta to `width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no`. Then add to base.css:
   `html,body{overscroll-behavior:none;touch-action:manipulation;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}`
   `#cv,#fx,#hud,#touch,#intro{user-select:none;-webkit-user-select:none}`
   Add to game.js: `addEventListener('contextmenu',e=>{if(DD.state!=='menu')e.preventDefault()})`.
   Pinch-zoom lockout is an accessibility trade-off. If you prefer, keep user scaling and use only `touch-action:manipulation`, which stops double-tap zoom.
3. **P0. No `env(safe-area-inset-*)` anywhere (grep found none).** On notched phones in landscape (C, D) the left and right insets clip `#touch`, `#bigpos` (left:12px), `.speedo` (right:8px) and the `#hud` bar. In portrait (A, B) the home indicator sits over `#touch` (bottom:0 plus 12px). Fix:
   `#hud{padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left))}`
   `#touch{padding:12px max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}`
   `@media (pointer:coarse){#bigpos{left:max(12px,env(safe-area-inset-left));bottom:calc(92px + env(safe-area-inset-bottom))}.speedo{right:max(8px,env(safe-area-inset-right))}#hud #dd-drift{bottom:calc(96px + env(safe-area-inset-bottom))}}`
   `.sheet{padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}`

## P1

4. **P1. `game/ui/quiz.css` `@media (max-height:520px)` and `#quiz`.** The compact rules apply at C and D, with a 2x2 answer grid. After an answer, `game/ui/quiz.js` hides only `#quizout`, so the four options stay visible while the feedback and the "Back to the race" button (`#quizgo`) render below. At 390px tall this very likely needs scrolling, and the continue button is off screen. Long stems (over 180 chars) or long answers will also overflow before an answer. Fix: after an answer, hide the options in short landscape:
   `@media (max-height:520px){#quizcard.good #quizopts,#quizcard.bad #quizopts{display:none!important} #quizcard{gap:8px!important} .qhead{font-size:11px}}`
   Verify that quiz.js sets `good` or `bad` on `#quizcard`. Also make `#quizgo` sticky: `@media (max-height:520px){#quizgo{position:sticky;bottom:0}}`. For `#quizq.long` in landscape the `!important` rule already caps it at 16px. Also add `#quizcard{max-height:calc(100dvh - 24px);overflow:auto}`.
5. **P1. `game/ui/quiz.css` `.card`, `.ans`, `#quizcard`.** There are no narrow-width rules. At A, the card has 22px/24px padding, a 280px text column, an 18px stem and 17px answers. Four long answers plus a long stem run to roughly 2 to 3 screens of scroll. B is similar, a bit better. Fix:
   `@media (max-width:480px) and (min-height:521px){.card{padding:14px 14px 16px} #quizcard{gap:10px} #quizcard .stem{font-size:16px} #quizopts{gap:8px} .ans{font-size:15px;padding:9px 11px} .ans b{font-size:16px}}`
   Add `#quizopts{min-height:0}` and keep `.sheet{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}`.
6. **P1. `game/ui/hud.css` `.bar` and `#item` (`top:52px`, coarse `56px`).** At A, `.bar` does not wrap, but each child group has `flex-wrap:wrap`. The left group (Lap + Bagels, ~175px) and right group (Streak + Sound + Quit, ~230px) cannot both fit in 344px, so both groups wrap to 2 rows (~70px tall). The second row then sits under the centered `#item` or `#hud-items` (top:56px, ~96px wide, x 132-228). Fix:
   `@media (max-width:480px){.bar{align-items:flex-start} .bar>div{flex-wrap:nowrap!important;gap:4px!important} .pill{padding:4px 6px;letter-spacing:.08em} #snd{display:none}}`
   `@media (pointer:coarse){#item,#hud-items{top:64px}}`
   Or move Sound into the pause or menu on touch.
7. **P1. `game/ui/hud.css` `.hud-legend` is hidden only at `max-width:760px`.** C (844) and D (932) are above that, so the ~255px legend shows on top of Lap (~90px) and Bagels (~120px), while Streak, Sound and Quit take ~270px. That is ~740px of ~820px, so it can wrap to a second row and collide with `#item` at top:56px. Fix: `@media (pointer:coarse){.hud-legend{display:none}}`. The legend is keyboard-era help text.
8. **P1. `game/ui/hud.css` `#toast` (`top:14%`) and `#banner` (`top:28%`).** At A that is 90px for the toast, at B 118px, at C 55px, and at D 60px. `#item` and `#hud-items` span y 56-136, so the toast sits directly over the held item at all four sizes. The banner at 28% of 390px is 109px, again over the item at C, D. Fix: place the toast and banner clear of the item:
   `@media (pointer:coarse){#toast{top:calc(64px + 84px + 8px)} #banner{top:34%}}`
   and on landscape `@media (max-height:520px){#toast{top:auto;bottom:calc(92px + env(safe-area-inset-bottom));max-width:min(70vw,520px)} #banner{top:30%;font-size:clamp(24px,7vh,44px)}}`.
9. **P1. `game/ui/hud.css` `#touch` order `ITEM DRIFT BRAKE`, and `game/game.js` lines ~21-25.** DRIFT exists and maps to `DD.keys.drift` (same as Shift or Z), which is good. But it sits in the middle of three equal 64px buttons, and the right thumb must hold DRIFT while steering with the left thumb, so it needs the easiest reach. BRAKE is at the outer edge where an accidental press is likely (brake is an input to trail-brake drift per `drift.js`). Fix: order `BRAKE ITEM DRIFT` (DRIFT on the outer-right thumb position) and make DRIFT larger (see finding 1). In `index.html` change the right group to `<button data-k="brake">BRAKE</button><button data-k="item">ITEM</button><button data-k="drift">DRIFT</button>`. Also show the held state: `#touch button.on{background:var(--taxi);color:var(--asphalt)}` and toggle `.on` in the pointerdown, up and cancel handlers.
10. **P1. `game/ui/hud.css` `#quit` and `#snd`.** About 12px font with 6px padding gives a ~28px tap target, below the 44px recommendation. Quit sits at the top edge next to Sound and ends the race with one tap and no confirm. Fix: `@media (pointer:coarse){#quit,#snd{min-height:44px;padding:8px 14px}}` and in game.js make `#quit` require a second tap within 2s, or confirm. (If this pushes the bar taller, apply finding 6.)

## P2

11. **P2. `game/game.js` touch handlers.** `pointerleave` clears the key, so sliding a thumb from LEFT to RIGHT does not switch steering (touch pointers have implicit capture, so the thumb is still "on" the first button). There are no pressed styles. Fix: a single steering pad using `pointermove`, or call `b.setPointerCapture(e.pointerId)` and document it. Add `#touch button:active{background:var(--taxi);color:var(--asphalt)}`.
12. **P2. `game/ui/hud-item.css` and `game/ui/base.css` `.speedo`.** On coarse devices the speedo is at `top:96px;right:8px` with `min-width:108px` (x 244-352 at A). `#hud-items` is centered at top:56px and grows with item count (34/46px slots). With 3 or more slots at A it reaches x~245 and touches the speedo. Fix: `@media (pointer:coarse) and (max-width:400px){.speedo{top:auto;bottom:calc(84px + env(safe-area-inset-bottom));right:8px;min-width:92px} #hud #dd-drift{bottom:calc(84px + env(safe-area-inset-bottom))}}`. Re-check against `#bigpos` (left, bottom:92px, ~95px tall with the lap chip) at A.
13. **P2. `game/world.js` `DD.resize` and camera.** It listens only to `resize`. iOS Safari can report stale sizes after rotation, and the URL bar animation changes the height. Fix: `addEventListener('orientationchange',()=>setTimeout(DD.resize,250)); if(window.visualViewport) visualViewport.addEventListener('resize',DD.resize)`. Also `DD.camera` has a fixed vertical FOV of 62 (`vehicle.js:123`). At A and B (aspect ~0.56 and 0.46) that gives a very narrow horizontal view. Fix: in `vehicle.js` where `DD.fov` is applied, widen: `base * (DD.camera.aspect < 1 ? 1 + (1 - DD.camera.aspect) * 0.45 : 1)`. Consider a "rotate to landscape" hint for portrait.
14. **P2. `game/ui/hud.css` `#count` (`clamp(90px,22vw,220px)`, `padding-top:22vh`).** At D the glyph is ~205px on a 430px-tall viewport, covering the item and the top of the track. Fix: `font-size:clamp(70px,min(22vw,34vh),220px)`.
15. **P2. `game/ui/hud.css` `.ans:hover:not(:disabled){transform:translateX(3px)}`.** Hover is sticky on touch, so the tapped answer stays shifted. Fix: wrap in `@media (hover:hover){...}`. (Same for `.track:hover`, `.garage-card` hover in menu CSS.)

## P3

16. **P3. `game/index.html` `.keys` block.** The menu lists only keyboard controls. Add a touch line shown under `(pointer:coarse)` ("LEFT/RIGHT steer, DRIFT hop and hold, ITEM, BRAKE") and hide the `<kbd>` list there.
17. **P3. `game/ui/hud.css` `#intro` (`padding:0 0 9vh 6vw`) and `#item`/`#hud-items`.** No safe-area handling for the start overlay at C and D (left inset covers the track name). Fix: `padding-left:max(6vw,env(safe-area-inset-left))`. Also `#quizexit` is ~24px tall; add `@media (pointer:coarse){#quizexit{min-height:36px;padding:6px 12px}}`.

## What looked fine (from code)
- DRIFT button exists in markup and maps to the same key flag as Shift/Z; `#touch` is `pointer-events:none` with only the buttons active, and `touch-action:none` is set on the buttons.
- `body{overflow:hidden}` and `#cv` fixed to `inset:0`; multi-touch works because each button has its own pointer.
- `max-height:520px` rules exist for the quiz card (landscape C, D) and for quiz-explain.

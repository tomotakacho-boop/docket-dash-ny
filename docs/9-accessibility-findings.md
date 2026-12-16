# 9. Accessibility findings (WCAG 2.2 AA, code review only)

Reviewer: Claude UI squad, read-only pass. Scope: game/index.html, game/ui/*.css, game/ui/*.js, plus DOM-building parts of game/menu.js, game/race.js, game/game.js, game/vehicle.js.
Nothing was run in a browser: everything is established from source, and items marked "unverified in browser" need a manual check. Contrast ratios were computed with a small node script (WCAG relative-luminance formula) from the CSS custom properties in ui/base.css.

Totals: 22 findings. High 6, Med 9, Low 7.

Passes worth keeping: no animation flashes more than 3 times per second (ddflash is one 0.45 s shot, ddpulse one 0.22 s shot per tier change, both guarded by prefers-reduced-motion); quiz has no time limit; global `:focus-visible` ring exists; menu controls are real `<button>`s with aria-pressed; HUD numbers (mph, position, lap) are not live regions; `html lang` is set; reduced-motion is handled in nearly every ui/*.css animation; touch pad buttons are 64px.

Not wired in the current page (conditional findings, marked): ui/quiz-explain.js (DDUI.explain.render has no caller) and ui/garage.js (DDUI.garage.mount has no caller, no host element in index.html). ui/quiz.js is a separate adapter; the game actually uses the quiz flow in race.js (DD.present / DD.answer).

---

## HIGH

### H1. Quiz dialog never receives focus, focus is not restored, background is not inert
- Where: game/race.js `DD.present` (line ~58-63), `DD.resume`/`DD.endReview`; game/index.html `#quiz`.
- Problem: `#quiz` has role="dialog" aria-modal="true", but opening it only removes `.hidden`. Focus stays on the (now hidden) track button or the body, so keyboard and screen reader users are not placed in the dialog, and the dialog is not announced. When the quiz closes, focus is not returned. While open, Tab can still reach `#quit` and `#snd` in the HUD behind the modal (they have pointer-events:auto). (Unverified in browser, but no `.focus()` call exists on open.)
- Fix (race.js, inside `DD.present`, after `DD.show('#quiz', true)`):
```js
DD.quizOpener = document.activeElement;
const qc = DD.$('#quizcard'); qc.setAttribute('tabindex', '-1'); qc.focus({preventScroll: true});
['#hud', '#touch', '#menu'].forEach(s => { const n = DD.$(s); if (n) n.setAttribute('inert', ''); });
```
  And where the quiz is hidden (`DD.resume`, `DD.endReview`, and `cancel` in ui/quiz.js):
```js
['#hud', '#touch', '#menu'].forEach(s => { const n = DD.$(s); if (n) n.removeAttribute('inert'); });
const o = DD.quizOpener; if (o && o.isConnected && o.offsetParent !== null) o.focus(); else DD.$('#cv').focus && 0;
```
  Race state has no natural focus target, so give `<canvas id="cv" tabindex="-1">` and focus it on resume.

### H2. Menu text over the live 3D scene fails contrast on bright scenes
- Where: game/ui/menu-polish.css `#menu` background gradient (alpha .45 at top, .78 at 26%); `#menu h1 small` (muted), `#menu .how` (#d4d1c6), `#menu .scene`; base.css `#menu`.
- Problem: the menu is a translucent overlay over the WebGL track preview. Computed against the bright civpro sky (#bfe9ff): muted #a9adb8 = 1.63:1 at the top of the gradient, 2.54:1 at 60% alpha, 4.51:1 only at .78. Body copy #d4d1c6 is 2.40:1 at .45 and 3.73:1 at .6. Over white: muted 1.33:1. Dark scenes (crim, ny, mixed) are fine. Fails 1.4.3 on the lightest scenes (unverified in browser, depends on sky pixels behind each element).
- Fix (menu-polish.css): make the readable text sit on an opaque-enough panel instead of relying on the gradient.
```css
#menu .mast,#menu .keys,#menu .note{background:rgba(18,20,25,.88);padding:12px 16px;border-radius:3px}
#menu h1 small{color:var(--paper)}
#menu .how{color:var(--paper)}
```
  Or raise the whole gradient to start at .78: `linear-gradient(180deg,rgba(18,20,25,.78),rgba(18,20,25,.9) 26%,rgba(18,20,25,.95) 62%)`.

### H3. Focus ring is taxi yellow on the paper card (1.42:1)
- Where: base.css `:focus-visible{outline:3px solid var(--taxi)}`, applied to `.ans`, `#quizgo`, `.btn`, `#quizexit`, and `.card a` inside `.card` (paper #f3efe2).
- Problem: taxi #f6c433 against paper is 1.42:1. WCAG 1.4.11 / 2.4.11 / 2.4.13 need 3:1 for the indicator. The outline sits in the 2px offset gap, i.e. on paper, not on the green button. (Taxi on the green is 4.07:1 but is not what the ring touches.)
- Fix (quiz.css or base.css):
```css
.card :focus-visible{outline:3px solid var(--asphalt);outline-offset:3px;box-shadow:0 0 0 6px var(--taxi)}
```
  Asphalt on paper is 15:1. The taxi halo keeps the brand look.

### H4. Menu is rebuilt on every toggle, so focus is lost
- Where: game/menu.js `drawMenu` (the `#cc` and `#drivers` click handlers call `drawMenu()`, which does `ccBox.textContent=''` and recreates every button); also the `#study` MutationObserver and `toMenu()`.
- Problem: a keyboard user who presses Enter on "100 cc" or on a driver has the focused node destroyed. Focus drops to the body and they must Tab from the top again after every selection. Same after returning from a race or review (`toMenu`).
- Fix (menu.js): remember and restore focus by a stable key.
```js
function keep(fn){ const a = document.activeElement, key = a && (a.dataset.k || a.textContent); fn();
  if (key) { const n = [...document.querySelectorAll('#cc button,#drivers button,#tracks button,#daily button')].find(b => (b.dataset.k || b.textContent) === key); n && n.focus(); } }
```
  Set `b.dataset.k = 'cc' + c` / `'drv' + x.kind` / `'trk' + t.id` when creating each button, wrap the click handlers as `keep(drawMenu)`. Better: update `aria-pressed` and `.on` in place and only rebuild the track list when needed. In `toMenu`, finish with `DD.$('#tracks button')?.focus()`.

### H5. Right/wrong answer states fail text contrast; taxi letters on green fail
- Where: hud.css `.ans.right` (edge text #f3f1e7 on #12a15f = 2.95:1), `.ans.wrong` (on #e2532d = 3.37:1), `.ans b` (taxi on sign green = 4.07:1, 18px Bungee 400, not "large").
- Problem: 17px/600 text is below 4.5:1 in the two most important states of the quiz. Fails 1.4.3.
- Fix (hud.css):
```css
.ans.right{background:#0b6b42;box-shadow:0 0 0 2px #0b6b42}   /* edge text 6.4:1 */
.ans.wrong{background:#a63312;box-shadow:0 0 0 2px #a63312}   /* edge text 6.4:1 */
.ans b{color:#ffd45a}                                          /* on #0a6a45 = 5.2:1 */
```
  Verify with the same script after changing. Keep the line-through and the check/cross glyph so state is not colour-only (they are present).

### H6. Answer result is not announced; focus lands on the button only
- Where: game/race.js lines ~92-111 (`DD.answer`): sets `#quizhead`, `#quizwhy`, then `#quizgo.focus()`; game/index.html `#quizout`.
- Problem: a screen reader hears only "Back to the race, button". "Sustained." / "Overruled." and the rule text are in a non-live container that was `display:none` a moment ago, so they are not read. The A-D letter inside the answer button is overwritten with a bare check or cross, so a screen reader reads "check, <text>" with no "correct/your answer" wording. (Unverified in browser.)
- Fix: (a) index.html `<div id="quizout" class="hidden" role="group" aria-labelledby="quizhead" aria-describedby="quizwhy">` and keep focus on `#quizgo`, so SR reads group name and description on focus entry; or (b) add `aria-live="assertive"` to a visually hidden `<p id="quizsr" class="sr">` and write "Correct. <rule>" or "Incorrect. The right answer is C. <rule>" into it in `DD.answer`. (c) In the answer loop add `b.setAttribute('aria-label', (j===okI?'Correct answer ':j===i?'Your answer, incorrect ':'')+'ABCD'[j]+': '+text)`.
```css
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
```

---

## MED

### M7. Single-key shortcuts with no off switch or remap; Space is hijacked on HUD buttons
- Where: game/game.js keydown handler (A, D, S, W, Z, M, 1-4, A-B-C-D answers, Space, Shift).
- Problem: WCAG 2.1.4 (Level A) wants a way to turn off or remap single-character shortcuts. Voice-dictation users will fire A/B/C/D and an answer is irreversible (no confirm), and the quiz answer keys are active even when a button has focus. Also in `race` state `e.key === ' '` is `preventDefault`ed, so a keyboard user who tabbed to Quit or Sound cannot press them with Space (Enter still works; Firefox may also suppress the click).
- Fix: at the top of the handler `if (e.target && e.target.closest && e.target.closest('#quit,#snd,#quizgo,button:focus') && (e.key === ' ' || e.key === 'Enter')) return;`. Add a "Keyboard shortcuts" toggle (saved in `DD.save.keys`) and offer arrow-key navigation among `.ans` buttons plus Enter as the non-shortcut route; stop treating the letter keys as shortcuts when the toggle is off. Mention in the `.keys` legend.

### M8. Intro and countdown have no semantics, and focus is lost on race start
- Where: index.html `#intro`, `#count`; race.js `DD.startRace` / `DD.beginCount`.
- Problem: `#intro` is a click target (cursor:pointer div) with no role, no tabindex, no label. The previously clicked track button is hidden so focus is gone. Screen reader users get no cue that "press any key" is needed. `#count` (3-2-1) has no live region, so the start is silent. (Unverified in browser.)
- Fix: `<div id="intro" class="hidden" role="button" tabindex="0" aria-label="Start the race. Press any key or tap.">` and `DD.$('#intro').focus()` when shown; `<div id="count" class="hidden" role="timer" aria-live="off">` is not needed, instead announce once: `DD.banner('Get ready')` already uses role=status, so add a single "Go" status and keep the digits unannounced. Also add `aria-hidden="true"` to the digits to avoid chatter.

### M9. Results screen: no focus context, heading semantics removed
- Where: race.js ~160 (`DD.$('#again').focus()`); index.html `#results`; ui/results.js lines ~82-99.
- Problem: results appear and focus goes straight to "Race again" with no announcement of place/score. The per-rule `<h4>` gets `role="button"`, which removes its heading semantics (the report loses its outline), and an `aria-label` that overrides the content, hiding the topic chip text details and the rule text length. Toggle state is exposed (aria-expanded) which is good.
- Fix: `<section id="results" class="hidden" role="region" aria-labelledby="rplace">`; in race.js focus the summary first: `const s = DD.$('#rsum'); s.tabIndex = -1; s.focus();`, and give `#rsum` `aria-live="polite"`. In results.js replace role=button on the h4 with a real button inside the heading:
```js
const btn = document.createElement('button'); btn.type='button'; btn.className='dd-hbtn'; btn.setAttribute('aria-expanded','false');
btn.append(...h.childNodes); h.append(btn); /* move click/keydown handlers to btn, drop role/tabindex/aria-label */
```

### M10. Live regions on toast, banner and the item strip can chatter during a race
- Where: index.html `#toast role=status`, `#banner role=status`; ui/hud-item.js (`#hud-items` role=status aria-live=polite, rebuilt with `r.textContent = ''` on every change); race.js `DD.toast`/`DD.banner` (bagel, slipstream, mini-turbo, trick, lap, streak, incoming objection).
- Problem: HUD numbers are correctly silent, but toast + banner + item strip can each announce the same event ("Mini-turbo", "Nitro") within a second or two, and the strip re-announces the whole item list when it is rebuilt. A screen reader user driving at speed would hear a queue of stale messages. (Unverified in browser.)
- Fix: one polite channel only. Make toast and banner `aria-live="off"` (remove `role=status`), and add one visually hidden `<div id="sr-live" class="sr" aria-live="polite">` that `DD.toast` and `DD.banner` write to, limited to: lap changes, final lap, item won, item hit, finish. Throttle with `if (now - DD.srLast < 1500) return`. Drop `role=status`/`aria-live` from `#hud-items` (set `aria-hidden="true"` on the strip since the same info goes via the live channel).

### M11. Touch target sizes and fixed tiny HUD controls
- Where: hud.css `#quit,#snd` (font 12px, padding 6px 12px = about 29px tall); `#quizexit` (3px 9px padding, about 24px tall); `.pill`; base.css `.fact a`; `.drv`/`.cc`/`.track` meet 44-48px only in menu-polish.css.
- Problem: project target is 44px. `#quit`/`#snd` are the only way to leave or mute on a touch device and are about 29px; `#quizexit` is at the 24px minimum. 2.5.8 AA (24px) passes, but they miss the squad's 44px goal and sit near the drift buttons.
- Fix (hud.css):
```css
#quit,#snd,#quizexit{min-height:44px;min-width:44px;padding:10px 14px}
#touch button{min-width:64px;min-height:64px}
```

### M12. Reduced-motion gaps outside the CSS keyframes
- Where: game/vehicle.js line 9 (`#quizbar i` scaleX updated every frame, regardless of preference; ui/quiz.js hides the bar under reduce but the live path in race.js/vehicle.js does not); hud.css `.ans:hover:not(:disabled){transform:translateX(3px)}`; core.js `DD.REDUCE` is read once at load and not on change; camera FOV/bloom/speed-line effects other than shake and boost lines (vehicle.js 153/165 are guarded) not audited.
- Problem: the shrinking bar is moving content for reduce users; the bonus is already explained by the "Launch window" label. The REDUCE flag does not follow a mid-session OS change.
- Fix:
```css
@media (prefers-reduced-motion:reduce){.ans:hover:not(:disabled){transform:none}#quizbar{display:none!important}}
```
```js
DD.REDUCE = false; const mq = matchMedia('(prefers-reduced-motion: reduce)'); DD.REDUCE = mq.matches; mq.addEventListener('change', e => { DD.REDUCE = e.matches; });
```
  In vehicle.js line 9 guard the bar write: `if (!DD.REDUCE) DD.$('#quizbar i').style.transform = ...`. Also consider a Settings toggle for FOV kick and bloom (unverified in browser).

### M13. No way to pause the race
- Where: game/game.js keydown (only Escape in review mode), `DD.state` machine.
- Problem: the race runs in real time with no pause key and the only exit is Quit. People who need a break, or who use assistive tech with delayed input, cannot stop. Pausing is arguably exempt as essential motion (2.2.2), but a pause is the standard mitigation.
- Fix: in the keydown handler `if (e.key === 'Escape' || e.key === 'p') { DD.togglePause(); return; }`; `togglePause` sets `DD.state = 'paused'`, shows a role="dialog" with Resume and Quit buttons, focuses Resume, and restores the previous state. Also pause automatically on `visibilitychange` / `blur`.

### M14. Study panel: focus loss on date change and no semantics for the bars
- Where: game/ui/study.js `render` (the date input `change` handler calls `render(host)` which does `host.textContent = ''` and rebuilds the input); study.css `.st-fill` bars; menu-polish interplay (`#menu h2` style).
- Problem: choosing an exam date destroys the input, so focus is lost. The mastery bars carry the level only in width and amber/green/red fill (colour is backed up by the meta text, but the percentage is not exposed to assistive technology). Rows use `title` for the name, which is unreliable on touch and with screen readers.
- Fix (study.js): after render restore focus (`host.querySelector('input[type=date]').focus()` when the event came from it), or update only `.st-days` instead of re-rendering. Add to each bar: `bar.setAttribute('role','meter'); bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); bar.setAttribute('aria-valuenow', pct); bar.setAttribute('aria-label', name + ' memory strength');` and drop `row.title`. Add a text level word ("strong", "fair", "weak") next to `.st-meta` so colour is not the only cue.

### M15. Track cards read as one long, noisy name; trophy stars are glyph-only
- Where: game/menu.js `DD.TRACKS.forEach` (spans `no`, `nm`, `sub`, `held`, `troph` inside one button; trophies are `'★ '`/`'☆ '` plus label).
- Problem: the accessible name is "1 Civil Procedure Civil Procedure · Courthouse Square 3 of 20 rules held Not raced ☆ Podium ☆ Win ☆ 80% first try". Earned versus not earned is only the star glyph and a colour (taxi vs 0.75 opacity) which a screen reader announces as "white star" / "black star". The `no` number adds noise.
- Fix:
```js
b.setAttribute('aria-label', t.name + ', ' + t.subject + ', ' + t.place + '. ' + held + ' of ' + pool.length + ' rules held. ' + (DD.save.best[t.id] ? 'Best finish ' + DD.ord(DD.save.best[t.id]) : 'Not raced') + '. Trophies: ' + [['p','podium'],['w','win'],['a','80 percent first try']].map(([k,l]) => l + (tr[k] ? ' earned' : ' not yet')).join(', '));
```
  and mark the visual spans `aria-hidden="true"`. Keep the glyphs for sighted users.

---

## LOW

### L16. (Conditional, not wired) Explanation heading on paper fails contrast
- Where: ui/quiz-explain.css `.ddx-bad .ddx-head{color:var(--flag)}` (#e2532d on paper = 3.31:1, 22px Bungee weight 400 is not "large"); also `panel.setAttribute('aria-live','polite')` is set on a node inserted together with its content, which most screen readers do not announce.
- Fix: `.ddx-bad .ddx-head{color:#b23a17}` (5.20:1, same value already used for `#quizcard.bad h3`). Create the live region empty first, then fill it after a tick, or use `role="status"` on a persistent wrapper.

### L17. Intro hint text over bright canvas
- Where: hud.css `#intro small{color:var(--muted)}` over `linear-gradient(0deg,rgba(23,25,30,.78),transparent 48%)`.
- Problem: worst case 3.83:1 (13px) over a bright scene. Unverified in browser.
- Fix: `#intro small{color:var(--paper);text-shadow:0 1px 8px rgba(0,0,0,.8)}` and give `#intro` a minimum backing: `#intro div{background:rgba(23,25,30,.78);padding:12px 18px;border-radius:3px}`.

### L18. Pixel font sizes and many 10-12px labels
- Where: 23 declarations at 9-11px across ui/*.css (e.g. `.pill` 11px, `.hud-legend` 10px, `.speedo` 10px, `.chip` 10px, `.dd-ring small` 10px, `.ddx-label` 11px); body and most text sized in px.
- Problem: browser zoom works (px scales), but text-only zoom in Firefox and user default-size changes are ignored, and 10px uppercase tracking is hard to read. 1.4.4 passes for zoom; 1.4.12 text spacing is likely fine; menu and sheets scroll (`overflow-y:auto`), good. Unverified at 200%.
- Fix: set a floor of 12px (`.pill,.hud-legend,.speedo,.chip,.dd-topic,.dd-ring small{font-size:max(12px,.75rem)}`), convert key sizes to rem, and test the quiz card at 200% zoom on a 1280x720 viewport; the `@media (max-height:520px)` rules already shrink it with `!important`.

### L19. Canvas and WebGL-missing message semantics
- Where: index.html `<canvas id="cv" aria-label="Race track">`, `<p id="nogl">`.
- Problem: aria-label on a canvas with no role is ignored by some AT; `#nogl` is not announced when revealed.
- Fix: `<canvas id="cv" role="img" aria-label="3D race track view. The race is played with the keyboard or touch pad.">` and `<p id="nogl" class="hidden" role="alert">`.

### L20. External links open new tabs without warning
- Where: menu.js `.fact a` (target=_blank), race.js `#quizsrc`, ui/quiz-explain.js source link, results report links.
- Problem: no indication of a new tab, and in the quiz a source link click can leave the race frozen in a state the user must come back to.
- Fix: append `<span class="sr"> (opens in a new tab)</span>` to each, or set `aria-label` with the same suffix.

### L21. (Conditional, not wired) Garage radio group moves focus without selecting
- Where: ui/garage.js arrow keys call `pick(cur + d, false)` (focus only, commit on Enter/Space) while the container advertises role=radiogroup / role=radio.
- Problem: native radio convention is that arrow keys also select; screen readers announce "not checked" while the preview and store stay on the old livery. Also `aria-checked` is on `<button role=radio>` which is acceptable.
- Fix: call `pick(cur + d, true)` for arrows, or switch role to listbox/option semantics. Also give `.garage-card:hover` a reduced-motion guard (already present).

### L22. Disabled answers use opacity .45 over text that is still meant to be read
- Where: hud.css `.ans.dim{opacity:.45}`; the unchosen answers stay on screen after answering while the learner reads the explanation.
- Problem: edge text on sign green at .45 opacity over paper computes about 2.04:1. Disabled controls are exempt from 1.4.3, but these options are informational (the user compares the right answer to the others).
- Fix: `.ans.dim{opacity:1;filter:grayscale(.6) brightness(.85);background:#3d5a4d}` or keep opacity at .75 minimum.

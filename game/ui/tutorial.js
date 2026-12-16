/* Tutorial prompts (owner: Claude). Step machine driven by 'ddtutorial' window CustomEvents (see docs/18). Display only: never touches the race.
   API: DDUI.tutorial = { start(), stop(), skip(), isActive(), onFinish(fn) }. fn(result) gets 'done' or 'skipped'. Flag: localStorage 'docketdash.tour'. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.tour', HINT_MS = 12000, SKIP_MS = 25000;
  // Each step: text per sub-stage (sub 0, then optional sub 1), keys for keyboard users, touch hint text, idle hint.
  var STEPS = [
    { id: 'steer', t: ['Steer left and right.'], keys: [['←', '→'], ['A', 'D']], touch: 'Hold the left or right steer button.', hint: 'Hold left or right a little longer.' },
    { id: 'brake', t: ['Tap the brake.'], keys: [['↓', 'S']], touch: 'Press the brake button.', hint: 'Tap Down or S once.' },
    { id: 'drift', t: ['Hold Shift and turn to drift.', 'Now let go for a boost!'], keys: [['Shift', 'Z']], touch: 'Hold the drift button, then let go.', hint: 'Steer into the marked turn while drifting.' },
    { id: 'box', t: ['Drive through the docket box.', 'Answer with 1, 2, 3 or 4.'], keys: [['1', '2', '3', '4']], touch: 'Tap an answer.', hint: 'Aim for the glowing docket box.', wrong: 'Not quite. Have another go.' },
    { id: 'item', t: ['Press Space to use your item.'], keys: [['Space']], touch: 'Tap the item button.', hint: 'Your item is ready. Press Space.' },
    { id: 'lap', t: ['Finish one easy lap.'], keys: [], touch: '', hint: 'Just keep driving around the track.' }
  ];
  var st = { active: false, step: 0, sub: 0, done: false, box: null, ui: null, timers: [], cbs: [], touch: false, keyFn: null, mdFn: null, gotItem: false };

  function doc() { return root.document || null; }
  function el(tag, cls, text) { var e = doc().createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function store() { try { root.localStorage.setItem(KEY, '1'); } catch (e) {} }
  function detectTouch() {
    try { if ('ontouchstart' in root) return true; } catch (e) {}
    try { if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches) return true; } catch (e) {}
    return false;
  }
  function setT(fn, ms) { try { return root.setTimeout(fn, ms); } catch (e) { return null; } }
  function clearTimers() { st.timers.forEach(function (t) { try { root.clearTimeout(t); } catch (e) {} }); st.timers = []; }
  function listen(on) {
    var d = doc(); if (!d || !d.addEventListener) return;
    try {
      if (on) { st.keyFn = onKey; d.addEventListener('keydown', st.keyFn, true); }
      else if (st.keyFn) { d.removeEventListener('keydown', st.keyFn, true); st.keyFn = null; }
    } catch (e) {}
  }

  function build() {
    var u = {};
    u.box = el('div', 'dd-tut'); u.box.setAttribute('role', 'region'); u.box.setAttribute('aria-label', 'Tutorial');
    u.count = el('p', 'dd-tut-count');
    u.text = el('p', 'dd-tut-text'); u.text.setAttribute('aria-live', 'polite'); u.text.setAttribute('aria-atomic', 'true');
    u.keys = el('p', 'dd-tut-keys'); u.keys.setAttribute('aria-hidden', 'true');
    u.note = el('p', 'dd-tut-note'); u.note.setAttribute('aria-live', 'polite'); u.note.setAttribute('aria-atomic', 'true');
    u.dots = el('div', 'dd-tut-dots'); u.dots.setAttribute('aria-hidden', 'true');
    u.dotEls = STEPS.map(function () { var d = el('span', 'dd-tut-dot'); u.dots.appendChild(d); return d; });
    u.actions = el('div', 'dd-tut-actions');
    u.skipStep = el('button', 'dd-tut-btn dd-tut-skipstep', 'Skip step'); u.skipStep.type = 'button'; u.skipStep.hidden = true;
    u.skip = el('button', 'dd-tut-btn dd-tut-skip', 'Skip'); u.skip.type = 'button'; u.skip.setAttribute('aria-label', 'Skip tutorial');
    u.done = el('button', 'dd-tut-btn dd-tut-done', 'Start racing'); u.done.type = 'button'; u.done.hidden = true;
    u.skipStep.addEventListener('click', function () { if (st.active && !st.done) advance(); });
    u.skip.addEventListener('click', function () { skip(); });
    u.done.addEventListener('click', function () { finishCard(true); });
    [u.skipStep, u.skip, u.done].forEach(function (b) { b.addEventListener('mousedown', function (e) { if (e && e.preventDefault) e.preventDefault(); }); u.actions.appendChild(b); });
    [u.count, u.text, u.keys, u.note, u.dots, u.actions].forEach(function (n) { u.box.appendChild(n); });
    return u;
  }

  function kbd(label) { var k = el('kbd', 'dd-tut-key', label); return k; }
  function renderKeys() {
    var u = st.ui, s = STEPS[st.step];
    u.keys.textContent = '';
    if (st.touch) { u.keys.className = 'dd-tut-keys dd-tut-touch'; u.keys.textContent = s.touch || ''; return; }
    u.keys.className = 'dd-tut-keys';
    s.keys.forEach(function (grp, gi) {
      if (gi > 0) u.keys.appendChild(el('span', 'dd-tut-or', 'or'));
      grp.forEach(function (k) { u.keys.appendChild(kbd(k)); });
    });
  }
  function render() {
    var u = st.ui, s = STEPS[st.step];
    u.count.textContent = 'Step ' + (st.step + 1) + ' of ' + STEPS.length;
    u.text.textContent = s.t[Math.min(st.sub, s.t.length - 1)];
    u.note.textContent = '';
    u.skipStep.hidden = true;
    u.done.hidden = true; u.skip.hidden = false; u.dots.hidden = false; u.count.hidden = false; u.keys.hidden = false;
    u.dotEls.forEach(function (d, i) {
      d.className = 'dd-tut-dot' + (i < st.step ? ' past' : '') + (i === st.step ? ' on' : '');
      d.setAttribute('aria-current', i === st.step ? 'step' : 'false');
    });
    renderKeys();
    arm();
  }
  function arm() {
    clearTimers();
    var step = st.step, sub = st.sub;
    st.timers.push(setT(function () {
      if (!st.active || st.done || st.step !== step || st.sub !== sub) return;
      st.ui.note.textContent = (st.touch && STEPS[step].touch ? STEPS[step].touch + ' ' : '') + STEPS[step].hint;
    }, HINT_MS));
    st.timers.push(setT(function () {
      if (!st.active || st.done || st.step !== step || st.sub !== sub) return;
      st.ui.skipStep.hidden = false;
    }, SKIP_MS));
  }
  function advance() {
    if (st.step >= STEPS.length - 1) { showFinish(); return; }
    st.step++; st.sub = 0; render();
  }
  function showFinish() {
    var u = st.ui; st.done = true; clearTimers(); store();
    u.count.hidden = true; u.dots.hidden = true; u.keys.hidden = true; u.skip.hidden = true; u.skipStep.hidden = true;
    u.box.className = 'dd-tut dd-tut-finish';
    u.text.textContent = "You're ready";
    u.note.textContent = 'Nice driving. Time to race for real.';
    u.done.hidden = false;
  }
  function finishCard(fire) { if (st.active && st.done) close(fire ? 'done' : null); }

  function close(result) {
    var cbs = st.cbs.slice(), box = st.box;
    clearTimers(); listen(false);
    try { if (box && box.parentNode) box.parentNode.removeChild(box); } catch (e) {}
    st.active = false; st.done = false; st.box = null; st.ui = null; st.sub = 0; st.step = 0;
    if (result) cbs.forEach(function (f) { try { f(result); } catch (e) {} });
  }

  function onKey(e) {
    if (!st.active || !e) return;
    if (e.key === 'Escape' || e.key === 'Esc') { if (st.done) finishCard(true); else skip(); }
  }

  function onEvent(ev) {
    if (!st.active || st.done) return;
    var d = ev && ev.detail, type = d && d.type, s = STEPS[st.step];
    if (!type || !s) return;
    switch (s.id) {
      case 'steer': if (type === 'steer') advance(); break;
      case 'brake': if (type === 'brake') advance(); break;
      case 'drift':
        if (type === 'miniturbo') advance();
        else if (type === 'driftStart' && st.sub === 0) { st.sub = 1; render(); }
        break;
      case 'box':
        if (type === 'boxHit' && st.sub === 0) { st.sub = 1; render(); }
        else if (type === 'answered') {
          if (d.ok === true) advance();
          else if (d.ok === false) { st.sub = 1; st.ui.text.textContent = s.t[1]; st.ui.note.textContent = s.wrong; }
        }
        break;
      case 'item':
        if (type === 'itemUsed') advance();
        break;
      case 'lap':
        if (type === 'lap' || type === 'finish') showFinish();
        break;
    }
  }

  function start() {
    if (!doc() || !doc().body) return false;
    if (st.active) close(null);
    try { var D = root.DD; if (D && typeof D.startTutorial === 'function') D.startTutorial(); } catch (e) {}
    st.touch = detectTouch(); st.step = 0; st.sub = 0; st.done = false; st.active = true;
    st.ui = build(); st.box = st.ui.box;
    doc().body.appendChild(st.box);
    listen(true); render();
    return true;
  }
  function stop() { if (st.active) close(null); }
  function skip() { if (!st.active) return; store(); close('skipped'); }
  function isActive() { return st.active; }
  function onFinish(fn) { if (typeof fn === 'function') st.cbs.push(fn); }

  var api = { start: start, stop: stop, skip: skip, isActive: isActive, onFinish: onFinish, _steps: STEPS.length };
  root.DDUI = root.DDUI || {}; root.DDUI.tutorial = api;
  try { if (root.addEventListener) root.addEventListener('ddtutorial', onEvent); } catch (e) {}
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

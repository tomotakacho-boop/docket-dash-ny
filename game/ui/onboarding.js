/* First-run tour (owner: Claude). A 5-step modal card shown once from the menu. Display only: never reads or changes the race.
   API: DDUI.onboarding = { maybeStart(), start(), skip() }. Flag in localStorage 'docketdash.tour'. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.tour';
  var STEPS = [
    { h: 'Race and study', p: 'Docket Dash is a kart race that quizzes you on the New York bar exam. Drive fast, answer well, and learn as you go.' },
    { h: 'Steer and brake', p: 'Steer with the arrow keys or A and D. Brake with Down or S. The car accelerates by itself.' },
    { h: 'Drift for a boost', p: 'Hold Shift or Z in a turn to drift. Release to get a speed boost.' },
    { h: 'Docket boxes', p: 'A docket box asks a question. Answer with the keys 1, 2, 3 or 4 to earn an item. Wrong answers come back later. Use your item with Space.' },
    { h: 'Your progress', p: 'Your study panel and daily docket on the menu keep your progress. You can press H to hide the controls while you race.' }
  ];
  var st = { box: null, step: 0, prev: null, keyFn: null, btns: null };

  function store(op, v) { try { return op === 'get' ? root.localStorage.getItem(KEY) : root.localStorage.setItem(KEY, v); } catch (e) { return null; } }
  function doc() { return root.document || null; }
  function el(tag, cls, text) { var e = doc().createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function inMenu() { var D = root.DD; return !D || D.state === undefined || D.state === 'menu'; }
  function isOpen() { return !!st.box; }

  function focusables() { return st.btns ? [st.btns.skip, st.btns.back, st.btns.next].filter(function (b) { return !b.disabled; }) : []; }

  function render() {
    var s = STEPS[st.step], n = STEPS.length, b = st.btns;
    b.title.textContent = s.h; b.body.textContent = s.p;
    b.count.textContent = 'Step ' + (st.step + 1) + ' of ' + n;
    b.dots.forEach(function (d, i) { d.className = 'ob-dot' + (i === st.step ? ' on' : ''); if (i === st.step) d.setAttribute('aria-current', 'step'); else d.setAttribute('aria-current', 'false'); });
    b.back.disabled = st.step === 0;
    b.next.textContent = st.step === n - 1 ? 'Done' : 'Next';
    var a = doc().activeElement;
    if (!a || a === b.back && b.back.disabled || !st.box) b.next.focus();
  }

  function go(d) {
    if (!isOpen()) return;
    var i = st.step + d;
    if (i < 0) return;
    if (i >= STEPS.length) { close(); return; }
    st.step = i; render();
    if (st.btns.back.disabled && doc().activeElement === st.btns.back) st.btns.next.focus();
  }

  function onKey(e) {
    if (!isOpen()) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var a = doc().activeElement, i = f.indexOf(a);
      e.preventDefault && e.preventDefault();
      if (e.shiftKey) f[i <= 0 ? f.length - 1 : i - 1].focus();
      else f[i < 0 || i === f.length - 1 ? 0 : i + 1].focus();
    }
  }

  function close() {
    if (!isOpen()) return;
    var box = st.box, prev = st.prev;
    try { doc().removeEventListener('keydown', st.keyFn, true); } catch (e) {}
    try { if (box.parentNode) box.parentNode.removeChild(box); else if (doc().body) doc().body.removeChild(box); } catch (e) {}
    st.box = null; st.btns = null; st.keyFn = null; st.prev = null;
    store('set', '1');
    try { if (prev && prev.focus) prev.focus(); } catch (e) {}
  }

  function start() {
    try {
      if (!doc() || !doc().body || isOpen() || !inMenu()) return false;
      st.step = 0; st.prev = doc().activeElement || null;
      var box = el('div', 'ob-overlay'), card = el('div', 'ob-card');
      card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'ob-title');
      var count = el('p', 'ob-count'); count.setAttribute('aria-live', 'polite');
      var title = el('h2', 'ob-title'); title.id = 'ob-title';
      var body = el('p', 'ob-body'), dotsWrap = el('div', 'ob-dots'), dots = [];
      dotsWrap.setAttribute('aria-hidden', 'true');
      STEPS.forEach(function () { var d = el('span', 'ob-dot'); dots.push(d); dotsWrap.appendChild(d); });
      var row = el('div', 'ob-actions');
      var skip = el('button', 'ob-btn ob-skip', 'Skip'), back = el('button', 'ob-btn ob-back', 'Back'), next = el('button', 'ob-btn ob-next', 'Next');
      [skip, back, next].forEach(function (b) { b.type = 'button'; row.appendChild(b); });
      skip.addEventListener('click', function () { close(); });
      back.addEventListener('click', function () { go(-1); });
      next.addEventListener('click', function () { go(1); });
      [count, title, body, dotsWrap, row].forEach(function (c) { card.appendChild(c); });
      box.appendChild(card);
      st.btns = { title: title, body: body, count: count, dots: dots, skip: skip, back: back, next: next };
      st.box = box; st.keyFn = onKey;
      doc().body.appendChild(box);
      doc().addEventListener('keydown', st.keyFn, true);
      render(); next.focus();
      return true;
    } catch (e) { return false; }
  }

  function maybeStart() { try { if (store('get') === '1') return false; return start(); } catch (e) { return false; } }
  function skip() { close(); }

  var api = { maybeStart: maybeStart, start: start, skip: skip, isOpen: isOpen, steps: STEPS.length };
  root.DDUI = root.DDUI || {}; root.DDUI.onboarding = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

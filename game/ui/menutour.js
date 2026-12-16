/* Menu tour (owner: Claude). A spotlight walk through the main menu: exam packs, garage, drill and daily docket, profile, multiplayer, settings.
   API: DDUI.menutour = { start(), stop(), isActive(), maybeStart() }. Flag: localStorage 'docketdash.menutour'.
   maybeStart() runs once, after the driving tutorial ('docketdash.tour' set). Display only. DOM via createElement/textContent only. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.menutour', TOUR = 'docketdash.tour';
  /* labels: visible button text to look for, first visible one wins; a stop with no visible target is skipped silently. */
  var STOPS = [
    { labels: ['Play now'], h: 'Play now', p: 'Pick your exam, driver, class and track here, then race. Quiz boxes on the track teach you as you drive.' },
    { labels: ['Choose exam', 'Study'], h: 'Exam packs', p: 'Study opens Choose exam. Pick the bar exam or another pack. Each pack keeps its own progress.' },
    { labels: ['Garage', 'Customize'], h: 'Garage', p: 'Make the kart yours: body, paint, pattern, number, topper, trail and a nickname.' },
    { labels: ['Drill', 'Study'], h: 'Drill and Today’s Docket', p: 'Under Study, Drill is quick practice on your weak spots. Today’s Docket is one fresh daily challenge.' },
    { labels: ['Profile'], h: 'Profile', p: 'See your achievements and your daily streak. Come back every day to keep it going.' },
    { labels: ['Multiplayer', 'Play with friends', 'Quick Match'], h: 'Multiplayer', p: 'Share a 4-letter room code to race friends, or press Quick Match to join a race.' },
    { labels: ['Settings'], h: 'Settings', p: 'Accessibility options and music and sound live here. Set them up before you race.' }
  ];
  var st = { box: null, card: null, spot: null, stops: [], i: 0, prev: null, keyFn: null, rfn: null, b: null };

  function doc() { return root.document || null; }
  function el(tag, cls, text) { var e = doc().createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function lsGet(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k) { try { root.localStorage.setItem(k, '1'); } catch (e) {} }
  function isActive() { return !!st.box; }
  function inMenu() { var D = root.DD; return !D || D.state === undefined || D.state === 'menu'; }
  function tag(e) { return String(e.tagName || e.tag || '').toLowerCase(); }
  function kids(e) { return e && e.children ? Array.prototype.slice.call(e.children) : []; }
  function walk(n, f) { f(n); kids(n).forEach(function (c) { walk(c, f); }); }
  function visible(e) {
    for (var n = e; n; n = n.parentNode) if (n.hidden === true) return false;
    try { if (e.getBoundingClientRect) { var r = e.getBoundingClientRect(); if (r && r.width === 0 && r.height === 0) return false; } } catch (x) {}
    return true;
  }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function isBtn(e) { var t = tag(e); return t === 'button' || t === 'summary' || t === 'a' || (e.getAttribute && e.getAttribute('role') === 'button'); }
  function labelOf(e) {
    var k = kids(e).filter(function (c) { return /(^|\s)dh-label(\s|$)/.test(c.className || ''); });
    return norm(k.length ? k[0].textContent : e.textContent);
  }
  function find(labels) {
    var menu = doc().getElementById && doc().getElementById('menu'); if (!menu) return null;
    var btns = []; walk(menu, function (n) { if (n !== menu && isBtn(n) && !(n.className && /(^|\s)mt-/.test(n.className))) btns.push(n); });
    for (var i = 0; i < labels.length; i++) {
      var L = norm(labels[i]), j, b;
      for (j = 0; j < btns.length; j++) { b = btns[j]; if ((labelOf(b) === L || norm(b.textContent) === L) && visible(b)) return b; }
      for (j = 0; j < btns.length; j++) { b = btns[j]; if (norm(b.textContent).indexOf(L) === 0 && visible(b)) return b; }
    }
    return null;
  }
  function resolve() {
    var out = [];
    STOPS.forEach(function (s) { var t = null; try { t = find(s.labels); } catch (e) {} if (t) out.push({ h: s.h, p: s.p, target: t }); });
    return out;
  }

  function place() {
    try {
      if (!st.box) return; var s = st.stops[st.i], t = s.target, sp = st.spot, card = st.card, W = root.innerWidth || 0, H = root.innerHeight || 0;
      if (!t.getBoundingClientRect) { sp.style.display = 'none'; return; }
      var r = t.getBoundingClientRect(), pad = 6;
      sp.style.display = 'block';
      sp.style.left = Math.max(0, r.left - pad) + 'px'; sp.style.top = Math.max(0, r.top - pad) + 'px';
      sp.style.width = (r.width + pad * 2) + 'px'; sp.style.height = (r.height + pad * 2) + 'px';
      if (W > 600) {   /* wide screens: card beside the target; phones: CSS docks it to the bottom */
        var ch = card.offsetHeight || 220, cw = Math.min(380, W - 32), top = r.bottom + 16 + ch < H ? r.bottom + 16 : Math.max(16, r.top - 16 - ch);
        card.style.top = top + 'px'; card.style.bottom = 'auto'; card.style.width = cw + 'px';
        card.style.left = Math.max(16, Math.min(r.left, W - cw - 16)) + 'px';
      } else { card.style.top = ''; card.style.bottom = ''; card.style.left = ''; card.style.width = ''; }
    } catch (e) {}
  }
  function render() {
    var s = st.stops[st.i], n = st.stops.length, b = st.b;
    b.count.textContent = 'Stop ' + (st.i + 1) + ' of ' + n;
    b.title.textContent = s.h; b.body.textContent = s.p;
    b.dots.forEach(function (d, k) { d.className = 'mt-dot' + (k === st.i ? ' on' : ''); d.setAttribute('aria-current', k === st.i ? 'step' : 'false'); });
    b.back.disabled = st.i === 0; b.next.textContent = st.i === n - 1 ? 'Done' : 'Next';
    try { if (s.target.scrollIntoView) s.target.scrollIntoView({ block: 'center' }); } catch (e) {}
    place();
    try { if (!b.back.disabled || doc().activeElement === b.back) { if (doc().activeElement === b.back && b.back.disabled) b.next.focus(); } } catch (e) {}
  }
  function go(d) {
    if (!isActive()) return; var i = st.i + d;
    if (i < 0) return; if (i >= st.stops.length) { finish(); return; }
    st.i = i; render();
  }
  function focusables() { var b = st.b; return b ? [b.skip, b.back, b.next].filter(function (x) { return !x.disabled; }) : []; }
  function onKey(e) {
    if (!isActive()) return; var k = e.key;
    if (k === 'Escape' || k === 'Esc') { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation(); finish(); return; }
    if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation(); go(1); return; }
    if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation(); go(-1); return; }
    if (k === 'Tab') {
      var f = focusables(); if (!f.length) return; var a = doc().activeElement, i = f.indexOf(a);
      e.preventDefault && e.preventDefault();
      if (e.shiftKey) f[i <= 0 ? f.length - 1 : i - 1].focus(); else f[i < 0 || i === f.length - 1 ? 0 : i + 1].focus();
    }
  }
  function teardown() {
    if (!st.box) return false; var box = st.box, prev = st.prev;
    try { doc().removeEventListener('keydown', st.keyFn, true); } catch (e) {}
    try { if (root.removeEventListener) { root.removeEventListener('resize', st.rfn); root.removeEventListener('scroll', st.rfn, true); } } catch (e) {}
    try { if (box.parentNode) box.parentNode.removeChild(box); } catch (e) {}
    st.box = st.card = st.spot = st.b = st.keyFn = st.rfn = st.prev = null; st.stops = [];
    try { if (prev && prev.focus) prev.focus(); } catch (e) {}
    return true;
  }
  function finish() { if (teardown()) lsSet(KEY); }
  function stop() { teardown(); }

  function start() {
    try {
      if (!doc() || !doc().body || isActive() || !inMenu()) return false;
      if (root.DDUI && root.DDUI.tutorial && root.DDUI.tutorial.isActive && root.DDUI.tutorial.isActive()) return false;
      var stops = resolve(); if (!stops.length) return false;
      st.stops = stops; st.i = 0; st.prev = doc().activeElement || null;
      var box = el('div', 'mt-overlay'), spot = el('div', 'mt-spot'), card = el('div', 'mt-card');
      spot.setAttribute('aria-hidden', 'true');
      card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Menu tour');
      var count = el('p', 'mt-count'), title = el('h2', 'mt-title'), body = el('p', 'mt-body'), dw = el('div', 'mt-dots'), dots = [];
      body.setAttribute('aria-live', 'polite'); body.setAttribute('aria-atomic', 'true'); dw.setAttribute('aria-hidden', 'true');
      stops.forEach(function () { var d = el('span', 'mt-dot'); dots.push(d); dw.appendChild(d); });
      var row = el('div', 'mt-actions'), skip = el('button', 'mt-btn mt-skip', 'Skip'), back = el('button', 'mt-btn mt-back', 'Back'), next = el('button', 'mt-btn mt-next', 'Next');
      [skip, back, next].forEach(function (b) { b.type = 'button'; row.appendChild(b); });
      skip.addEventListener('click', finish); back.addEventListener('click', function () { go(-1); }); next.addEventListener('click', function () { go(1); });
      [count, title, body, dw, row].forEach(function (c) { card.appendChild(c); });
      box.appendChild(spot); box.appendChild(card);
      st.box = box; st.card = card; st.spot = spot; st.keyFn = onKey; st.rfn = place;
      st.b = { count: count, title: title, body: body, dots: dots, skip: skip, back: back, next: next };
      doc().body.appendChild(box); doc().addEventListener('keydown', st.keyFn, true);
      try { if (root.addEventListener) { root.addEventListener('resize', st.rfn); root.addEventListener('scroll', st.rfn, true); } } catch (e) {}
      render(); next.focus();
      return true;
    } catch (e) { teardown(); return false; }
  }
  function maybeStart() {
    try { if (lsGet(KEY) !== null || lsGet(TOUR) === null) return false; return start(); } catch (e) { return false; }
  }

  /* 'Tour the menu' button, appended to the home nav when it exists. */
  function addButton() {
    try {
      var d = doc(); if (!d || !d.getElementById) return;
      var nav = d.getElementById('home'); if (!nav || nav.__mtBtn) return;
      var b = el('button', 'dh-btn mt-open'); b.type = 'button';
      b.appendChild(el('span', 'dh-label', 'Tour the menu')); b.appendChild(el('span', 'dh-sub', 'A quick look around'));
      b.addEventListener('click', function () { start(); });
      nav.appendChild(b); nav.__mtBtn = b;
    } catch (e) {}
  }

  var api = { start: start, stop: stop, isActive: isActive, maybeStart: maybeStart, addButton: addButton, stops: STOPS.length };
  root.DDUI = root.DDUI || {}; root.DDUI.menutour = api;
  function init() {
    try {
      addButton();
      var T = root.DDUI.tutorial;
      if (T && T.onFinish) T.onFinish(function () { if (root.setTimeout) root.setTimeout(maybeStart, 600); });
      if (root.setTimeout) root.setTimeout(function () { addButton(); maybeStart(); }, 800);
    } catch (e) {}
  }
  if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init); else init(); }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

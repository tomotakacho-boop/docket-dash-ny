/* quiz-timer.js: fast-answer ring + 1-4 / A-D answer keys. Plain JS, no deps. */
(function () {
  'use strict';
  var root = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var DDUI = root.DDUI = root.DDUI || {};
  var DEFAULT_S = 15, ring = null, timer = 0, obs = null;
  var doc = root.document || null;

  /* pure helpers (exported for tests) */
  function parseFast(v) { var n = parseFloat(v); return (isFinite(n) && n > 0) ? Math.min(n, 120) : DEFAULT_S; }
  function keyIndex(key) {
    if (typeof key !== 'string' || key.length !== 1) return -1;
    var k = key.toLowerCase(), i = '1234'.indexOf(k);
    return i >= 0 ? i : 'abcd'.indexOf(k);
  }

  function $(s) { return doc ? doc.querySelector(s) : null; }
  function cardOpen() {
    var q = $('#quiz'), c = $('#quizcard');
    if (!q || !c) return false;
    if (q.classList.contains('hidden')) return false;
    return !(c.classList.contains('good') || c.classList.contains('bad'));
  }
  function ensureRing() {
    if (ring && ring.isConnected) return ring;
    var head = $('#quizcard .qhead'); if (!head) return null;
    ring = doc.createElement('span');
    ring.className = 'qt-ring qt-off';
    ring.setAttribute('role', 'img');
    ring.setAttribute('aria-label', 'Fast answer window. There is no time limit.');
    ring.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle class="qt-track" cx="11" cy="11" r="8"/><circle class="qt-arc" cx="11" cy="11" r="8"/></svg>';
    head.insertBefore(ring, head.querySelector('#quizexit') || null);
    return ring;
  }
  function stop() {
    clearTimeout(timer); timer = 0;
    if (ring) { ring.classList.remove('qt-run', 'qt-done'); ring.classList.add('qt-off'); }
  }
  function start(seconds) {
    var r = ensureRing(); if (!r) return;
    var s = parseFast(seconds);
    clearTimeout(timer);
    var bar = $('#quizbar');
    if (bar && bar.classList.contains('hidden')) { stop(); return; } /* review mode: no window */
    r.classList.remove('qt-off', 'qt-done', 'qt-run');
    r.style.setProperty('--qt-dur', s + 's');
    void r.offsetWidth; /* restart animation */
    r.classList.add('qt-run');
    timer = setTimeout(function () { r.classList.remove('qt-run'); r.classList.add('qt-done'); }, s * 1000);
  }

  function sync() {
    if (cardOpen()) {
      var c = $('#quizcard');
      if (!c.__qtOn) { c.__qtOn = true; start(c.getAttribute('data-fast')); }
    } else {
      var cc = $('#quizcard'); if (cc) cc.__qtOn = false;
      stop();
    }
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
    if (!cardOpen()) return;
    var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')) return;
    var i = keyIndex(e.key); if (i < 0) return;
    var b = doc.querySelectorAll('#quizopts .ans')[i];
    if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation();
    b.click();
  }

  function init() {
    if (!doc) return;
    var q = $('#quiz'), c = $('#quizcard');
    if (q && c && typeof MutationObserver !== 'undefined') {
      obs = new MutationObserver(sync);
      obs.observe(q, { attributes: true, attributeFilter: ['class'] });
      obs.observe(c, { attributes: true, attributeFilter: ['class', 'data-fast'] });
      sync();
    }
    doc.addEventListener('keydown', onKey, true);
  }

  DDUI.quizTimer = { start: start, stop: stop, _parseFast: parseFast, _keyIndex: keyIndex };
  if (doc) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init(); }
})();

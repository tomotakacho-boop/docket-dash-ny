/* ui/quiz.js - page-side quiz adapter: DD.ui.askQuestion(q, cb[, opts]) -> {cancel()}
   Reuses the static #quiz card in index.html (same ids/classes as game.js). Inert until called.
   q: BAR_DATA question {id, t, q (stem), a (right), d [3 wrong], why, src, url, x?}.
   cb({correct, ms, choice, text, correctIndex, quick, id}) fires when the player dismisses the explanation.
   opts: {tag, shuffle:false, onAnswer(result), quickMs, keys:false}. choice = index as displayed (A=0). */
(function (root) {
  'use strict';
  function create(win) {
    var doc = win.document;
    var active = null;
    function $(id) { return doc ? doc.getElementById(id) : null; }
    function vis(el, on) { if (el && el.classList) { if (on) el.classList.remove('hidden'); else el.classList.add('hidden'); } }
    function txt(el, s) { if (el) el.textContent = s; }
    function now() { return win.performance && win.performance.now ? win.performance.now() : Date.now(); }
    function reduced() { try { return !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
    function shuffle(a) { var r = a.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }

    function askQuestion(q, cb, opts) {
      opts = opts || {};
      if (active) active.cancel();
      var noop = { cancel: function () {} };
      if (!q || typeof q.q !== 'string' || typeof q.a !== 'string' || !Array.isArray(q.d)) return noop;
      var card = $('quizcard'), wrap = $('quiz'), opt = $('quizopts');
      if (!card || !wrap || !opt) return noop;
      var btns = Array.prototype.slice.call(opt.querySelectorAll('.ans'));
      var items = [{ text: q.a, ok: true }].concat(q.d.map(function (t) { return { text: t, ok: false }; }));
      if (opts.shuffle !== false) items = shuffle(items);
      items = items.slice(0, btns.length);
      var okI = -1; items.forEach(function (o, i) { if (o.ok) okI = i; });
      if (okI < 0) return noop;
      var quickMs = opts.quickMs || Math.round(10 + (q.q.length + q.a.length + q.d.join('').length) / 25) * 1000;
      var t0 = now(), done = false, dead = false, result = null, raf = 0;
      var bar = $('quizbar'), barI = bar && bar.firstElementChild, go = $('quizgo'), exitB = $('quizexit');

      txt($('quiztag'), opts.tag || (q.t ? String(q.t) : 'Question'));
      txt($('quizq'), q.q); var qe = $('quizq'); if (qe) qe.className = q.q.length > 180 ? 'long' : '';
      btns.forEach(function (b, i) {
        b.className = 'ans'; b.disabled = false;
        if (b.firstElementChild) b.firstElementChild.textContent = 'ABCD'[i];
        if (b.lastElementChild) b.lastElementChild.textContent = items[i] ? items[i].text : '';
        vis(b, !!items[i]);
      });
      card.className = 'card ask';
      vis($('quizout'), false); vis(exitB, false); vis($('toast'), false);
      var showBar = !reduced();
      vis($('quizbonus'), true); vis(bar, showBar);
      if (barI && barI.style) barI.style.transform = 'scaleX(1)';
      vis(wrap, true); wrap.scrollTop = 0;

      function tick() {
        if (done || dead) return;
        var f = Math.max(0, 1 - (now() - t0) / quickMs);
        if (barI && barI.style) barI.style.transform = 'scaleX(' + f + ')';
        if (f <= 0) vis($('quizbonus'), false); else if (win.requestAnimationFrame) raf = win.requestAnimationFrame(tick);
      }
      if (showBar && win.requestAnimationFrame) raf = win.requestAnimationFrame(tick);

      var handlers = [];
      function on(el, ev, fn, cap) { if (el && el.addEventListener) { el.addEventListener(ev, fn, cap); handlers.push([el, ev, fn, cap]); } }
      function cleanup() {
        dead = true;
        if (raf && win.cancelAnimationFrame) win.cancelAnimationFrame(raf);
        handlers.forEach(function (h) { h[0].removeEventListener(h[1], h[2], h[3]); }); handlers = [];
        if (active === handle) active = null;
      }
      function answer(i) {
        if (done || dead || !items[i]) return;
        done = true;
        var ms = Math.max(0, Math.round(now() - t0)), ok = i === okI;
        result = { correct: ok, ms: ms, choice: i, text: items[i].text, correctIndex: okI, quick: ms <= quickMs, id: q.id };
        btns.forEach(function (b, j) {
          b.disabled = true; b.classList.add(j === okI ? 'right' : j === i ? 'wrong' : 'dim');
          if (b.firstElementChild) b.firstElementChild.textContent = j === okI ? '✓' : j === i ? '✗' : 'ABCD'[j];
        });
        txt($('quizhead'), ok ? 'Sustained.' : 'Overruled. Read the rule below.');
        txt($('quizwhy'), q.why || '');
        var xi = q.d.indexOf(items[i].text), xe = $('quizx'), show = !ok && !!q.x && xi >= 0;
        vis(xe, show); if (show) txt(xe, 'Your answer: ' + q.x[xi]);
        var a = $('quizsrc'); if (a) { a.textContent = q.src || ''; if (q.url) a.href = q.url; }
        card.className = 'card ' + (ok ? 'good' : 'bad');
        vis($('quizbonus'), false); vis(bar, false); vis($('quizout'), true);
        txt(go, 'Back to the race'); if (go && go.focus) go.focus();
        if (typeof opts.onAnswer === 'function') { try { opts.onAnswer(result); } catch (e) {} }
      }
      function finish() {
        if (!done || dead) return;
        vis(wrap, false); cleanup();
        if (typeof cb === 'function') cb(result);
      }
      btns.forEach(function (b, i) { on(b, 'click', function () { answer(i); }); });
      on(go, 'click', finish);
      if (opts.keys !== false) {
        on(win, 'keydown', function (e) {
          var k = String(e.key || '').toLowerCase();
          if (!done) {
            var i = '1234'.indexOf(k) >= 0 && k.length === 1 ? '1234'.indexOf(k) : (k.length === 1 ? 'abcd'.indexOf(k) : -1);
            if (i >= 0) { if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); answer(i); }
          } else if (k === 'enter' || k === ' ') {
            if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); finish();
          }
        }, true);
      }
      var handle = {
        cancel: function () { if (dead) return; vis(wrap, false); cleanup(); }
      };
      active = handle;
      return handle;
    }
    return askQuestion;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { create: create };
  try {
    if (root && root.document) {
      root.DD = root.DD || {}; root.DD.ui = root.DD.ui || {};
      root.DD.ui.askQuestion = create(root);
    }
  } catch (e) {}
})(typeof window !== 'undefined' ? window : this);

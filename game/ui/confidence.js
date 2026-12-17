/* ui/confidence.js - 'Sure' / 'Guessing' buttons after an answer. Plain JS, no deps, textContent only.
   Observes #quiz / #quizcard (class changes) and never edits quiz.js. Keys S and G only (never 1-4). Default 'sure' after 3 s,
   on Space/Enter dismissal, or when the card closes. Never blocks the race.
   API: DDUI.confidence = {attach, setEnabled, isEnabled, setQid, take, last, onChoose}.
   last = {qid, conf:'sure'|'guess', ok}. Engine: DDSRS.review(card, grade, day, {conf: DDUI.confidence.take(result.id)}). */
(function (root) {
  'use strict';
  var KEY = 'docketdash.confidence', DELAY = 3000;
  function create(win, o) {
    o = o || {};
    var doc = win.document, st = o.setTimeout || (win.setTimeout && win.setTimeout.bind(win)) || setTimeout, ct = o.clearTimeout || (win.clearTimeout && win.clearTimeout.bind(win)) || clearTimeout;
    var api = { last: null }, enabled = null, pending = false, timer = 0, qid = null, row = null, obs = null, listeners = [], attached = false, ok = false;
    function $(id) { return doc ? doc.getElementById(id) : null; }
    function store(get, v) { try { var s = win.localStorage; if (!s) return null; if (get) return s.getItem(KEY); s.setItem(KEY, v); } catch (e) {} return null; }
    function isEnabled() { if (enabled === null) enabled = store(true) !== '0'; return enabled; }
    function setEnabled(on) { enabled = !!on; store(false, enabled ? '1' : '0'); if (!enabled) { hide(); pending = false; } return enabled; }
    function has(el, c) { return !!(el && el.classList && el.classList.contains(c)); }
    function hide() { if (timer) { ct(timer); timer = 0; } if (row && row.classList) row.classList.add('hidden'); }
    function commit(conf) {
      if (!pending) return;
      pending = false; hide();
      api.last = { qid: qid, conf: conf === 'guess' ? 'guess' : 'sure', ok: ok };
      listeners.slice().forEach(function (f) { try { f(api.last); } catch (e) {} });
    }
    function build(card) {
      if (row && row.parentNode) return row;
      row = doc.createElement('div'); row.className = 'dd-conf hidden'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'How sure were you?');
      [['sure', 'Sure', 'S'], ['guess', 'Guessing', 'G']].forEach(function (d) {
        var b = doc.createElement('button'); b.type = 'button'; b.className = 'dd-conf-btn dd-conf-' + d[0];
        b.setAttribute('aria-label', d[1] + ' (key ' + d[2] + ')');
        var k = doc.createElement('b'); k.textContent = d[2]; var t = doc.createElement('span'); t.textContent = d[1];
        b.appendChild(k); b.appendChild(t);
        b.addEventListener('click', function () { commit(d[0]); });
        row.appendChild(b);
      });
      var out = $('quizout'), go = $('quizgo');
      if (out && out.insertBefore) out.insertBefore(row, go && go.parentNode === out ? go : null);
      else if (card && card.appendChild) card.appendChild(row);
      return row;
    }
    function sync() {
      var wrap = $('quiz'), card = $('quizcard');
      if (!wrap || !card) return;
      var answered = has(card, 'good') || has(card, 'bad');
      if (has(wrap, 'hidden')) { if (pending) commit('sure'); card.__ddDone = false; return; }          /* dismissed: default Sure */
      if (!answered) { card.__ddDone = false; if (pending) { pending = false; hide(); } var a = card.getAttribute && card.getAttribute('data-qid'); if (a) qid = a; return; }   /* new question */
      if (pending || card.__ddDone || !isEnabled()) return;
      card.__ddDone = true; ok = has(card, 'good'); pending = true;
      if (card.getAttribute && card.getAttribute('data-qid')) qid = card.getAttribute('data-qid');
      build(card); row.classList.remove('hidden');
      timer = st(function () { timer = 0; commit('sure'); }, DELAY);
    }
    function onKey(e) {
      if (!pending || !e || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')) return;
      var k = String(e.key || '').toLowerCase();
      if (k === 's') commit('sure'); else if (k === 'g') commit('guess');
    }
    function attach() {
      if (attached || !doc) return api; var wrap = $('quiz'), card = $('quizcard'); if (!wrap || !card) return api;
      attached = true;
      function run() { sync(); }
      var MO = o.MutationObserver || win.MutationObserver;
      if (MO) { obs = new MO(run); obs.observe(wrap, { attributes: true, attributeFilter: ['class'] }); obs.observe(card, { attributes: true, attributeFilter: ['class', 'data-qid'] }); }
      win.addEventListener('keydown', onKey, false);
      run(); return api;
    }
    function setQid(id) { qid = (id === undefined || id === null) ? null : id; if (api.last && api.last.qid === null) api.last.qid = qid; }
    /* Synchronous read for the engine at answer time: flushes a pending choice as 'sure', returns 'sure'|'guess'|null (null = off or nothing recorded). */
    function take(id) {
      if (!isEnabled()) return null;
      if (pending) { if (id !== undefined && id !== null) qid = id; commit('sure'); }
      var l = api.last; if (!l) return null;
      if (id !== undefined && id !== null && l.qid !== null && l.qid !== id) return null;
      api.last = null; return l.conf;
    }
    api.attach = attach; api.setEnabled = setEnabled; api.isEnabled = isEnabled; api.setQid = setQid; api.take = take;
    api.onChoose = function (f) { if (typeof f === 'function') listeners.push(f); };
    api._sync = sync; api.DELAY = DELAY;
    return api;
  }
  var out = { create: create, KEY: KEY };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  try {
    if (root && root.document) {
      var DDUI = root.DDUI = root.DDUI || {}, inst = create(root); DDUI.confidence = inst;
      var go = function () { try { inst.attach(); } catch (e) {} };
      if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', go); else go();
    }
  } catch (e) {}
})(typeof window !== 'undefined' ? window : this);

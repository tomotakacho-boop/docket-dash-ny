/* Drill mode. Study WITHOUT racing: DDSRS-scheduled flashcards, keys 1-4.
   Uses the active pack's question bank and save key; bar-NY remains docketdash.v1.
   start(opts): {subjects:[ids], n:10|20|40, timer:0|20|40 (seconds), ids:[question ids] (overrides the pool, used by "Drill missed only")}. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.v1', EXAM = 'docketdash.exam';
  var NAMES = { civpro: 'Civil Procedure', conlaw: 'Constitutional Law', contracts: 'Contracts', crim: 'Criminal Law', evidence: 'Evidence', property: 'Real Property', torts: 'Torts', ny: 'New York distinctions' };
  var SUBJECTS = ['civpro', 'conlaw', 'contracts', 'crim', 'evidence', 'property', 'torts', 'ny'];
  var LENGTHS = [10, 20, 40], TIMERS = [0, 20, 40];
  var host = null, S = null, keyOn = false, timerId = 0, last = null;

  function dayNow() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); }
  function now() { return Date.now(); }
  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function questionsNow() {
    var dd = root.DD, data = dd && dd.D;
    if (data && Array.isArray(data.questions)) return data.questions;
    return root.BAR_DATA && Array.isArray(root.BAR_DATA.questions) ? root.BAR_DATA.questions : [];
  }
  function packId() {
    try { if (root.DD && typeof root.DD.packId === 'function') return root.DD.packId() || 'bar-ny'; } catch (e) {}
    try { var p = root.DDPacks && root.DDPacks.active && root.DDPacks.active(); if (p && p.id) return p.id; } catch (e) {}
    return 'bar-ny';
  }
  function saveKey() { return root.DD && root.DD.KEY || KEY; }
  function examKey() { try { if (root.DD && typeof root.DD.packKey === 'function') return root.DD.packKey('exam'); } catch (e) {} return EXAM; }
  function activeSubjects() {
    var id = packId();
    try {
      var p = root.DDPacks && root.DDPacks.active && root.DDPacks.active();
      if (id !== 'bar-ny' && p && Array.isArray(p.subjects) && p.subjects.length) return p.subjects.map(function (s) { return s.id; });
      if (id !== 'bar-ny') {
        var seen = {}, out = [];
        questionsNow().forEach(function (q) { if (q && q.t && !seen[q.t]) { seen[q.t] = 1; out.push(q.t); } });
        if (out.length) return out;
      }
    } catch (e) {}
    return SUBJECTS.slice();
  }
  function subjectName(id) {
    try { var p = root.DDPacks && root.DDPacks.active && root.DDPacks.active(); var s = p && p.subjects && p.subjects.find(function (x) { return x.id === id; }); if (s) return s.label; } catch (e) {}
    return NAMES[id] || id || '';
  }
  function readSave() { try { var s = JSON.parse(root.localStorage.getItem(saveKey()) || 'null'); return (s && typeof s === 'object') ? s : {}; } catch (e) { return {}; } }
  function readExam() { try { var v = root.localStorage.getItem(examKey()); var d = v ? Math.floor(Date.parse(v + 'T00:00:00Z') / 864e5) : NaN; return isFinite(d) ? d : undefined; } catch (e) { return undefined; } }
  function shuffle(a) { var r = a.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  function reduced() { try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function byId() { var m = {}; questionsNow().forEach(function (q) { m[q.id] = q; }); return m; }
  function getHost() { return host || (root.document && root.document.getElementById('drill')); }
  function clearTimer() { if (timerId) { root.clearInterval(timerId); timerId = 0; } }

  /* Read-modify-write one question record. Keeps every other field of the save. */
  function persist(id, ok, ms) {
    try {
      var save = readSave(); save.q = save.q || {};
      var s = save.q[id] || { s: 0, c: 0, w: false };
      var timerMs = S.timer * 1000, grade = ok ? ((timerMs && ms < 0.4 * timerMs) ? 'easy' : 'good') : 'again';
      var ex = readExam(), next = root.DDSRS.review(root.DDSRS.migrate(s), grade, S.day, ex !== undefined ? { examDay: ex } : {});
      var seen = (s.s || 0) + 1, correct = (s.c || 0) + (ok ? 1 : 0);
      Object.assign(s, next); s.s = seen; s.c = correct; s.w = !ok; s.m = next.reps || 0;
      save.q[id] = s;
      root.localStorage.setItem(saveKey(), JSON.stringify(save));
      if (root.DD && root.DD.KEY === saveKey()) root.DD.save = save;
      return s;
    } catch (e) { return null; }
  }

  /* ---------- setup screen ---------- */
  function render(h) {
    var d = root.document; host = h || getHost(); if (!host || !d) return;
    stop(true);
    host.textContent = ''; host.className = 'dd-drill';
    var card = el('div', 'dr-card');
    card.appendChild(el('h2', 'dr-title', 'Drill mode'));
    card.appendChild(el('p', 'dr-sub', 'Study without racing. Keys 1 to 4 pick an answer.'));
    var fs = el('fieldset', 'dr-set'); fs.appendChild(el('legend', '', 'Subjects'));
    var subjects = activeSubjects(), defaults = last && last.subjects || subjects;
    var boxes = subjects.map(function (id) {
      var lab = el('label', 'dr-opt'), cb = el('input'); cb.type = 'checkbox'; cb.value = id; cb.checked = defaults.indexOf(id) >= 0;
      lab.appendChild(cb); lab.appendChild(el('span', '', subjectName(id))); fs.appendChild(lab); return cb;
    });
    card.appendChild(fs);
    function radios(title, name, vals, cur, fmt) {
      var f = el('fieldset', 'dr-set dr-row'); f.appendChild(el('legend', '', title));
      var rs = vals.map(function (v) {
        var lab = el('label', 'dr-opt'), r = el('input'); r.type = 'radio'; r.name = 'dr-' + name; r.value = String(v); r.checked = v === cur;
        lab.appendChild(r); lab.appendChild(el('span', '', fmt(v))); f.appendChild(lab); return r;
      });
      card.appendChild(f); return function () { var v = 0; rs.forEach(function (r) { if (r.checked) v = Number(r.value); }); return v; };
    }
    var getN = radios('Questions', 'n', LENGTHS, last && last.n || 10, String);
    var getT = radios('Timer', 't', TIMERS, last && last.timer || 0, function (v) { return v ? v + ' s' : 'Off'; });
    var msg = el('p', 'dr-msg'); msg.setAttribute('aria-live', 'polite'); card.appendChild(msg);
    var go = el('button', 'dr-btn dr-primary', 'Start drill'); go.type = 'button';
    go.addEventListener('click', function () {
      var subs = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
      if (!subs.length) { msg.textContent = 'Pick at least one subject.'; return; }
      start({ subjects: subs, n: getN(), timer: getT() });
    });
    card.appendChild(go); host.appendChild(card);
  }

  /* ---------- session ---------- */
  function start(opts) {
    opts = opts || {}; var d = root.document, h = getHost();
    if (!h || !d || !root.DDSRS || !questionsNow().length) return false;
    host = h; stop(true);
    var subs = (opts.subjects && opts.subjects.length) ? opts.subjects : activeSubjects(), n = LENGTHS.indexOf(opts.n) >= 0 || opts.ids ? opts.n : 10, timer = TIMERS.indexOf(opts.timer) >= 0 ? opts.timer : 0;
    var all = questionsNow(), map = byId(), day = dayNow(), ids;
    if (opts.ids && opts.ids.length) ids = opts.ids.filter(function (i) { return map[i]; });
    else {
      var pool = all.filter(function (q) { return subs.indexOf(q.t) >= 0; }), saves = readSave().q || {};
      ids = root.DDSRS.buildSession(pool, saves, day, n, { curve: true });
    }
    if (!ids.length) { render(host); return false; }
    last = { subjects: subs.slice(), n: LENGTHS.indexOf(n) >= 0 ? n : (last && last.n || 10), timer: timer, daily: !!opts.daily };
    S = { queue: ids.slice(), total: ids.length, pos: 0, timer: timer, day: day, packId: packId(), map: map, phase: 'idle', first: {}, answers: 0, ok: 0, firstOk: 0, ms: 0, missed: [], cur: null };
    try { if (root.DDProgress && root.DDProgress.checkIn) root.DDProgress.checkIn(Math.floor(Date.now() / 864e5));   /* streak uses the UTC day, same as the daily challenge */ } catch (e) {}
    if (!keyOn && root.addEventListener) { root.addEventListener('keydown', onKey, true); keyOn = true; }
    next(); return true;
  }

  function stop(keepHost) {
    clearTimer();
    if (keyOn && root.removeEventListener) { root.removeEventListener('keydown', onKey, true); keyOn = false; }
    S = null;
    if (!keepHost && host) host.textContent = '';
  }

  function next() {
    if (!S) return;
    if (S.pos >= S.queue.length) return summary();
    var q = S.map[S.queue[S.pos]]; if (!q) { S.pos++; return next(); }
    var items = shuffle([{ text: q.a, ok: true }].concat((q.d || []).map(function (t) { return { text: t, ok: false }; })).slice(0, 4));
    S.cur = { q: q, items: items, t0: now(), done: false, btns: [] }; S.phase = 'question';
    host.textContent = ''; host.className = 'dd-drill';
    var card = el('div', 'dr-card dr-q');
    var top = el('div', 'dr-top');
    top.appendChild(el('span', 'dr-count', 'Question ' + Math.min(S.pos + 1, S.queue.length) + ' of ' + S.queue.length));
    top.appendChild(el('span', 'dr-tag', subjectName(q.t)));
    card.appendChild(top);
    var bar = null;
    if (S.timer) { bar = el('div', 'dr-bar'); var fill = el('i'); bar.appendChild(fill); card.appendChild(bar); S.cur.fill = fill; }
    var stem = el('p', 'dr-stem' + (q.q.length > 180 ? ' long' : ''), q.q); stem.id = 'dr-stem'; card.appendChild(stem);
    var list = el('div', 'dr-opts'); list.setAttribute('role', 'group'); list.setAttribute('aria-labelledby', 'dr-stem');
    items.forEach(function (it, i) {
      var b = el('button', 'dr-ans'); b.type = 'button';
      b.appendChild(el('b', '', String(i + 1))); b.appendChild(el('span', '', it.text));
      b.addEventListener('click', function () { answer(i); });
      S.cur.btns.push(b); list.appendChild(b);
    });
    card.appendChild(list);
    var fb = el('div', 'dr-fb'); fb.setAttribute('aria-live', 'polite'); fb.setAttribute('role', 'status'); card.appendChild(fb); S.cur.fb = fb;
    var foot = el('div', 'dr-foot'), quit = el('button', 'dr-btn', 'Quit drill'); quit.type = 'button';
    quit.addEventListener('click', function () { render(host); });
    foot.appendChild(quit); foot.appendChild(el('span', 'dr-hint', 'Keys 1-4 answer. Enter or Space for next.')); card.appendChild(foot);
    host.appendChild(card);
    if (S.timer) {
      var limit = S.timer * 1000, anim = !reduced();
      timerId = root.setInterval(function () {
        if (!S || !S.cur || S.cur.done) return clearTimer();
        var left = limit - (now() - S.cur.t0);
        if (anim && S.cur.fill && S.cur.fill.style) S.cur.fill.style.transform = 'scaleX(' + Math.max(0, left / limit) + ')';
        if (left <= 0) answer(-1);
      }, 100);
    }
  }

  function answer(i) {
    if (!S || S.phase !== 'question' || !S.cur || S.cur.done) return;
    var c = S.cur, q = c.q; if (i >= 0 && !c.items[i]) return;
    c.done = true; S.phase = 'feedback'; clearTimer();
    var limitMs = S.timer * 1000, ms = Math.min(now() - c.t0, limitMs || Infinity), ok = i >= 0 && c.items[i].ok;
    var okI = -1; c.items.forEach(function (it, j) { if (it.ok) okI = j; });
    S.answers++; S.ms += ms; if (ok) S.ok++;
    var firstTry = !S.first[q.id];
    if (firstTry) { S.first[q.id] = ok ? 'ok' : 'miss'; if (ok) S.firstOk++; else S.missed.push(q.id); S.firstMs = (S.firstMs || 0) + ms; }
    var rec = persist(q.id, ok, ms);
    try { if (root.DDProgress && root.DDProgress.recordAnswer) root.DDProgress.recordAnswer(ok); } catch (e) {}
    /* relearning: a wrong answer comes back 3 questions later; again after 8 if right once; done after two right in a row */
    var off = rec ? root.DDSRS.rematchOffset(rec) : (ok ? null : 3);
    if (off) S.queue.splice(Math.min(S.queue.length, S.pos + off), 0, q.id);
    c.btns.forEach(function (b, j) {
      b.disabled = true; b.classList.add(j === okI ? 'right' : j === i ? 'wrong' : 'dim');
      b.firstChild.textContent = j === okI ? '✓' : j === i ? '✗' : String(j + 1);
    });
    var fb = c.fb; fb.textContent = ''; fb.className = 'dr-fb ' + (i < 0 ? 'bad' : ok ? 'good' : 'bad');
    fb.appendChild(el('p', 'dr-head', i < 0 ? 'Time. The answer is ' + (okI + 1) + '.' : ok ? 'Correct.' : 'Incorrect. The answer is ' + (okI + 1) + '.'));
    if (q.why) fb.appendChild(el('p', 'dr-why', q.why));
    var xi = i >= 0 ? (q.d || []).indexOf(c.items[i].text) : -1;
    if (!ok && q.x && xi >= 0 && q.x[xi]) fb.appendChild(el('p', 'dr-x', 'Your answer: ' + q.x[xi]));
    if (q.src) { var a = el('p', 'dr-src', q.src); fb.appendChild(a); }
    var nb = el('button', 'dr-btn dr-primary', S.pos + 1 >= S.queue.length ? 'Finish' : 'Next'); nb.type = 'button';
    nb.addEventListener('click', advance); fb.appendChild(nb); c.nb = nb;
    if (nb.focus) nb.focus();
  }

  function advance() { if (!S || S.phase !== 'feedback') return; S.pos++; S.phase = 'idle'; next(); }

  function onKey(e) {
    if (!S || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = String(e.key || '');
    if (S.phase === 'question') {
      var i = k.length === 1 ? '1234'.indexOf(k) : -1;
      if (i >= 0) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); answer(i); }
    } else if (S.phase === 'feedback' && (k === 'Enter' || k === ' ') && !(e.target && e.target.tagName === 'BUTTON')) {
      if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); advance();
    }
  }

  function summary() {
    clearTimer(); S.phase = 'summary';
    var total = Object.keys(S.first).length, n = S.firstOk, avg = S.answers ? S.ms / S.answers / 1000 : 0, missed = S.missed.slice(), map = S.map, opts = last;
    host.textContent = '';
    var card = el('div', 'dr-card dr-sum'); card.appendChild(el('h2', 'dr-title', 'Drill complete'));
    if (opts && opts.daily && root.DDUI && root.DDUI.daily && !S.dailyDone) { S.dailyDone = true; try { root.DDUI.daily.record({ correct: n, total: total, packId: S.packId }); } catch (e) {} }
    var line = el('p', 'dr-score', n + ' of ' + total + ' correct first time'); line.setAttribute('role', 'status'); card.appendChild(line);
    card.appendChild(el('p', 'dr-sub', 'Average time ' + avg.toFixed(1) + ' s per answer.'));
    if (missed.length) {
      card.appendChild(el('h3', 'dr-h3', 'Missed (' + missed.length + ')'));
      var ul = el('ul', 'dr-missed');
      missed.forEach(function (id) { var q = map[id], li = el('li'); li.appendChild(el('strong', '', subjectName(q.t) + ': ' + q.q)); li.appendChild(el('span', '', q.why || '')); ul.appendChild(li); });
      card.appendChild(ul);
    } else card.appendChild(el('p', 'dr-sub', 'No misses. Nicely done.'));
    var row = el('div', 'dr-foot');
    if (missed.length) {
      var mb = el('button', 'dr-btn dr-primary', 'Drill missed only'); mb.type = 'button';
      mb.addEventListener('click', function () { start({ ids: missed, subjects: opts.subjects, n: opts.n, timer: S ? S.timer : opts.timer }); }); row.appendChild(mb);
    }
    var bb = el('button', 'dr-btn' + (missed.length ? '' : ' dr-primary'), 'Back'); bb.type = 'button';
    bb.addEventListener('click', function () { render(host); }); row.appendChild(bb);
    card.appendChild(row); host.appendChild(card);
    var f = row.firstChild; if (f && f.focus) f.focus();
  }

  var api = { render: render, start: start, stop: stop };
  root.DDUI = root.DDUI || {}; root.DDUI.drill = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

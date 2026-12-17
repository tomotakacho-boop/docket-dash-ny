/* Daily Challenge card. window.DDUI.daily = { render(host, api), seedForDay(day, packId), ids(day), result(), record(res) }.
   A stable set is generated per exam pack and UTC day, then ordered easy to hard. Bar-NY keeps its existing seed and storage key.
   Other packs use isolated local histories at docketdash.<packId>.daily. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.daily', COUNT = 12, KEEP = 30, DAY_MS = 864e5;
  var dayNow = function () { return Math.floor(Date.now() / DAY_MS); };   /* UTC day: same 12 questions everywhere */

  function activePackId() {
    try { if (root.DD && typeof root.DD.packId === 'function') return root.DD.packId() || 'bar-ny'; } catch (e) {}
    try { var p = root.DDPacks && root.DDPacks.active && root.DDPacks.active(); if (p && p.id) return p.id; } catch (e) {}
    return 'bar-ny';
  }
  function storageKey(id) { return !id || id === 'bar-ny' ? KEY : 'docketdash.' + id + '.daily'; }
  function poolNow() {
    var data = root.DD && root.DD.D;
    if (data && Array.isArray(data.questions)) return data.questions;
    return root.BAR_DATA && Array.isArray(root.BAR_DATA.questions) ? root.BAR_DATA.questions : [];
  }

  /* Fixed string hash (FNV-1a) of 'ddny-daily-' + day. Same on every device. */
  function seedForDay(day, packId) {
    var id = packId || activePackId();
    /* Preserve the original flagship seed exactly so current players keep today’s existing bar-NY set. */
    var s = id === 'bar-ny' ? 'ddny-daily-' + Math.floor(Number(day) || 0) : 'ddny-daily-' + id + '-' + Math.floor(Number(day) || 0), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function packSubjects() {
    if (activePackId() === 'bar-ny') return [];
    try {
      if (root.DD && typeof root.DD.packSubjects === 'function') { var own = root.DD.packSubjects(); if (own && own.length) return own; }
      var p = root.DDPacks && root.DDPacks.active && root.DDPacks.active();
      if (p && p.subjects && p.subjects.length) return p.subjects.map(function (s) { return s.id; });
    } catch (e) {}
    return [];
  }
  function ids(day) {
    var srs = root.DDSRS, pool = poolNow();
    if (!srs || !srs.buildSeeded || !pool.length) return [];
    try {
      var order = srs.buildSeeded(pool, packSubjects(), seedForDay(day), COUNT), lvl = {};
      pool.forEach(function (q) { if (q && typeof q === 'object') lvl[q.id] = (q.lvl >= 1 && q.lvl <= 3) ? q.lvl : 2; });
      return order.map(function (id, i) { return { id: id, i: i }; })
        .sort(function (a, b) { return (lvl[a.id] || 2) - (lvl[b.id] || 2) || a.i - b.i; })
        .map(function (o) { return o.id; });
    } catch (e) { return []; }
  }

  function valid(r) {
    return !!r && typeof r === 'object' && Number.isInteger(r.day) && r.day >= 0 && Number.isInteger(r.total) && r.total > 0 && r.total <= 100 &&
      Number.isInteger(r.correct) && r.correct >= 0 && r.correct <= r.total;
  }
  function load(id) {
    try {
      var v = JSON.parse(root.localStorage.getItem(storageKey(id || activePackId())) || '[]'), seen = {};
      if (!Array.isArray(v)) return [];
      return v.filter(function (r) { if (!valid(r) || seen[r.day]) return false; seen[r.day] = 1; return true; })
        .map(function (r) { return { day: r.day, correct: r.correct, total: r.total }; });
    } catch (e) { return []; }
  }
  function save(list, id) {
    try { list.sort(function (a, b) { return a.day - b.day; }); root.localStorage.setItem(storageKey(id || activePackId()), JSON.stringify(list.slice(-KEEP))); return true; } catch (e) { return false; }
  }

  function result() {
    var d = dayNow(), l = load(activePackId());
    for (var i = 0; i < l.length; i++) if (l[i].day === d) return l[i];
    return null;
  }

  /* res: {correct, total, day?}. Day defaults to today. A better score on the same day replaces the old one. */
  function record(res) {
    if (!res || typeof res !== 'object') return false;
    var packId = res.packId || activePackId();
    var r = { day: res.day === undefined ? dayNow() : res.day, correct: res.correct, total: res.total };
    if (!valid(r)) return false;
    var l = load(packId), i, found = false;
    for (i = 0; i < l.length; i++) if (l[i].day === r.day) { found = true; if (r.correct > l[i].correct) l[i] = r; }
    if (!found) l.push(r);
    var ok = save(l, packId);
    try { if (root.DDProgress && root.DDProgress.checkIn) root.DDProgress.checkIn(r.day); } catch (e) {}
    try { if (host0 && api0) draw(); } catch (e) {}
    return ok;
  }

  /* Consecutive completed days ending today (or yesterday if today is not done yet). */
  function streak(list, today) {
    var have = {}; list.forEach(function (r) { have[r.day] = 1; });
    var d = have[today] ? today : today - 1, n = 0;
    while (have[d]) { n++; d--; }
    return n;
  }

  function dateLabel(day) {
    try { return new Date(day * DAY_MS).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }); }
    catch (e) { return new Date(day * DAY_MS).toISOString().slice(0, 10); }
  }
  function countdown() {
    var now = Date.now(), left = Math.max(0, (Math.floor(now / DAY_MS) + 1) * DAY_MS - now), m = Math.floor(left / 6e4);
    return 'Next challenge in ' + Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
  }

  var host0 = null, api0 = null, timer = null;
  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  function draw() {
    var host = host0, day = dayNow(), packId = activePackId(), list = load(packId), res = null, i;
    if (timer && root.clearInterval) { root.clearInterval(timer); timer = null; }
    host.textContent = '';
    for (i = 0; i < list.length; i++) if (list[i].day === day) res = list[i];
    var card = el('section', 'dl-card'); card.setAttribute('aria-label', 'Daily challenge');
    card.appendChild(el('h2', 'dl-title', 'Daily Challenge'));
    card.appendChild(el('p', 'dl-date', dateLabel(day)));
    card.appendChild(el('p', 'dl-sub', COUNT + ' questions, same for everyone'));
    var status = el('p', 'dl-status'); status.setAttribute('role', 'status');
    var sk = streak(list, day);
    status.textContent = res ? 'Done today: ' + res.correct + '/' + res.total : 'Not done yet today';
    card.appendChild(status);
    if (sk > 0) card.appendChild(el('p', 'dl-streak', 'Streak: ' + sk + (sk === 1 ? ' day' : ' days')));
    var list12 = ids(day), btn = el('button', 'dl-start', res ? 'Play again' : 'Start'); btn.type = 'button';
    btn.setAttribute('aria-label', res ? 'Play the daily challenge again' : 'Start the daily challenge');
    if (!list12.length || !api0 || typeof api0.start !== 'function') { btn.disabled = true; if (!list12.length) card.appendChild(el('p', 'dl-note', 'Questions are loading.')); }
    btn.addEventListener('click', function () { try { if (api0 && api0.start && list12.length) api0.start(list12.slice()); } catch (e) {} });
    card.appendChild(btn);
    var cd = el('p', 'dl-count', countdown()); card.appendChild(cd);
    host.appendChild(card);
    if (root.setInterval) {
      timer = root.setInterval(function () {
        if (dayNow() !== day) { try { draw(); } catch (e) {} } else cd.textContent = countdown();
      }, 30000);
      if (timer && timer.unref) timer.unref();
    }
  }

  function render(host, api) {
    if (!host || !root.document) return null;
    host0 = host; api0 = api || null;
    try { draw(); } catch (e) { try { host.textContent = ''; } catch (e2) {} }
    return host;
  }

  var pub = { render: render, seedForDay: seedForDay, ids: ids, result: result, record: record, keyFor: storageKey, _streak: streak };
  root.DDUI = root.DDUI || {}; root.DDUI.daily = pub;
  try { if (root.DDPacks && typeof root.DDPacks.onChange === 'function') root.DDPacks.onChange(function () { if (host0 && api0) draw(); }); } catch (e) {}
  if (typeof module !== 'undefined' && module.exports) module.exports = pub;
})(typeof window !== 'undefined' ? window : globalThis);

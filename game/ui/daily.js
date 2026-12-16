/* Daily Challenge card (owner: Claude). window.DDUI.daily = { render(host, api), seedForDay(day), ids(day), result(), record(res) }.
   Same 12 questions for everyone on a calendar day: DDSRS.buildSeeded(pool, [], seedForDay(day), 12), then easy to hard by q.lvl (stable).
   Results: localStorage 'docketdash.daily' = [{day, correct, total}], last 30 days. Builds DOM with createElement/textContent only. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.daily', COUNT = 12, KEEP = 30, DAY_MS = 864e5;
  var dayNow = function () { return Math.floor(Date.now() / DAY_MS); };   /* UTC day: same 12 questions everywhere */

  /* Fixed string hash (FNV-1a) of 'ddny-daily-' + day. Same on every device. */
  function seedForDay(day) {
    var s = 'ddny-daily-' + Math.floor(Number(day) || 0), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function ids(day) {
    var srs = root.DDSRS, data = root.BAR_DATA;
    if (!srs || !srs.buildSeeded || !data || !data.questions) return [];
    try {
      var pool = data.questions, order = srs.buildSeeded(pool, [], seedForDay(day), COUNT), lvl = {};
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
  function load() {
    try {
      var v = JSON.parse(root.localStorage.getItem(KEY) || '[]'), seen = {};
      if (!Array.isArray(v)) return [];
      return v.filter(function (r) { if (!valid(r) || seen[r.day]) return false; seen[r.day] = 1; return true; })
        .map(function (r) { return { day: r.day, correct: r.correct, total: r.total }; });
    } catch (e) { return []; }
  }
  function save(list) {
    try { list.sort(function (a, b) { return a.day - b.day; }); root.localStorage.setItem(KEY, JSON.stringify(list.slice(-KEEP))); return true; } catch (e) { return false; }
  }

  function result() {
    var d = dayNow(), l = load();
    for (var i = 0; i < l.length; i++) if (l[i].day === d) return l[i];
    return null;
  }

  /* res: {correct, total, day?}. Day defaults to today. A better score on the same day replaces the old one. */
  function record(res) {
    if (!res || typeof res !== 'object') return false;
    var r = { day: res.day === undefined ? dayNow() : res.day, correct: res.correct, total: res.total };
    if (!valid(r)) return false;
    var l = load(), i, found = false;
    for (i = 0; i < l.length; i++) if (l[i].day === r.day) { found = true; if (r.correct > l[i].correct) l[i] = r; }
    if (!found) l.push(r);
    var ok = save(l);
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
    var host = host0, day = dayNow(), list = load(), res = null, i;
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

  var pub = { render: render, seedForDay: seedForDay, ids: ids, result: result, record: record, _streak: streak };
  root.DDUI = root.DDUI || {}; root.DDUI.daily = pub;
  if (typeof module !== 'undefined' && module.exports) module.exports = pub;
})(typeof window !== 'undefined' ? window : globalThis);

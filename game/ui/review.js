/* review.js - 'What to review' panel for the results screen (owner: Claude).
   DDUI.review = { render(host, result), attach(), collect(result) }. DOM via createElement + textContent only. */
(function (root) {
  'use strict';
  var doc = root.document;
  var DDUI = root.DDUI = root.DDUI || {};
  var NAMES = { civpro: 'Civil Procedure', conlaw: 'Constitutional Law', contracts: 'Contracts', crim: 'Criminal Law', evidence: 'Evidence', property: 'Real Property', torts: 'Torts', ny: 'New York distinctions' };
  var SLOW_MS = 15000;

  function mk(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; }
  function str(v) { return typeof v === 'string' ? v : (v == null ? '' : String(v)); }
  function safeUrl(u) { u = str(u).trim(); return /^https:\/\/[^\s]+$/i.test(u) ? u : ''; }

  /* Group the race log by question id. status: missed (first try wrong, never fixed), recovered (wrong then right on rematch), slow (right but slow). */
  function collect(result) {
    var log = result && Array.isArray(result.log) ? result.log : (root.DD && Array.isArray(root.DD.log) ? root.DD.log : []);
    var order = [], by = {}, i, l, id;
    for (i = 0; i < log.length; i++) {
      l = log[i]; if (!l || !l.q || l.q.id == null) continue;
      id = l.q.id;
      if (!by[id]) { by[id] = { q: l.q, entries: [] }; order.push(id); }
      by[id].entries.push(l);
    }
    var out = [];
    order.forEach(function (qid) {
      var g = by[qid], es = g.entries, firstE = es[0], ok1 = !!firstE.ok, fixed = es.some(function (e) { return e && e.ok; });
      var wrongs = es.filter(function (e) { return e && !e.ok && e.chose != null; }).map(function (e) { return str(e.chose); });
      var slow = es.some(function (e) { var t = e && (e.ms != null ? e.ms : e.time); return e && (e.slow === true || (typeof t === 'number' && t > SLOW_MS)); });
      var status = !ok1 ? (fixed ? 'recovered' : 'missed') : (slow ? 'slow' : '');
      if (!status) return;
      out.push({ id: qid, q: g.q, status: status, chose: wrongs[0] || '' });
    });
    return out;
  }

  function subjectOf(q) { var t = str(q && q.t); return NAMES[t] || (t ? t.charAt(0).toUpperCase() + t.slice(1) : 'General'); }
  function rightOf(q) { return str(q && q.a); }
  var NOTE = { missed: 'Review again soon: this one comes back in your next drill.', recovered: 'Review again soon: you fixed it on the rematch, so give it one more look this week.', slow: 'Review again soon: right answer, but slow. A quick pass will make it automatic.' };
  var LABEL = { missed: 'Missed', recovered: 'Fixed on rematch', slow: 'Slow' };

  function openDrill(ids) {
    try {
      var D = DDUI.drill; if (!D || typeof D.render !== 'function') return;
      function go(h) { D.render(h); if (ids && ids.length && typeof D.start === 'function') D.start({ ids: ids, n: ids.length, timer: 0 }); }
      if (DDUI.hub && typeof DDUI.hub.open === 'function') {   /* body-level dialog: visible from the results screen */
        DDUI.hub.open('Drill', go, function () { if (D.stop) D.stop(); });
        return;
      }
      go(doc.getElementById('drill') || doc.getElementById('results'));
    } catch (e) { /* never throw */ }
  }

  function render(host, result) {
    if (!doc || !host) return null;
    var items = [];
    try { items = collect(result); } catch (e) { items = []; }
    var sec = mk('section', 'dd-review'); sec.id = 'ddreview'; sec.setAttribute('aria-labelledby', 'ddreviewh');
    var h = mk('h2', 'rv-title', 'What to review'); h.id = 'ddreviewh'; sec.appendChild(h);
    if (!items.length) {
      var p = mk('p', 'rv-empty', 'Clean race: nothing to review'); p.setAttribute('role', 'status'); sec.appendChild(p);
      host.appendChild(sec); return sec;
    }
    var groups = {}, gorder = [];
    items.forEach(function (it) { var s = subjectOf(it.q); if (!groups[s]) { groups[s] = []; gorder.push(s); } groups[s].push(it); });
    gorder.forEach(function (s) {
      var g = mk('div', 'rv-group'), gh = mk('h3', 'rv-subject', s); g.appendChild(gh);
      var ul = mk('ul', 'rv-list');
      groups[s].forEach(function (it) {
        var li = mk('li', 'rv-item'); li.setAttribute('data-status', it.status);
        li.appendChild(mk('span', 'rv-chip', LABEL[it.status]));
        var why = str(it.q.why); if (why) li.appendChild(mk('p', 'rv-why', why));
        var pick = mk('p', 'rv-pick');
        if (it.chose) { pick.appendChild(mk('span', 'rv-wrong', 'You chose: ' + it.chose)); }
        var right = rightOf(it.q); if (right) pick.appendChild(mk('span', 'rv-right', 'Right answer: ' + right));
        if (pick.children && pick.children.length) li.appendChild(pick);
        var url = safeUrl(it.q.url);
        if (url) {
          var a = mk('a', 'rv-src', str(it.q.src) || 'Source'); a.setAttribute('href', url); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer');
          a.setAttribute('aria-label', (str(it.q.src) || 'Source') + ' (opens in a new tab)'); li.appendChild(a);
        } else if (it.q.src) li.appendChild(mk('span', 'rv-src', str(it.q.src)));
        li.appendChild(mk('p', 'rv-note', NOTE[it.status]));
        ul.appendChild(li);
      });
      g.appendChild(ul); sec.appendChild(g);
    });
    var ids = items.map(function (i) { return i.id; });
    var b = mk('button', 'rv-drill hub-btn', 'Drill these'); b.type = 'button';
    b.setAttribute('aria-label', 'Drill these ' + ids.length + (ids.length === 1 ? ' question' : ' questions'));
    b.addEventListener('click', function () { openDrill(ids); });
    sec.appendChild(b);
    host.appendChild(sec); return sec;
  }

  var wasShown = false, timer = null;
  function tick() {
    try {
      var res = doc.getElementById('results');
      var vis = !!res && !(res.classList && res.classList.contains('hidden'));
      if (!vis) { wasShown = false; return; }
      if (wasShown) return;
      wasShown = true;
      var old = doc.getElementById('ddreview'); if (old && old.parentNode && old.parentNode.removeChild) old.parentNode.removeChild(old);
      var host = (res.querySelector && res.querySelector('.card')) || res;
      render(host, DDUI.lastResult);
    } catch (e) { /* never throw */ }
  }
  function attach() {
    if (!doc || timer) return;
    timer = root.setInterval ? root.setInterval(tick, 400) : 1;
    tick();
  }

  DDUI.review = { render: render, attach: attach, collect: collect, _tick: tick, _reset: function () { wasShown = false; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = DDUI.review;
  if (doc) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', attach); else attach(); }
})(typeof window !== 'undefined' ? window : globalThis);

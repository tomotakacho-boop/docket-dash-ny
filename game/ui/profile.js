/* Profile panel (owner: Claude, Sprint 2). window.DDUI.profile = { render(host), refresh(), toast(text) }.
   Reads window.DDProgress (balance, streak, achievements, onChange) and localStorage 'docketdash.v1' (read only). Never throws. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.v1', DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  var hostEl = null, unsub = null, subbedTo = null, known = null, toasts = [], toastBox = null;

  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function num(v, d) { v = Number(v); return isFinite(v) ? v : (d || 0); }
  function prog() { var p = root.DDProgress; return p && typeof p === 'object' ? p : null; }
  function safe(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (e) { return dflt; } }

  /* Pure: {seen, accuracy|null} from the saved blob (any junk allowed). */
  function stats(raw) {
    var seen = 0, right = 0, wrong = 0, q = null;
    try { var s = typeof raw === 'string' ? JSON.parse(raw) : raw; q = s && typeof s === 'object' ? s.q : null; } catch (e) { q = null; }
    if (q && typeof q === 'object') Object.keys(q).forEach(function (k) {
      var r = q[k]; if (!r || typeof r !== 'object') return;
      seen++;
      right += Math.max(0, num(r.reps !== undefined ? r.reps : r.m));
      wrong += Math.max(0, num(r.lapses !== undefined ? r.lapses : (r.w ? 1 : 0)));
    });
    return { seen: seen, accuracy: right + wrong > 0 ? Math.round(100 * right / (right + wrong)) : null };
  }
  function readStats() { var raw = null; try { raw = root.localStorage.getItem(KEY); } catch (e) { raw = null; } return stats(raw); }

  function dayLabel(d) {
    if (typeof d === 'string') return d.slice(0, 16);
    var n = Number(d); if (!isFinite(n)) return '';
    if (n > 10000) { var t = new Date(n * 864e5); return (t.getUTCMonth() + 1) + '/' + t.getUTCDate(); }
    return 'day ' + n;
  }

  function statBox(label, value) { var b = el('div', 'pf-stat'); b.appendChild(el('b', 'pf-num', String(value))); b.appendChild(el('span', 'pf-lab', label)); return b; }

  function build(host) {
    host.textContent = '';
    var P = prog();
    var wrap = el('section', 'profile'); wrap.setAttribute('aria-label', 'Profile');
    wrap.appendChild(el('h2', 'pf-title', 'Profile'));
    if (!P) { var m = el('p', 'pf-empty', 'Play a race to start your profile.'); m.setAttribute('role', 'status'); wrap.appendChild(m); host.appendChild(wrap); return; }
    var bal = Math.max(0, Math.floor(num(safe(function () { return P.balance(); }, 0))));
    var st = safe(function () { return P.streak(); }, null) || {};
    var count = Math.max(0, Math.floor(num(st.count))), best = Math.max(count, Math.floor(num(st.best)));
    var list = safe(function () { return P.achievements(); }, []); if (!Array.isArray(list)) list = [];

    var top = el('div', 'pf-top');
    var b1 = el('div', 'pf-card pf-balance'); b1.appendChild(el('span', 'pf-lab', 'Retainer')); b1.appendChild(el('b', 'pf-big', '$' + bal.toLocaleString('en-US'))); top.appendChild(b1);
    var b2 = el('div', 'pf-card pf-streak'); b2.appendChild(el('span', 'pf-lab', 'Study streak'));
    b2.appendChild(el('b', 'pf-big', count + (count === 1 ? ' day' : ' days')));
    var flames = el('div', 'pf-flames'); flames.setAttribute('role', 'img');
    flames.setAttribute('aria-label', Math.min(count, 7) + ' of the last 7 days studied');
    var last = num(st.lastDay, NaN);
    for (var i = 0; i < 7; i++) {
      var lit = i >= 7 - Math.min(count, 7), c = el('span', 'pf-flame' + (lit ? ' on' : ''));
      c.appendChild(el('i', 'pf-fi', lit ? '▲' : '△'));
      var dow = isFinite(last) && last > 10000 ? DAYS[new Date((last - (6 - i)) * 864e5).getUTCDay()] : '';
      c.appendChild(el('small', 'pf-dow', dow));
      flames.appendChild(c);
    }
    b2.appendChild(flames); top.appendChild(b2); wrap.appendChild(top);

    var row = el('div', 'pf-stats'); var s = readStats();
    row.appendChild(statBox('Best streak', best)); row.appendChild(statBox('Questions seen', s.seen));
    row.appendChild(statBox('Accuracy', s.accuracy === null ? '--' : s.accuracy + '%')); wrap.appendChild(row);

    var done = list.filter(function (a) { return a && a.done; }).length;
    wrap.appendChild(el('h3', 'pf-sub', 'Achievements ' + done + '/' + list.length));
    var grid = el('ul', 'pf-grid');
    list.forEach(function (a) {
      if (!a || typeof a !== 'object') return;
      var li = el('li', 'pf-ach' + (a.done ? ' done' : ' locked'));
      li.appendChild(el('b', 'pf-an', String(a.name || a.id || '')));
      li.appendChild(el('span', 'pf-ad', String(a.desc || '')));
      li.appendChild(el('small', 'pf-aday', a.done ? 'Earned ' + dayLabel(a.doneDay) : 'Locked'));
      grid.appendChild(li);
    });
    wrap.appendChild(grid); host.appendChild(wrap);
  }

  /* Toasts: max 2 stacked, 3 s each, aria-live, never blocks input. */
  function toast(text) {
    try {
      var d = root.document; if (!d || !d.body) return;
      if (!toastBox) {
        toastBox = el('div', 'pf-toasts'); toastBox.setAttribute('aria-live', 'polite'); toastBox.setAttribute('role', 'status'); d.body.appendChild(toastBox);
      }
      var t = el('div', 'pf-toast', String(text));
      toastBox.appendChild(t); toasts.push(t);
      while (toasts.length > 2) drop(toasts[0]);
      root.setTimeout(function () { drop(t); }, 3000);
    } catch (e) { /* never throw */ }
  }
  function drop(t) { var i = toasts.indexOf(t); if (i < 0) return; toasts.splice(i, 1); try { toastBox.removeChild(t); } catch (e) { /* gone */ } }

  function doneIds() {
    var P = prog(), out = {}; if (!P) return out;
    var l = safe(function () { return P.achievements(); }, []);
    if (Array.isArray(l)) l.forEach(function (a) { if (a && a.done && a.id !== undefined) out[a.id] = a; });
    return out;
  }
  function changed() {
    var now = doneIds();
    if (known) Object.keys(now).forEach(function (id) { if (!known[id]) toast('Achievement unlocked: ' + (now[id].name || id)); });
    known = now; refresh();
  }
  function init() {
    var P = prog(); if (!P || subbedTo === P || typeof P.onChange !== 'function') return;
    known = doneIds(); subbedTo = P;
    if (typeof unsub === 'function') safe(unsub);
    unsub = safe(function () { return P.onChange(changed); }, null);
  }

  function refresh() { init(); if (hostEl) safe(function () { build(hostEl); }); }
  function render(host) {
    var d = root.document; host = host || (d && d.getElementById && d.getElementById('profile')); if (!host) return;
    hostEl = host; refresh();
  }

  var api = { render: render, refresh: refresh, toast: toast, stats: stats };
  root.DDUI = root.DDUI || {}; root.DDUI.profile = api;
  init();
  if (root.document && root.document.addEventListener && root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

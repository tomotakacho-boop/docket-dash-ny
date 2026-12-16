/* Exam pack picker + customization (owner: Claude, D-013). window.DDUI.packs = { render(host, api), getSubjects(packId), getPrefs(packId), setPrefs(packId, p) }.
   Reads window.DDPacks (list(), active(), setActive(id), onChange(fn), DISCLAIMER, subjectsOf(id)); falls back to a one-pack stub if absent.
   Storage: 'docketdash.<packId>.subjects' = array of enabled subject ids; 'docketdash.<packId>.prefs' = {len:6|12|20, timer:'off'|'relaxed'|'standard', exam:'YYYY-MM-DD'|''}.
   api (optional): { onSelect(id), onChange(packId, prefs), onBack() }. DOM via createElement/textContent only. */
(function (root) {
  'use strict';
  var LENGTHS = [6, 12, 20], TIMERS = ['off', 'relaxed', 'standard'], TIMER_LABEL = { off: 'Off', relaxed: 'Relaxed', standard: 'Standard' };
  var FALLBACK_DISCLAIMER = 'Unofficial practice. Not affiliated with or endorsed by the test makers.';
  var STATUS_LABEL = { ready: 'Ready', beta: 'Beta', soon: 'Coming soon' };
  var STUB = [{ id: 'bar-ny', name: 'New York Bar Exam', short: 'NY Bar', blurb: 'The flagship pack.', accent: '#f6c433', status: 'ready', subjects: [] }];
  var unsub = null;

  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function lsGet(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { root.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function P() { return root.DDPacks && typeof root.DDPacks === 'object' ? root.DDPacks : null; }
  function safe(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (e) { return dflt; } }

  function packs() { var p = P(); var l = p && typeof p.list === 'function' ? safe(function () { return p.list(); }, null) : null; return Array.isArray(l) && l.length ? l : STUB; }
  function idOf(x) { return x && typeof x === 'object' ? x.id : x; }
  function activeId() { var p = P(); var a = p && typeof p.active === 'function' ? safe(function () { return p.active(); }, null) : null; var id = idOf(a); return id || (packs()[0] && packs()[0].id) || null; }
  function packById(id) { var l = packs(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function subjectsOf(id) {
    var p = P(), s = p && typeof p.subjectsOf === 'function' ? safe(function () { return p.subjectsOf(id); }, null) : null;
    if (!Array.isArray(s)) { var pk = packById(id); s = pk && Array.isArray(pk.subjects) ? pk.subjects : []; }
    return s.filter(function (x) { return x && x.id; });
  }
  function disclaimer() { var p = P(); return (p && typeof p.DISCLAIMER === 'string' && p.DISCLAIMER) || FALLBACK_DISCLAIMER; }

  /* ---------- prefs ---------- */
  function allIds(packId) { return subjectsOf(packId).map(function (s) { return s.id; }); }
  function getSubjects(packId) {
    var all = allIds(packId), raw = lsGet('docketdash.' + packId + '.subjects'), arr = null;
    if (raw) { try { arr = JSON.parse(raw); } catch (e) { arr = null; } }
    if (!Array.isArray(arr)) return all;
    var ok = all.filter(function (id) { return arr.indexOf(id) >= 0; });
    return ok.length ? ok : all;
  }
  function setSubjects(packId, ids) { var all = allIds(packId); var ok = all.filter(function (id) { return ids.indexOf(id) >= 0; }); return lsSet('docketdash.' + packId + '.subjects', JSON.stringify(ok.length ? ok : all)); }
  function validDate(v) { if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; var t = Date.parse(v + 'T00:00:00Z'); return isFinite(t) && new Date(t).toISOString().slice(0, 10) === v; }
  function getPrefs(packId) {
    var p = {}, raw = lsGet('docketdash.' + packId + '.prefs');
    if (raw) { try { p = JSON.parse(raw) || {}; } catch (e) { p = {}; } }
    return {
      subjects: getSubjects(packId),
      len: LENGTHS.indexOf(p.len) >= 0 ? p.len : 12,
      timer: TIMERS.indexOf(p.timer) >= 0 ? p.timer : 'off',
      exam: validDate(p.exam) ? p.exam : ''
    };
  }
  function setPrefs(packId, patch) {
    var cur = getPrefs(packId); patch = patch || {};
    var next = { len: LENGTHS.indexOf(patch.len) >= 0 ? patch.len : cur.len, timer: TIMERS.indexOf(patch.timer) >= 0 ? patch.timer : cur.timer,
      exam: patch.exam === '' || validDate(patch.exam) ? patch.exam : cur.exam };
    lsSet('docketdash.' + packId + '.prefs', JSON.stringify(next));
    if (Array.isArray(patch.subjects)) setSubjects(packId, patch.subjects);
    return getPrefs(packId);
  }

  /* ---------- UI ---------- */
  function render(host, api) {
    if (!host || !root.document) return;
    api = api || {};
    if (typeof unsub === 'function') { try { unsub(); } catch (e) { /* ignore */ } unsub = null; }
    var selected = activeId();

    function draw() {
      host.textContent = ''; host.className = 'dd-packs';
      var wrap = el('div', 'pk-wrap');
      var head = el('div', 'pk-head');
      head.appendChild(el('h2', 'pk-title', 'Choose your exam'));
      if (typeof api.onBack === 'function') { var back = el('button', 'pk-btn', 'Back'); back.type = 'button'; back.setAttribute('aria-label', 'Back to menu'); back.addEventListener('click', function () { api.onBack(); }); head.appendChild(back); }
      wrap.appendChild(head);
      var disc = el('p', 'pk-disc', disclaimer()); disc.setAttribute('role', 'note'); wrap.appendChild(disc);

      var grid = el('div', 'pk-grid'); grid.setAttribute('role', 'list'); grid.setAttribute('aria-label', 'Exam packs');
      packs().forEach(function (pk) {
        var soon = pk.status === 'soon', isActive = pk.id === selected;
        var n = subjectsOf(pk.id).length;
        var li = el('div', 'pk-item'); li.setAttribute('role', 'listitem');
        var card = el('button', 'pk-card' + (soon ? ' soon' : '') + (isActive ? ' active' : '')); card.type = 'button';
        card.style.setProperty && card.style.setProperty('--pk-accent', pk.accent || '#f6c433');
        card.setAttribute('aria-label', (pk.name || pk.id) + (soon ? ', coming soon' : '') + (isActive ? ', selected' : '') + (n ? ', ' + n + ' subjects' : ''));
        if (soon) { card.disabled = true; card.setAttribute('aria-disabled', 'true'); } else card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        var stripe = el('span', 'pk-stripe'); stripe.setAttribute('aria-hidden', 'true'); stripe.style.background = pk.accent || '#f6c433'; card.appendChild(stripe);
        var body = el('span', 'pk-body');
        var top = el('span', 'pk-top'); top.appendChild(el('span', 'pk-name', pk.name || pk.id));
        top.appendChild(el('span', 'pk-badge ' + (pk.status || 'ready'), STATUS_LABEL[pk.status] || STATUS_LABEL.ready)); body.appendChild(top);
        if (pk.blurb) body.appendChild(el('span', 'pk-blurb', pk.blurb));
        var meta = el('span', 'pk-meta', soon ? 'Roadmap' : (n + (n === 1 ? ' subject' : ' subjects')));
        if (isActive && !soon) meta.textContent += ' · Active';
        body.appendChild(meta); card.appendChild(body);
        if (!soon) card.addEventListener('click', function () { choose(pk.id); });
        li.appendChild(card); grid.appendChild(li);
      });
      wrap.appendChild(grid);

      var pk = packById(selected);
      if (pk && pk.status !== 'soon') wrap.appendChild(panel(pk));
      host.appendChild(wrap);
    }

    function choose(id) {
      selected = id; var p = P();
      if (p && typeof p.setActive === 'function') safe(function () { return p.setActive(id); });
      if (typeof api.onSelect === 'function') safe(function () { return api.onSelect(id); });
      draw();
      var first = null; (function find(e) { if (!first && e.cls && e.cls.has && e.cls.has('active')) first = e; if (!first && e.children) e.children.forEach(find); })(host);
      if (first && first.focus) first.focus();
    }

    function notify(id) { if (typeof api.onChange === 'function') safe(function () { return api.onChange(id, getPrefs(id)); }); }

    function panel(pk) {
      var id = pk.id, box = el('section', 'pk-panel'); box.setAttribute('aria-label', 'Customize ' + (pk.name || id));
      box.appendChild(el('h3', 'pk-h3', 'Customize: ' + (pk.short || pk.name || id)));
      var prefs = getPrefs(id), subs = subjectsOf(id);
      var msg = el('p', 'pk-msg'); msg.setAttribute('aria-live', 'polite');

      if (subs.length) {
        var fs = el('fieldset', 'pk-set'); fs.appendChild(el('legend', '', 'Subjects'));
        var boxes = subs.map(function (s) {
          var lab = el('label', 'pk-opt'), cb = el('input'); cb.type = 'checkbox'; cb.value = s.id; cb.checked = prefs.subjects.indexOf(s.id) >= 0;
          cb.setAttribute('aria-label', s.label || s.id);
          lab.appendChild(cb); lab.appendChild(el('span', '', s.label || s.short || s.id)); fs.appendChild(lab); return cb;
        });
        boxes.forEach(function (cb) {
          cb.addEventListener('change', function () {
            var on = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
            if (!on.length) { cb.checked = true; msg.textContent = 'Keep at least one subject on.'; return; }
            msg.textContent = ''; setSubjects(id, on); notify(id);
          });
        });
        box.appendChild(fs);
      }

      function radios(title, name, vals, cur, fmt, key) {
        var f = el('fieldset', 'pk-set pk-row'); f.appendChild(el('legend', '', title));
        vals.forEach(function (v) {
          var lab = el('label', 'pk-opt'), r = el('input'); r.type = 'radio'; r.name = 'pk-' + id + '-' + name; r.value = String(v); r.checked = v === cur;
          r.addEventListener('change', function () { var patch = {}; patch[key] = v; setPrefs(id, patch); notify(id); });
          lab.appendChild(r); lab.appendChild(el('span', '', fmt(v))); f.appendChild(lab);
        });
        box.appendChild(f);
      }
      radios('Session length', 'len', LENGTHS, prefs.len, function (v) { return v + ' questions'; }, 'len');
      radios('Timer', 'timer', TIMERS, prefs.timer, function (v) { return TIMER_LABEL[v]; }, 'timer');

      var dl = el('label', 'pk-date'); dl.appendChild(el('span', '', 'Exam date'));
      var di = el('input'); di.type = 'date'; di.value = prefs.exam; di.setAttribute('aria-label', 'Exam date'); di.className = 'pk-input';
      di.addEventListener('change', function () {
        if (di.value === '' || validDate(di.value)) { setPrefs(id, { exam: di.value }); msg.textContent = ''; notify(id); } else msg.textContent = 'Use a valid date.';
      });
      dl.appendChild(di); box.appendChild(dl); box.appendChild(msg);
      return box;
    }

    var p = P();
    if (p && typeof p.onChange === 'function') {
      unsub = safe(function () {
        return p.onChange(function () { var a = activeId(); if (a && a !== selected) { selected = a; draw(); } });
      }, null);
    }
    draw();
  }

  var apiOut = { render: render, getSubjects: getSubjects, getPrefs: getPrefs, setPrefs: setPrefs };
  root.DDUI = root.DDUI || {}; root.DDUI.packs = apiOut;
  if (typeof module !== 'undefined' && module.exports) module.exports = apiOut;
})(typeof window !== 'undefined' ? window : globalThis);

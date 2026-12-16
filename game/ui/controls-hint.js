/* On-screen controls (owner: Claude). Shows what to press while driving: a full card at the start, then a small always-on list.
   Press H to hide or show the list; the choice is remembered. Hidden on touch screens (the touch buttons are labelled). Display only: it never reads or changes the race. */
(function (root) {
  'use strict';
  var PREF = 'docketdash.hints', SEEN = 'docketdash.hintSeen';
  var ROWS = [
    { id: 'steer', keys: ['←', '→'], alt: 'A D', label: 'Steer', full: 'Steer. The car accelerates by itself.' },
    { id: 'brake', keys: ['↓'], alt: 'S', label: 'Brake', full: 'Brake or slow down.' },
    { id: 'drift', keys: ['Shift'], alt: 'Z', label: 'Drift', full: 'Drift: hold it in a turn, release for a boost.' },
    { id: 'item', keys: ['Space'], alt: '', label: 'Item', full: 'Use your item. Answer a docket box right to earn one.' }
  ];
  var store = { get: function (k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { root.localStorage.setItem(k, v); } catch (e) {} } };

  /* Pure: which view to show. state = DD.state; sinceRaceStart in seconds; firstRun = never saw the full card before. */
  function view(state, sinceRaceStart, firstRun, prefOn) {
    if (!prefOn) return 'none';   /* H pressed: hidden everywhere, including the start card */
    if (state === 'intro' || state === 'count') return 'full';
    if (state === 'race' || state === 'quizdone') {
      if (firstRun && sinceRaceStart < 4) return 'full';
      return 'compact';
    }
    return 'none';
  }

  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  function build(hud) {
    var box = el('div', 'ch'), full = el('div', 'ch-full'), list = el('div', 'ch-list');
    box.id = 'ctl-hint'; box.setAttribute('aria-hidden', 'true'); box.dataset.view = 'none';
    full.appendChild(el('h3', '', 'How to drive'));
    full.appendChild(el('p', 'ch-tip ch-hide-tip', 'Press H any time to hide or show these controls.'));
    ROWS.forEach(function (r) {
      var row = el('div', 'ch-row'), caps = el('span', 'ch-caps');
      r.keys.forEach(function (k) { caps.appendChild(el('kbd', '', k)); });
      if (r.alt) caps.appendChild(el('span', 'ch-alt', 'or ' + r.alt));
      row.appendChild(caps); row.appendChild(el('span', 'ch-full-label', r.full)); full.appendChild(row);
      var c = el('div', 'ch-item'); c.dataset.id = r.id;
      r.keys.forEach(function (k) { c.appendChild(el('kbd', '', k)); });
      c.appendChild(el('span', 'ch-label', r.label)); list.appendChild(c);
    });
    full.appendChild(el('p', 'ch-tip', 'At GO, tap ↑ for a rocket start. Press H to hide the controls.'));
    list.appendChild(el('div', 'ch-hide', 'H hides'));
    box.appendChild(full); box.appendChild(list); hud.appendChild(box); return box;
  }

  function start() {
    var d = root.document, hud = d && d.getElementById('hud'); if (!hud || root.matchMedia && root.matchMedia('(pointer:coarse)').matches) return;
    var box = build(hud), prefOn = store.get(PREF) !== 'off', firstRun = store.get(SEEN) !== '1', t0 = 0, last = '', lastRace = 0, drift = null, item = null;
    d.addEventListener('keydown', function (e) {
      if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var s = root.DD && root.DD.state;
        if (s === 'intro' || s === 'count' || s === 'race' || s === 'quizdone') { prefOn = !prefOn; store.set(PREF, prefOn ? 'on' : 'off'); box.dataset.view = last = view(s, 0, false, prefOn); }
      }
    }, true);
    root.setInterval(function () {
      var D = root.DD || {}, s = D.state, now = Date.now();
      if (s === 'race' && !t0) t0 = now; if (s !== 'race' && s !== 'quizdone') t0 = 0;
      var v = view(s, t0 ? (now - t0) / 1000 : 0, firstRun, prefOn);
      if (v === 'full' && s === 'race') store.set(SEEN, '1');
      if (v !== last) { last = v; box.dataset.view = v; }
      var itemEl = d.getElementById('item'), has = !!itemEl && !itemEl.classList.contains('empty');
      if (has !== item) { item = has; box.classList.toggle('has-item', has); }
      var dr = !!(D.keys && D.keys.drift) || (D.driftT > 0); if (dr !== drift) { drift = dr; box.classList.toggle('is-drifting', dr); }
    }, 200);
  }

  var api = { view: view, ROWS: ROWS };
  root.DDUI = root.DDUI || {}; root.DDUI.controlsHint = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  var d0 = root.document;
  if (d0 && d0.addEventListener) { if (d0.readyState === 'loading') d0.addEventListener('DOMContentLoaded', start); else start(); }
})(typeof window !== 'undefined' ? window : globalThis);

/* Settings panel (owner: Claude). window.DDUI.settings = { render(host), get(), set(k, v) }.
   Saved in localStorage 'docketdash.settings' (JSON, validated on load and on every set). Display and storage only; it never touches the race.
   Keys: music 'off'|'street'|'night' (default 'street'); musicVolume 0-100 (35); sfxVolume 0-100 (80); controlsHint boolean (true; mirrored to 'docketdash.hints' as 'on'/'off');
         reducedMotion, highContrast booleans (false); colorblind 'none'|'deuter'|'tritan'; timerSeconds 'off'|20|40 (default 'off').
   Body classes: reduce-motion, hi-contrast, cb-deuter / cb-tritan, and cb-on whenever colorblind is not 'none'.
   EVENT for the engine: every change dispatches window CustomEvent 'ddsettings' with event.detail = the full settings object
         { music, musicVolume, sfxVolume, controlsHint, reducedMotion, highContrast, colorblind, timerSeconds }.
         Read the current values any time with DDUI.settings.get(). timerSeconds is the string 'off' or the number 20 or 40.
         No event fires at load (the body classes are applied then); call DDUI.settings.get() at start-up. Unchanged values fire nothing. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.settings', HINTS = 'docketdash.hints';
  var DEFAULTS = { music: 'street', musicVolume: 35, sfxVolume: 80, controlsHint: true, reducedMotion: false, highContrast: false, colorblind: 'none', timerSeconds: 'off' };
  var ENUM = { music: ['off', 'street', 'night'], colorblind: ['none', 'deuter', 'tritan'] };
  var BOOL = { controlsHint: 1, reducedMotion: 1, highContrast: 1 };
  var VOL = { musicVolume: 1, sfxVolume: 1 };
  var NONE = {};   /* sentinel: value rejected */

  function validate(k, v) {
    if (ENUM[k]) return ENUM[k].indexOf(v) >= 0 ? v : NONE;
    if (BOOL[k]) { if (v === true || v === 'on') return true; if (v === false || v === 'off') return false; return NONE; }
    if (VOL[k]) { if (typeof v === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(v)) v = Number(v); if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100) return NONE; return Math.round(v); }
    if (k === 'timerSeconds') { if (v === 'off') return 'off'; if (v === 20 || v === '20') return 20; if (v === 40 || v === '40') return 40; return NONE; }
    return NONE;
  }
  function copy(o) { var r = {}; for (var k in DEFAULTS) r[k] = o[k]; return r; }
  function sget(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { root.localStorage.setItem(k, v); } catch (e) {} }

  /* Pure: turn any parsed JSON into a full valid settings object (bad fields fall back to defaults). */
  function sanitize(raw) {
    var out = copy(DEFAULTS);
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (var k in DEFAULTS) { if (Object.prototype.hasOwnProperty.call(raw, k)) { var v = validate(k, raw[k]); if (v !== NONE) out[k] = v; } }
    return out;
  }

  var state = copy(DEFAULTS);
  function load() {
    var raw = null; try { raw = JSON.parse(sget(KEY)); } catch (e) { raw = null; }
    state = sanitize(raw);
    var h = sget(HINTS); if (h === 'on' || h === 'off') state.controlsHint = h === 'on';   /* the H key in controls-hint.js writes this */
    applyClasses();
  }
  function save() { try { sset(KEY, JSON.stringify(state)); } catch (e) {} sset(HINTS, state.controlsHint ? 'on' : 'off'); }
  function applyClasses() {
    var b = root.document && root.document.body; if (!b || !b.classList) return;
    try {
      b.classList.toggle('reduce-motion', !!state.reducedMotion);
      b.classList.toggle('hi-contrast', !!state.highContrast);
      b.classList.toggle('cb-deuter', state.colorblind === 'deuter');
      b.classList.toggle('cb-tritan', state.colorblind === 'tritan');
      b.classList.toggle('cb-on', state.colorblind !== 'none');
    } catch (e) {}
  }
  function emit() {
    try {
      var d = copy(state), ev;
      if (typeof root.CustomEvent === 'function') ev = new root.CustomEvent('ddsettings', { detail: d }); else ev = { type: 'ddsettings', detail: d };
      if (root.dispatchEvent) root.dispatchEvent(ev);
    } catch (e) {}
  }
  var listeners = [];
  function get() { return copy(state); }
  function set(k, v) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULTS, k)) return false;
    var nv = validate(k, v); if (nv === NONE) return false;
    if (state[k] === nv) return true;
    state[k] = nv; save(); applyClasses(); emit();
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](); } catch (e) {} }
    return true;
  }

  function render(host) {
    if (!host) return null;
    var d = host.ownerDocument || root.document; if (!d) return null;
    function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    var uid = 0, refreshers = [];
    function field(group, label) { var f = el('div', 'st-field'), l = el('span', 'st-label', label); l.id = 'st-l' + (++uid); f.appendChild(l); group.setAttribute('aria-labelledby', l.id); f.appendChild(group); return f; }
    function choice(key, label, opts) {   /* opts: [[value, text], ...] segmented buttons */
      var g = el('div', 'st-seg'), btns = [];
      g.setAttribute('role', 'group');
      opts.forEach(function (o) {
        var b = el('button', 'st-btn', o[1]); b.type = 'button'; b.dataset.value = String(o[0]);
        b.addEventListener('click', function () { set(key, o[0]); });
        g.appendChild(b); btns.push([b, o[0]]);
      });
      refreshers.push(function () { btns.forEach(function (p) { p[0].setAttribute('aria-pressed', state[key] === p[1] ? 'true' : 'false'); p[0].classList.toggle('on', state[key] === p[1]); }); });
      return field(g, label);
    }
    function toggle(key, label, hint) {
      var row = el('label', 'st-field st-toggle'), cb = el('input', 'st-check'), t = el('span', 'st-label', label);
      cb.type = 'checkbox'; cb.id = 'st-c' + (++uid);
      cb.addEventListener('change', function () { set(key, !!cb.checked); });
      row.appendChild(cb); row.appendChild(t);
      if (hint) row.appendChild(el('span', 'st-hint', hint));
      refreshers.push(function () { cb.checked = !!state[key]; });
      return row;
    }
    function slider(key, label) {
      var row = el('div', 'st-field'), l = el('label', 'st-label', label), r = el('input', 'st-range'), out = el('output', 'st-val');
      r.type = 'range'; r.min = '0'; r.max = '100'; r.step = '5'; r.id = 'st-r' + (++uid); l.htmlFor = r.id;
      function show() { r.value = String(state[key]); out.textContent = state[key] + '%'; r.setAttribute('aria-valuetext', state[key] + ' percent'); }
      r.addEventListener('input', function () { set(key, Number(r.value)); show(); });
      row.appendChild(l); row.appendChild(r); row.appendChild(out);
      refreshers.push(show); return row;
    }
    while (host.firstChild && host.removeChild) host.removeChild(host.firstChild);
    var box = el('section', 'settings'); box.setAttribute('aria-label', 'Settings');
    box.appendChild(el('h2', 'st-title', 'Settings'));
    box.appendChild(choice('music', 'Music', [['off', 'Off'], ['street', 'Street'], ['night', 'Night']]));
    box.appendChild(slider('musicVolume', 'Music volume'));
    box.appendChild(slider('sfxVolume', 'Effects volume'));
    box.appendChild(choice('timerSeconds', 'Answer timer', [['off', 'Off'], [20, '20 s'], [40, '40 s']]));
    box.appendChild(toggle('controlsHint', 'Show driving controls', 'Same as pressing H in a race.'));
    box.appendChild(toggle('reducedMotion', 'Reduce motion', 'Turns off animations.'));
    box.appendChild(toggle('highContrast', 'High contrast', 'Stronger borders and text.'));
    box.appendChild(choice('colorblind', 'Color vision', [['none', 'Standard'], ['deuter', 'Red-green'], ['tritan', 'Blue-yellow']]));
    host.appendChild(box);
    function refresh() { load2(); refreshers.forEach(function (f) { f(); }); }
    function load2() { var h = sget(HINTS); if ((h === 'on' || h === 'off') && state.controlsHint !== (h === 'on')) state.controlsHint = h === 'on'; }
    listeners.length = 0;   /* one refresher set per render; old renders must not pile up */
    listeners.push(function () { refreshers.forEach(function (f) { f(); }); });
    refresh();
    return { refresh: refresh };
  }

  load();
  var api = { render: render, get: get, set: set, sanitize: sanitize, defaults: copy(DEFAULTS), reload: function () { load(); } };
  root.DDUI = root.DDUI || {}; root.DDUI.settings = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

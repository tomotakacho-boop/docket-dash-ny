/* Docket Dash New York - cosmetics / Garage 2 (owner: Claude). Contract: window.DDCosmetics (see docs/13-sprint2.md).
   Persistence: localStorage 'docketdash.cosmetics' (try/catch, in-memory fallback). Prices in retainer, 0 = free.
   Unlocking spends through window.DDProgress.spend when that module is present. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var KEY = 'docketdash.cosmetics';

  var BODIES = [
    { id: 'coupe', name: 'Coupe', cost: 0 },
    { id: 'hatch', name: 'Hatchback', cost: 120 },
    { id: 'wedge', name: 'Wedge', cost: 220 }
  ];
  var PAINTS = [   /* first 8 = the DDLiveries body colors, free */
    { id: 'obiter-yellow', name: 'Obiter Yellow', hex: '#f6c433', cost: 0 },
    { id: 'rita-red',      name: 'Rita Red',      hex: '#e2532d', cost: 0 },
    { id: 'stan-blue',     name: 'Stan Blue',     hex: '#3d8bfd', cost: 0 },
    { id: 'vera-violet',   name: 'Vera Violet',   hex: '#b56bff', cost: 0 },
    { id: 'hal-teal',      name: 'Habeas Teal',   hex: '#19b3a6', cost: 0 },
    { id: 'elle-pink',     name: 'Elle Pink',     hex: '#ff7ab0', cost: 0 },
    { id: 'night-navy',    name: 'Night Court',   hex: '#1c2233', cost: 0 },
    { id: 'bar-cream',     name: 'Bar Card Cream', hex: '#f3efe2', cost: 0 },
    { id: 'lime-brief',    name: 'Lime Brief',    hex: '#9be21f', cost: 40 },
    { id: 'taxi-orange',   name: 'Tangerine',     hex: '#ff8a1f', cost: 40 },
    { id: 'courtroom-red', name: 'Courtroom Red', hex: '#b3202e', cost: 60 },
    { id: 'sky-motion',    name: 'Sky Motion',    hex: '#7fd4ff', cost: 60 },
    { id: 'graphite',      name: 'Graphite',      hex: '#4a4f5c', cost: 80 },
    { id: 'forest-bench',  name: 'Forest Bench',  hex: '#1f7a4d', cost: 100 },
    { id: 'silver-seal',   name: 'Silver Seal',   hex: '#c4cad6', cost: 150 },
    { id: 'gold-seal',     name: 'Gold Seal',     hex: '#e0b23a', cost: 300 },
    { id: 'chrome-black',  name: 'Chrome Black',  hex: '#0b0c10', cost: 400 }
  ];
  var PATTERNS = [
    { id: 'solid',   name: 'Solid',   cost: 0 },
    { id: 'stripes', name: 'Stripes', cost: 60 },
    { id: 'checker', name: 'Checker', cost: 120 },
    { id: 'flames',  name: 'Flames',  cost: 200 }
  ];
  var TOPPERS = [
    { id: 'none',    name: 'None',     cost: 0 },
    { id: 'gavel',   name: 'Gavel',    cost: 80 },
    { id: 'scales',  name: 'Scales',   cost: 120 },
    { id: 'wig',     name: 'Judge Wig', cost: 200 },
    { id: 'barcard', name: 'Bar Card', cost: 300 }
  ];
  var TRAILS = [
    { id: 'none',   name: 'None',        hex: '#ffffff', cost: 0 },
    { id: 'taxi',   name: 'Taxi Yellow', hex: '#f6c433', cost: 40 },
    { id: 'blue',   name: 'Blue Ink',    hex: '#3d8bfd', cost: 60 },
    { id: 'violet', name: 'Violet',      hex: '#b56bff', cost: 80 },
    { id: 'white',  name: 'White Smoke', hex: '#ffffff', cost: 120 }
  ];
  var TABLES = { body: BODIES, paint: PAINTS, pattern: PATTERNS, topper: TOPPERS, trail: TRAILS };
  var PLURAL = { bodies: 'body', paints: 'paint', patterns: 'pattern', toppers: 'topper', trails: 'trail' };
  var FIELD_KIND = { body: 'body', paint1: 'paint', paint2: 'paint', pattern: 'pattern', topper: 'topper', trail: 'trail' };
  var DEFAULT_NICK = 'Counsel';

  var cur, owned, mem = null;

  function kindOf(k) { k = String(k); if (PLURAL[k]) k = PLURAL[k]; return TABLES[k] ? k : null; }
  function find(kind, id) {
    var t = TABLES[kindOf(kind)];
    if (!t || typeof id !== 'string') return null;
    for (var i = 0; i < t.length; i++) if (t[i].id === id) return t[i];
    return null;
  }
  function defaults() {
    return { body: 'coupe', paint1: 'obiter-yellow', paint2: 'night-navy', pattern: 'solid', number: 7, topper: 'none', trail: 'none', nickname: DEFAULT_NICK };
  }
  function cleanNick(v, d) {
    if (typeof v !== 'string') return d;
    v = v.replace(/[<>&]/g, '').replace(/[^\x20-\x7e\u00a0-\u200a\u2010-\u2027\u202f-\u2065\u206a-\ufefe\uff00-\uffff]/g, ' ').replace(/\s+/g, ' ').trim();
    v = v.slice(0, 16).trim();
    return v || d;
  }
  /* Shape/known-id validation only; does not check ownership. */
  function validate(o) {
    var d = defaults(), r = defaults();
    if (!o || typeof o !== 'object' || Array.isArray(o)) return r;
    r.body = find('body', o.body) ? o.body : d.body;
    r.paint1 = find('paint', o.paint1) ? o.paint1 : d.paint1;
    r.paint2 = find('paint', o.paint2) ? o.paint2 : d.paint2;
    r.pattern = find('pattern', o.pattern) ? o.pattern : d.pattern;
    r.topper = find('topper', o.topper) ? o.topper : d.topper;
    r.trail = find('trail', o.trail) ? o.trail : d.trail;
    var n = typeof o.number === 'number' ? o.number : (typeof o.number === 'string' && /^\d{1,2}$/.test(o.number.trim()) ? Number(o.number) : NaN);
    r.number = isFinite(n) ? Math.min(99, Math.max(0, Math.floor(n))) : d.number;
    r.nickname = cleanNick(o.nickname, d.nickname);
    return r;
  }

  function store() { try { return W.localStorage || null; } catch (e) { return null; } }
  function blankOwned() { return { body: {}, paint: {}, pattern: {}, topper: {}, trail: {} }; }
  function freeOwned(ow) {
    Object.keys(TABLES).forEach(function (k) { TABLES[k].forEach(function (it) { if (it.cost === 0) ow[k][it.id] = 1; }); });
    return ow;
  }
  function isOwned(kind, id) { kind = kindOf(kind); var it = find(kind, id); return !!(it && (it.cost === 0 || owned[kind][id])); }
  function load() {
    var raw = null, ls = store(), o = null;
    try { raw = ls ? ls.getItem(KEY) : null; } catch (e) { raw = null; }
    if (raw == null) raw = mem;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    owned = freeOwned(blankOwned());
    if (o && typeof o === 'object' && o.owned && typeof o.owned === 'object') {
      Object.keys(TABLES).forEach(function (k) {
        var l = o.owned[k];
        if (Array.isArray(l)) l.slice(0, 100).forEach(function (id) { if (find(k, id)) owned[k][id] = 1; });
      });
    }
    cur = validate(o && o.cur);
    fixLocked();
  }
  function fixLocked() {   /* anything equipped but not owned falls back to the default */
    var d = defaults();
    Object.keys(FIELD_KIND).forEach(function (f) { if (!isOwned(FIELD_KIND[f], cur[f])) cur[f] = d[f]; });
  }
  function save() {
    var ow = {};
    Object.keys(TABLES).forEach(function (k) { ow[k] = Object.keys(owned[k]); });
    var raw = JSON.stringify({ v: 1, cur: cur, owned: ow }); mem = raw;
    var ls = store(); try { if (ls) ls.setItem(KEY, raw); } catch (e) { /* in-memory fallback */ }
  }

  function get() { return validate(cur); }
  function set(partial) {
    if (partial && typeof partial === 'object' && !Array.isArray(partial)) {
      var v = validate(Object.assign({}, cur, partial));
      Object.keys(FIELD_KIND).forEach(function (f) {
        if (!(f in partial)) return;
        if (isOwned(FIELD_KIND[f], v[f])) cur[f] = v[f];   /* locked or unknown: ignored */
      });
      if ('number' in partial) cur.number = v.number;
      if ('nickname' in partial) cur.nickname = v.nickname;
      save();
    }
    return get();
  }
  function isUnlocked(kind, id) { return isOwned(kind, id); }
  function costOf(kind, id) { var it = find(kind, id); return it ? it.cost : -1; }
  function unlock(kind, id) {
    kind = kindOf(kind);
    var it = kind && find(kind, id);
    if (!it) return false;
    if (isOwned(kind, id)) return true;
    var P = W.DDProgress;
    if (P && typeof P.spend === 'function') { if (!P.spend(it.cost)) return false; }
    owned[kind][id] = 1; save();
    return true;
  }
  function summary() {
    var by = {}, o = 0, t = 0;
    Object.keys(TABLES).forEach(function (k) {
      var n = 0; TABLES[k].forEach(function (it) { if (isOwned(k, it.id)) n++; });
      by[k] = { owned: n, total: TABLES[k].length }; o += n; t += TABLES[k].length;
    });
    return { owned: o, total: t, byKind: by, current: get() };
  }

  load();
  var api = { BODIES: BODIES, PAINTS: PAINTS, PATTERNS: PATTERNS, TOPPERS: TOPPERS, TRAILS: TRAILS,
    defaults: defaults, get: get, set: set, validate: validate, isUnlocked: isUnlocked, unlock: unlock, costOf: costOf, summary: summary };
  W.DDCosmetics = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();

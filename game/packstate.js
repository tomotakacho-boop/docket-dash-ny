/* Active exam pack for the engine (owner: Grok, T-120, T-121).
   bar-ny keeps docketdash.v1 and docketdash.exam. Other packs use docketdash.<id>.*.
   Question banks for new packs live on window.DDPackQuestionBank[id]. */
(function (root) {
  'use strict';
  function packs() { return root.DDPacks || null; }
  function active() {
    try { var p = packs(); return p && p.active ? p.active() : null; } catch (e) { return null; }
  }
  function packId() { var p = active(); return (p && p.id) || 'bar-ny'; }
  function keyFor(id, name) {
    var p = packs();
    if (p && typeof p.storageKey === 'function') return p.storageKey(id || 'bar-ny', name);
    return (id && id !== 'bar-ny') ? 'docketdash.' + id + '.' + name : 'docketdash.' + name;
  }
  function read(key) {
    try { return root.localStorage ? root.localStorage.getItem(key) : null; } catch (e) { return null; }
  }
  function write(key, val) {
    try { if (root.localStorage) root.localStorage.setItem(key, val); } catch (e) {}
  }
  function loadSave(key, prev) {
    var next = { q: {}, best: {}, mute: !!(prev && prev.mute) };
    try {
      var s = JSON.parse(read(key) || 'null');
      if (s && s.q) next = Object.assign(next, s);
    } catch (e) {}
    next.tr = next.tr || {};
    next.days = next.days || [];
    return next;
  }
  function barBank(DD) {
    if (root.BAR_DATA && Array.isArray(root.BAR_DATA.questions) && root.BAR_DATA.questions.length) return root.BAR_DATA.questions;
    return (DD.D && DD.D.questions) || [];
  }
  function bankFor(DD, pack) {
    if (!pack || pack.id === 'bar-ny') return barBank(DD);
    var banks = root.DDPackQuestionBank || root.DDPackBanks;
    if (banks && Array.isArray(banks[pack.id])) return banks[pack.id];
    return [];
  }
  function applyQuestions(DD, pack) {
    if (!DD.D) return;
    var bank = bankFor(DD, pack);
    DD.D.questions = bank;
    if (!DD.byId) return;
    DD.byId = {};
    bank.forEach(function (q) { if (q && q.id) DD.byId[q.id] = q; });
  }
  function term(key, fallback) {
    var p = active();
    if (p && p.terms && typeof p.terms[key] === 'string' && p.terms[key]) return p.terms[key];
    return fallback;
  }
  function enabledSubjects() {
    var p = active();
    if (!p) return null;
    var raw = read('docketdash.' + p.id + '.subjects');
    if (!raw) return null;
    var arr; try { arr = JSON.parse(raw); } catch (e) { return null; }
    if (!Array.isArray(arr) || !arr.length) return null;
    var ids = (p.subjects || []).map(function (s) { return s.id; });
    var ok = arr.filter(function (id) { return ids.indexOf(id) >= 0; });
    return ok.length ? ok : null;
  }
  function usePack(DD, pack, keepMute) {
    var id = (pack && pack.id) || 'bar-ny';
    var key = keyFor(id, 'v1');
    if (DD.KEY && DD.save && DD.KEY !== key) write(DD.KEY, JSON.stringify(DD.save));
    var prev = DD.save;
    DD.KEY = key;
    DD.save = loadSave(key, keepMute ? prev : null);
    applyQuestions(DD, pack || { id: 'bar-ny' });
    if (DD.SUBJECT && pack && pack.subjects) pack.subjects.forEach(function (s) {
      if (s && s.id && !DD.SUBJECT[s.id]) DD.SUBJECT[s.id] = s.label || s.short || s.id;
    });
  }
  function boot(DD) {
    try {
      var q = new URLSearchParams((root.location && root.location.search) || '');
      var want = q.get('pack');
      var p = packs();
      if (want && p && typeof p.setActive === 'function') p.setActive(want);
    } catch (e) {}
    usePack(DD, active() || { id: 'bar-ny' }, false);
    DD.term = term;
    DD.enabledSubjects = enabledSubjects;
    DD.packId = packId;
    DD.packKey = function (name) { return keyFor(packId(), name); };
    try {
      var reg = packs();
      if (reg && typeof reg.onChange === 'function' && !boot._listen) {
        boot._listen = true;
        reg.onChange(function (pack) {
          usePack(DD, pack, true);
          try { if (DD.state === 'menu' && typeof DD.drawMenu === 'function') DD.drawMenu(); } catch (e) {}
        });
      }
    } catch (e) {}
  }
  var api = { boot: boot, keyFor: keyFor, term: term, enabledSubjects: enabledSubjects, bankFor: bankFor, packId: packId };
  root.DDPackState = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

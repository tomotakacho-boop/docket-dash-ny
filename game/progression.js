/* Docket Dash New York - progression (owner: Claude). Retainer (soft currency), daily study streak, achievements.
   Contract: window.DDProgress = { balance, earn, spend, streak, checkIn, recordAnswer, recordRace, achievements, award, onChange, reset }.
   Persistence: localStorage 'docketdash.progress' (try/catch, in-memory fallback, validated on load). No accounts, no network. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var KEY = 'docketdash.progress';
  var MAX = 1000000000;
  var SUBJECTS = ['civpro', 'conlaw', 'contracts', 'crim', 'evidence', 'ny', 'property', 'torts'];

  /* ACH table: the only place with achievement copy. Swap names/descs here (ids are the contract).
     Conditions (checked by the record* hooks):
       first-win          recordRace with place 1
       perfect-lap        recordRace with perfectLap:true, or laps>=1 and total>=3 and correct===total
       rematch-redeemed   recordAnswer/recordRace with rematchOk:true (a missed rule answered right on rematch)
       bagel-100          lifetime bagels collected >= 100 (recordRace.bagels)
       streak-3 / -7      daily study streak best >= 3 / 7 (checkIn)
       all-subjects       right answers in all 8 subjects (extra.subject string or extra.subjects array)
       drift-master       lifetime drifts >= 50 (extra.drifts on recordRace) */
  var ACH = [
    { id: 'first-win',        name: 'First Verdict',       desc: 'Win a race.' },
    { id: 'perfect-lap',      name: 'Perfect Lap',         desc: 'Answer every question right in a race.' },
    { id: 'rematch-redeemed', name: 'Rematch Redeemed',    desc: 'Get a missed rule right on the rematch.' },
    { id: 'bagel-100',        name: 'Bagel Baron',         desc: 'Collect 100 bagels.' },
    { id: 'streak-3',         name: 'Three-Day Streak',    desc: 'Study 3 days in a row.' },
    { id: 'streak-7',         name: 'Week on the Docket',  desc: 'Study 7 days in a row.' },
    { id: 'all-subjects',     name: 'Well Rounded',        desc: 'Answer right in every subject.' },
    { id: 'drift-master',     name: 'Drift Master',        desc: 'Drift 50 times.' }
  ];
  var ACH_IDS = {}; ACH.forEach(function (a) { ACH_IDS[a.id] = 1; });

  var state, listeners = [], mem = null;

  function blank() {
    return { balance: 0, streak: { count: 0, best: 0, lastDay: null }, ach: {},
      stats: { wins: 0, races: 0, bagels: 0, answers: 0, correct: 0, drifts: 0, subjects: {} } };
  }
  function int(v, lo, hi, d) {
    v = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
    if (!isFinite(v)) return d;
    v = Math.floor(v);
    return v < lo ? lo : v > hi ? hi : v;
  }
  function today() { return Math.floor(Date.now() / 86400000); }

  function validate(o) {
    var s = blank();
    if (!o || typeof o !== 'object' || Array.isArray(o)) return s;
    s.balance = int(o.balance, 0, MAX, 0);
    var st = o.streak;
    if (st && typeof st === 'object') {
      s.streak.count = int(st.count, 0, 100000, 0);
      s.streak.best = Math.max(s.streak.count, int(st.best, 0, 100000, 0));
      s.streak.lastDay = int(st.lastDay, -1000000, 10000000, null);
    }
    if (o.ach && typeof o.ach === 'object') {
      Object.keys(o.ach).forEach(function (k) {
        if (ACH_IDS[k]) s.ach[k] = int(o.ach[k], 0, 10000000, 0);
      });
    }
    var t = o.stats;
    if (t && typeof t === 'object') {
      ['wins', 'races', 'bagels', 'answers', 'correct', 'drifts'].forEach(function (k) { s.stats[k] = int(t[k], 0, MAX, 0); });
      if (t.subjects && typeof t.subjects === 'object') {
        Object.keys(t.subjects).slice(0, 50).forEach(function (k) {
          if (/^[a-z0-9_-]{1,32}$/i.test(k)) s.stats.subjects[k] = int(t.subjects[k], 0, MAX, 0);
        });
      }
    }
    return s;
  }
  function store() { try { return W.localStorage || null; } catch (e) { return null; } }
  function load() {
    var raw = null, ls = store();
    try { raw = ls ? ls.getItem(KEY) : null; } catch (e) { raw = null; }
    if (raw == null) raw = mem;
    var o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    return validate(o);
  }
  function save() {
    var raw = JSON.stringify(state); mem = raw;
    var ls = store();
    try { if (ls) ls.setItem(KEY, raw); } catch (e) { /* in-memory fallback */ }
  }
  function notify(type, extra) {
    save();
    var snap = { type: type, balance: state.balance, streak: state.streak.count };
    if (extra) Object.keys(extra).forEach(function (k) { snap[k] = extra[k]; });
    listeners.slice().forEach(function (cb) { try { cb(snap); } catch (e) { /* listener errors never break the game */ } });
  }

  function balance() { return state.balance; }
  function earn(n, reason) {
    n = int(n, 0, MAX, 0);
    if (n <= 0) return state.balance;
    state.balance = Math.min(MAX, state.balance + n);
    notify('earn', { amount: n, reason: String(reason || '').slice(0, 40) });
    return state.balance;
  }
  function spend(n) {
    if (typeof n !== 'number' || !isFinite(n) || n < 0) return false;
    n = int(n, 0, MAX, NaN);
    if (n !== n || n > state.balance) return false;
    if (n === 0) return true;
    state.balance -= n;
    notify('spend', { amount: n });
    return true;
  }
  function streak() { return { count: state.streak.count, best: state.streak.best, lastDay: state.streak.lastDay }; }

  var pending;  /* achievement ids unlocked during the current call (reported by recordRace) */
  function grant(id) {
    if (!ACH_IDS[id] || state.ach[id] !== undefined) return false;
    state.ach[id] = today();
    pending.push(id);
    return true;
  }
  function flush(type, extra) {
    var out = pending; pending = [];
    if (out.length) { notify('achievement', { ids: out.slice() }); } else if (type) notify(type, extra);
    return out;
  }

  function checkIn(day) {
    day = int(day, -1000000, 10000000, today());
    var s = state.streak, last = s.lastDay;
    pending = [];
    if (last === null || last === undefined) s.count = 1;
    else if (day === last) return streak();
    else if (day === last + 1) s.count += 1;
    else if (day > last + 1) s.count = 1;
    else return streak();   /* clock went backwards: ignore */
    s.lastDay = day;
    if (s.count > s.best) s.best = s.count;
    if (s.best >= 3) grant('streak-3');
    if (s.best >= 7) grant('streak-7');
    flush('streak');
    return streak();
  }

  function noteSubjects(extra) {
    var list = [];
    if (extra && typeof extra.subject === 'string') list.push(extra.subject);
    if (extra && Array.isArray(extra.subjects)) list = list.concat(extra.subjects);
    list.forEach(function (k) {
      k = String(k).toLowerCase();
      if (/^[a-z0-9_-]{1,32}$/.test(k) && (state.stats.subjects[k] || Object.keys(state.stats.subjects).length < 50)) {
        state.stats.subjects[k] = Math.min(MAX, (state.stats.subjects[k] || 0) + 1);
      }
    });
    var n = 0; SUBJECTS.forEach(function (k) { if (state.stats.subjects[k] > 0) n++; });
    if (n >= SUBJECTS.length) grant('all-subjects');
  }
  function recordAnswer(ok, extra) {
    pending = [];
    ok = !!ok;
    state.stats.answers = Math.min(MAX, state.stats.answers + 1);
    if (ok) {
      state.stats.correct = Math.min(MAX, state.stats.correct + 1);
      noteSubjects(extra);
      if (extra && extra.rematchOk) grant('rematch-redeemed');
    }
    return flush('answer', { ok: ok });
  }

  var PLACE = [20, 14, 10, 6];
  function recordRace(r) {
    r = r && typeof r === 'object' ? r : {};
    pending = [];
    var place = int(r.place, 1, 99, 4), bagels = int(r.bagels, 0, 100000, 0);
    var total = int(r.total, 0, 100000, 0), correct = Math.min(total, int(r.correct, 0, 100000, 0));
    var laps = int(r.laps, 0, 1000, 0);
    var parts = { answers: correct * 5, bagels: bagels, place: PLACE[Math.min(place, 4) - 1], perfect: (total > 0 && correct === total) ? 10 : 0 };
    var earned = parts.answers + parts.bagels + parts.place + parts.perfect;
    var s = state.stats;
    s.races = Math.min(MAX, s.races + 1);
    if (place === 1) s.wins = Math.min(MAX, s.wins + 1);
    s.bagels = Math.min(MAX, s.bagels + bagels);
    s.drifts = Math.min(MAX, s.drifts + int(r.drifts, 0, 100000, 0));
    state.balance = Math.min(MAX, state.balance + earned);
    if (place === 1) grant('first-win');
    if (r.perfectLap === true || (laps >= 1 && total >= 3 && correct === total)) grant('perfect-lap');
    if (r.rematchOk) grant('rematch-redeemed');
    if (s.bagels >= 100) grant('bagel-100');
    if (s.drifts >= 50) grant('drift-master');
    noteSubjects(r);   /* subjects listed here count as answered right */
    var ids = pending; pending = [];
    notify('race', { amount: earned, reason: 'race', ids: ids.slice() });
    return { earned: earned, parts: parts, achievements: ids };
  }

  function achievements() {
    return ACH.map(function (a) {
      var d = state.ach[a.id];
      return { id: a.id, name: a.name, desc: a.desc, done: d !== undefined, doneDay: d !== undefined ? d : null };
    });
  }
  function award(id) {
    pending = [];
    var ok = grant(id);
    flush();
    return ok;
  }
  function onChange(cb) {
    if (typeof cb !== 'function') return function () {};
    listeners.push(cb);
    return function () { var i = listeners.indexOf(cb); if (i >= 0) listeners.splice(i, 1); };
  }
  function reset() {
    state = blank(); pending = []; mem = null;
    var ls = store(); try { if (ls) ls.removeItem(KEY); } catch (e) { /* ignore */ }
    notify('reset');
  }

  pending = [];
  state = load();
  var api = { balance: balance, earn: earn, spend: spend, streak: streak, checkIn: checkIn, recordAnswer: recordAnswer,
    recordRace: recordRace, achievements: achievements, award: award, onChange: onChange, reset: reset };
  W.DDProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();

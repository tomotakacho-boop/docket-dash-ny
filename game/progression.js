/* Docket Dash New York - progression (owner: Claude). Retainer (soft currency), daily study streak, achievements.
   Contract: window.DDProgress = { balance, earn, spend, streak, checkIn, recordAnswer, recordRace, achievements, award, onChange, reset,
   freezes, weeklyReport } (freeze: earn 1 per 7-day streak, hold max 2, spent when exactly one day is missed).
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
    return { balance: 0, streak: { count: 0, best: 0, lastDay: null }, freezes: 0, days: {}, ach: {},
      stats: { wins: 0, races: 0, bagels: 0, answers: 0, correct: 0, drifts: 0, subjects: {} } };
  }
  function int(v, lo, hi, d) {
    v = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
    if (!isFinite(v)) return d;
    v = Math.floor(v);
    return v < lo ? lo : v > hi ? hi : v;
  }
  var MAX_FREEZE = 2, KEEP = 14;
  function prune(st, now) {
    Object.keys(st.days).forEach(function (k) { var d = Number(k); if (d > now || d <= now - KEEP) delete st.days[k]; });
  }
  function dayRec(d) {
    var k = String(d), e = state.days[k];
    if (!e) { e = state.days[k] = { a: 0, c: 0, r: 0, k: 0, s: {} }; prune(state, d); if (!state.days[k]) state.days[k] = e; }
    return e;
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
    s.freezes = int(o.freezes, 0, MAX_FREEZE, 0);
    if (o.days && typeof o.days === 'object' && !Array.isArray(o.days)) {
      Object.keys(o.days).slice(0, 200).forEach(function (k) {
        var d = int(k, -1000000, 10000000, NaN), v = o.days[k];
        if (d !== d || String(d) !== k || !v || typeof v !== 'object') return;
        var e = { a: int(v.a, 0, MAX, 0), c: int(v.c, 0, MAX, 0), r: int(v.r, 0, MAX, 0), k: v.k ? 1 : 0, s: {} };
        if (e.c > e.a) e.c = e.a;
        if (v.s && typeof v.s === 'object') Object.keys(v.s).slice(0, 50).forEach(function (sk) {
          var p = v.s[sk];
          if (/^[a-z0-9_-]{1,32}$/i.test(sk) && Array.isArray(p)) { var a = int(p[0], 0, MAX, 0), c = Math.min(a, int(p[1], 0, MAX, 0)); e.s[sk] = [a, c]; }
        });
        s.days[k] = e;
      });
      prune(s, s.streak.lastDay !== null ? Math.max(today(), s.streak.lastDay) : today());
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
    var er = dayRec(today()); er.r = Math.min(MAX, er.r + n);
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
    else if (day === last + 2 && state.freezes > 0) { state.freezes -= 1; s.count += 1; }   /* one missed day, freeze spent */
    else if (day > last + 1) s.count = 1;
    else return streak();   /* clock went backwards: ignore */
    if (s.count % 7 === 0 && state.freezes < MAX_FREEZE) state.freezes += 1;   /* 1 freeze per 7-day streak, hold max 2 */
    s.lastDay = day;
    dayRec(day).k = 1;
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
    var dr = dayRec(today()); dr.a = Math.min(MAX, dr.a + 1); if (ok) dr.c = Math.min(MAX, dr.c + 1);
    if (extra && typeof extra.subject === 'string' && /^[a-z0-9_-]{1,32}$/i.test(extra.subject)) {
      var sk = extra.subject.toLowerCase();
      if (dr.s[sk] || Object.keys(dr.s).length < 50) { var q = dr.s[sk] || (dr.s[sk] = [0, 0]); q[0]++; if (ok) q[1]++; }
    }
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
    var rd = dayRec(today()); rd.r = Math.min(MAX, rd.r + earned); rd.a = Math.min(MAX, rd.a + total); rd.c = Math.min(MAX, rd.c + correct);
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

  function freezes() { return state.freezes; }
  /* Streak as the player would see it today: alive if last check-in was today, yesterday, or one missed day with a freeze held. */
  function liveStreak(now) {
    var last = state.streak.lastDay;
    if (last === null || last === undefined || state.streak.count <= 0) return 0;
    var gap = now - last;
    if (gap <= 1) return state.streak.count;
    if (gap === 2 && state.freezes > 0) return state.streak.count;
    return 0;
  }
  function weeklyReport() {
    var now = today(), days = [], answered = 0, correct = 0, earned = 0, subj = {};
    for (var i = 6; i >= 0; i--) {
      var e = state.days[String(now - i)];
      days.push(!!(e && (e.k || e.a > 0)));
      if (!e) continue;
      answered += e.a; correct += e.c; earned += e.r;
      Object.keys(e.s).forEach(function (k) { var t = subj[k] || (subj[k] = [0, 0]); t[0] += e.s[k][0]; t[1] += e.s[k][1]; });
    }
    var best = null, weak = null, bs = -1, ws = 2;
    Object.keys(subj).sort().forEach(function (k) {
      if (subj[k][0] < 1) return;
      var acc = subj[k][1] / subj[k][0];
      if (acc > bs) { bs = acc; best = k; }
      if (acc < ws) { ws = acc; weak = k; }
    });
    if (best !== null && best === weak) weak = null;   /* one subject only: nothing to call weakest */
    return { days: days, answered: answered, correct: correct, accuracy: answered ? Math.round(correct * 100 / answered) : 0,
      bestSubject: best, weakestSubject: weak, streak: liveStreak(now), freezes: state.freezes, retainerEarned: earned };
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
    recordRace: recordRace, achievements: achievements, award: award, onChange: onChange, reset: reset,
    freezes: freezes, weeklyReport: weeklyReport };
  W.DDProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();

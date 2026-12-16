#!/usr/bin/env node
/* Gate for game/progression.js: streak, spending, race rewards, achievements, persistence with a fake localStorage. */
const assert = require('assert'), path = require('path');
const file = path.join(__dirname, '..', 'game', 'progression.js');
function fakeLS() { const m = {}; return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
function fresh(ls) { global.window = global; if (ls === undefined) delete global.localStorage; else global.localStorage = ls; delete require.cache[file]; require(file); return global.DDProgress; }
try {
  let ls = fakeLS(), P = fresh(ls);
  assert.strictEqual(P.balance(), 0);
  assert.deepStrictEqual(P.streak(), { count: 0, best: 0, lastDay: null });
  assert.strictEqual(P.achievements().length, 8);
  ['first-win', 'perfect-lap', 'rematch-redeemed', 'bagel-100', 'streak-3', 'streak-7', 'all-subjects', 'drift-master'].forEach(id => assert(P.achievements().some(a => a.id === id), id));
  // earn / spend
  let seen = []; const off = P.onChange(e => seen.push(e.type));
  P.earn(100, 't'); P.earn(-5); P.earn(NaN); assert.strictEqual(P.balance(), 100);
  assert.strictEqual(P.spend(30), true); assert.strictEqual(P.balance(), 70);
  assert.strictEqual(P.spend(71), false); assert.strictEqual(P.balance(), 70);
  assert.strictEqual(P.spend(-1), false); assert.strictEqual(P.spend('x'), false);
  assert.deepStrictEqual(seen, ['earn', 'spend']); off(); P.earn(1); assert.strictEqual(seen.length, 2);
  // streak
  P.reset();
  assert.strictEqual(P.checkIn(100).count, 1); assert.strictEqual(P.checkIn(100).count, 1);
  assert.strictEqual(P.checkIn(101).count, 2);
  assert(!P.achievements().find(a => a.id === 'streak-3').done);
  assert.strictEqual(P.checkIn(102).count, 3); assert(P.achievements().find(a => a.id === 'streak-3').done);
  assert.strictEqual(P.checkIn(99).count, 3);                 // clock backwards ignored
  assert.strictEqual(P.checkIn(110).count, 1); assert.strictEqual(P.streak().best, 3);
  for (let d = 111; d <= 116; d++) P.checkIn(d);
  assert.strictEqual(P.streak().count, 7); assert(P.achievements().find(a => a.id === 'streak-7').done);
  // race rewards
  P.reset();
  let r = P.recordRace({ place: 1, bagels: 3, correct: 4, total: 4, laps: 3 });
  assert.strictEqual(r.earned, 20 + 3 + 20 + 10); assert.strictEqual(P.balance(), 53);
  assert(r.achievements.includes('first-win') && r.achievements.includes('perfect-lap'));
  assert.strictEqual(P.recordRace({ place: 2, correct: 1, total: 4 }).earned, 14 + 5);
  assert.strictEqual(P.recordRace({ place: 3, correct: 0, total: 4 }).earned, 10);
  assert.strictEqual(P.recordRace({ place: 4 }).earned, 6 + 0);
  assert.strictEqual(P.recordRace({ place: 9, bagels: 2 }).earned, 6 + 2);
  assert.strictEqual(P.recordRace(null).earned, 6);
  // achievements
  P.reset();
  assert.strictEqual(P.recordRace({ place: 2, bagels: 60 }).achievements.length, 0);
  assert(P.recordRace({ place: 2, bagels: 40 }).achievements.includes('bagel-100'));
  assert.deepStrictEqual(P.recordAnswer(true, { rematchOk: true }), ['rematch-redeemed']);
  assert.deepStrictEqual(P.recordAnswer(true, { rematchOk: true }), []);
  assert(P.recordRace({ place: 4, drifts: 50 }).achievements.includes('drift-master'));
  P.reset();
  ['civpro', 'conlaw', 'contracts', 'crim', 'evidence', 'ny', 'property'].forEach(s => P.recordAnswer(true, { subject: s }));
  P.recordAnswer(false, { subject: 'torts' }); assert(!P.achievements().find(a => a.id === 'all-subjects').done);
  assert.deepStrictEqual(P.recordAnswer(true, { subject: 'torts' }), ['all-subjects']);
  assert.strictEqual(P.award('nope'), false); P.reset(); assert.strictEqual(P.award('first-win'), true); assert.strictEqual(P.award('first-win'), false);
  const a = P.achievements().find(x => x.id === 'first-win'); assert(a.done && Number.isInteger(a.doneDay));
  // persistence
  P.reset(); P.earn(77); P.checkIn(500); P.checkIn(501); P.award('bagel-100');
  assert(ls.m['docketdash.progress']);
  P = fresh(ls);
  assert.strictEqual(P.balance(), 77); assert.strictEqual(P.streak().count, 2); assert.strictEqual(P.streak().lastDay, 501);
  assert(P.achievements().find(x => x.id === 'bagel-100').done);
  // junk / clamping
  for (const junk of ['{', 'null', '[]', '"x"', JSON.stringify({ balance: -5, streak: { count: 'a', best: 1e99, lastDay: 'z' }, ach: { evil: 1, 'first-win': 'q' }, stats: { wins: -3, subjects: { '<b>': 1 } } })]) {
    ls = fakeLS(); ls.m['docketdash.progress'] = junk; P = fresh(ls);
    assert.strictEqual(P.balance(), 0, junk); assert.strictEqual(P.achievements().length, 8);
    assert(P.streak().count >= 0 && P.streak().best <= 100000);
    assert(!P.achievements().some(x => x.id === 'evil'));
  }
  ls = fakeLS(); ls.m['docketdash.progress'] = JSON.stringify({ balance: 1e15 }); assert.strictEqual(fresh(ls).balance(), 1e9);
  // no localStorage, and throwing localStorage: in-memory fallback
  P = fresh(undefined); P.earn(5); assert.strictEqual(P.balance(), 5);
  const bad = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } };
  P = fresh(bad); P.earn(9); assert.strictEqual(P.spend(4), true); assert.strictEqual(P.balance(), 5); P.reset();
  // listener errors do not break
  P.onChange(() => { throw new Error('x'); }); P.earn(1); assert.strictEqual(P.balance(), 1);
  console.log('progression checks passed');
} catch (e) { console.error('progression checks FAILED:', e && e.stack || e); process.exit(1); }

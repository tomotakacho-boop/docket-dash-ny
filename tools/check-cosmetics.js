#!/usr/bin/env node
/* Gate for game/cosmetics.js: catalog shape, validation, locked items rejected, unlock spending, persistence with a fake localStorage. */
const assert = require('assert'), path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..', 'game');
function fakeLS() { const m = {}; return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
function fresh(ls, withProgress) {
  global.window = global; if (ls === undefined) delete global.localStorage; else global.localStorage = ls; delete global.DDProgress;
  for (const f of ['cosmetics.js', 'progression.js']) delete require.cache[path.join(root, f)];
  if (withProgress) require(path.join(root, 'progression.js'));
  require(path.join(root, 'cosmetics.js')); return global.DDCosmetics;
}
try {
  let ls = fakeLS(), C = fresh(ls, true), P = global.DDProgress;
  // catalog
  assert.strictEqual(C.BODIES.length, 3); assert.deepStrictEqual(C.BODIES.map(b => b.id), ['coupe', 'hatch', 'wedge']);
  assert(C.PAINTS.length >= 12); assert.deepStrictEqual(C.PATTERNS.map(p => p.id), ['solid', 'stripes', 'checker', 'flames']);
  assert.deepStrictEqual(C.TOPPERS.map(p => p.id), ['none', 'gavel', 'scales', 'wig', 'barcard']);
  assert.deepStrictEqual(C.TRAILS.map(p => p.id), ['none', 'taxi', 'blue', 'violet', 'white']);
  for (const k of ['BODIES', 'PAINTS', 'PATTERNS', 'TOPPERS', 'TRAILS']) {
    const ids = new Set(); for (const it of C[k]) { assert(!ids.has(it.id)); ids.add(it.id); assert(it.name && Number.isInteger(it.cost)); assert(it.cost === 0 || (it.cost >= 40 && it.cost <= 400), it.id); }
  }
  C.PAINTS.concat(C.TRAILS).forEach(p => assert(/^#[0-9a-f]{6}$/i.test(p.hex)));
  // the 8 livery colors are free paints
  const src = fs.readFileSync(path.join(root, 'liveries.js'), 'utf8'); const lw = {}; new Function('window', src)(lw);
  assert.strictEqual(lw.DDLiveries.length, 8);
  lw.DDLiveries.forEach(l => { const p = C.PAINTS.find(x => x.hex.toLowerCase() === l.body.toLowerCase()); assert(p && p.cost === 0, l.id); });
  // defaults are free and valid
  const d = C.defaults(); assert.deepStrictEqual(C.get(), d);
  assert.deepStrictEqual(C.validate(d), d);
  assert(C.isUnlocked('body', d.body) && C.isUnlocked('paint', d.paint1) && C.isUnlocked('paint', d.paint2));
  // validate
  const v = C.validate({ body: 'tank', paint1: 5, paint2: 'gold-seal', pattern: null, number: 250, topper: 'x', trail: {}, nickname: 'A<b>&"\u0007\n  very long nickname indeed' });
  assert.strictEqual(v.body, 'coupe'); assert.strictEqual(v.paint1, d.paint1); assert.strictEqual(v.paint2, 'gold-seal');
  assert.strictEqual(v.number, 99); assert(!/[<>&\u0000-\u001f]/.test(v.nickname)); assert(v.nickname.length <= 16 && v.nickname.length > 0);
  assert.strictEqual(C.validate({ number: -4 }).number, 0); assert.strictEqual(C.validate({ number: '42' }).number, 42);
  assert.strictEqual(C.validate({ number: 'abc' }).number, d.number); assert.strictEqual(C.validate({ nickname: '<>&' }).nickname, d.nickname);
  assert.deepStrictEqual(C.validate(null), d); assert.deepStrictEqual(C.validate('x'), d); assert.deepStrictEqual(C.validate([1]), d);
  assert.strictEqual(C.validate({ nickname: 'x'.repeat(40) }).nickname.length, 16);
  // set: free items accepted, locked rejected
  let s = C.set({ paint1: 'rita-red', number: 12, nickname: 'Ada <3 & Co' });
  assert.strictEqual(s.paint1, 'rita-red'); assert.strictEqual(s.number, 12); assert(!/[<>&]/.test(s.nickname));
  s = C.set({ body: 'wedge', pattern: 'flames', topper: 'wig', trail: 'white', paint2: 'chrome-black' });
  assert.deepStrictEqual([s.body, s.pattern, s.topper, s.trail, s.paint2], ['coupe', 'solid', 'none', 'none', 'night-navy']);
  assert.strictEqual(C.set({ body: 'nope' }).body, 'coupe'); assert.strictEqual(C.set(null).body, 'coupe');
  // unlock spends retainer
  assert.strictEqual(C.costOf('topper', 'gavel'), 80); assert.strictEqual(C.costOf('topper', 'zzz'), -1);
  assert.strictEqual(C.unlock('topper', 'gavel'), false); assert.strictEqual(P.balance(), 0); assert(!C.isUnlocked('topper', 'gavel'));
  P.earn(200);
  assert.strictEqual(C.unlock('topper', 'gavel'), true); assert.strictEqual(P.balance(), 120); assert(C.isUnlocked('topper', 'gavel'));
  assert.strictEqual(C.unlock('topper', 'gavel'), true); assert.strictEqual(P.balance(), 120);   // no double charge
  assert.strictEqual(C.unlock('body', 'coupe'), true); assert.strictEqual(P.balance(), 120);      // free
  assert.strictEqual(C.unlock('body', 'ghost'), false); assert.strictEqual(C.unlock('wheels', 'x'), false);
  assert.strictEqual(C.unlock('toppers', 'scales'), true); assert.strictEqual(P.balance(), 0);     // plural kind accepted
  assert.strictEqual(C.set({ topper: 'gavel' }).topper, 'gavel');
  const sm = C.summary(); assert(sm.owned > 0 && sm.owned < sm.total); assert.strictEqual(sm.current.topper, 'gavel');
  // persistence
  C.set({ number: 33, nickname: 'Persisted' });
  assert(ls.m['docketdash.cosmetics']);
  C = fresh(ls, true);
  assert.strictEqual(C.get().topper, 'gavel'); assert.strictEqual(C.get().number, 33); assert.strictEqual(C.get().nickname, 'Persisted');
  assert(C.isUnlocked('topper', 'scales')); assert(!C.isUnlocked('topper', 'wig'));
  // tampered storage: locked item equipped is dropped, junk ignored
  ls = fakeLS(); ls.m['docketdash.cosmetics'] = JSON.stringify({ cur: { body: 'wedge', topper: 'barcard', number: 5 }, owned: { body: ['hatch', 'bogus'], trail: 'x' } });
  C = fresh(ls, true); assert.strictEqual(C.get().body, 'coupe'); assert.strictEqual(C.get().topper, 'none'); assert.strictEqual(C.get().number, 5);
  assert(C.isUnlocked('body', 'hatch') && !C.isUnlocked('body', 'bogus'));
  for (const junk of ['{', 'null', '[]', '7']) { ls = fakeLS(); ls.m['docketdash.cosmetics'] = junk; assert.deepStrictEqual(fresh(ls, false).get(), d, junk); }
  // no DDProgress: priced unlock is free of charge; no localStorage / throwing localStorage
  C = fresh(undefined, false); assert.strictEqual(C.unlock('trail', 'taxi'), true); assert.strictEqual(C.set({ trail: 'taxi' }).trail, 'taxi');
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  C = fresh(bad, false); assert.strictEqual(C.set({ number: 8 }).number, 8);
  console.log('cosmetics checks passed');
} catch (e) { console.error('cosmetics checks FAILED:', e && e.stack || e); process.exit(1); }

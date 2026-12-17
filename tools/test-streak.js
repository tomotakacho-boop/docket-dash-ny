// node tools/test-streak.js - streak freeze + weeklyReport (DDProgress) and DDUI.streak against a fake DOM
const assert = require('assert'), path = require('path');
const pf = path.join(__dirname, '..', 'game', 'progression.js'), uf = path.join(__dirname, '..', 'game', 'ui', 'streak.js');
const KEY = 'docketdash.progress';
function fakeLS() { const m = {}; return { m, getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
function fresh(ls) { global.window = global; if (ls === undefined) delete global.localStorage; else global.localStorage = ls; delete require.cache[pf]; require(pf); return global.DDProgress; }
const realNow = Date.now; let DAY = 20000;
Date.now = () => DAY * 864e5 + 3600e3;
const st = P => ({ c: P.streak().count, f: P.freezes() });

// missed day with a freeze: survives, freeze spent
let P = fresh(fakeLS());
for (let d = 100; d <= 106; d++) P.checkIn(d);
assert.deepStrictEqual(st(P), { c: 7, f: 1 }, '7-day streak earns 1 freeze');
assert.strictEqual(P.checkIn(108).count, 8); assert.strictEqual(P.freezes(), 0);
// missed day without a freeze: resets
P = fresh(fakeLS()); P.checkIn(100); P.checkIn(101); assert.strictEqual(P.freezes(), 0);
assert.strictEqual(P.checkIn(103).count, 1);
// two missed days with a freeze: resets, freeze kept
P = fresh(fakeLS()); for (let d = 100; d <= 106; d++) P.checkIn(d);
assert.strictEqual(P.checkIn(109).count, 1); assert.strictEqual(P.freezes(), 1);
// max 2 held; 21-day streak
P = fresh(fakeLS()); for (let d = 0; d < 28; d++) P.checkIn(500 + d);
assert.strictEqual(P.freezes(), 2); assert.strictEqual(P.streak().count, 28);
// same-day / backwards check-ins never change freezes
P.checkIn(527); P.checkIn(400); assert.deepStrictEqual(st(P), { c: 28, f: 2 });
// freeze use is deterministic: same stored state, same outcome
DAY = 108; let ls = fakeLS(); P = fresh(ls); for (let d = 100; d <= 106; d++) P.checkIn(d);
const snap = ls.m[KEY]; P.checkIn(108); const a = ls.m[KEY];
ls = fakeLS(); ls.m[KEY] = snap; P = fresh(ls); P.checkIn(108); assert.strictEqual(ls.m[KEY], a);

// weeklyReport
DAY = 20000; P = fresh(fakeLS());
let r = P.weeklyReport();
assert.deepStrictEqual(r, { days: [false, false, false, false, false, false, false], answered: 0, correct: 0, accuracy: 0, bestSubject: null, weakestSubject: null, streak: 0, freezes: 0, retainerEarned: 0 });
P.recordAnswer(true, { subject: 'torts' }); P.recordAnswer(true, { subject: 'torts' }); P.recordAnswer(false, { subject: 'evidence' }); P.recordAnswer(true, { subject: 'crim' });
P.earn(25, 't'); P.checkIn(DAY);
r = P.weeklyReport();
assert.strictEqual(r.answered, 4); assert.strictEqual(r.correct, 3); assert.strictEqual(r.accuracy, 75);
assert.strictEqual(r.bestSubject, 'crim'); assert.strictEqual(r.weakestSubject, 'evidence');
assert.strictEqual(r.retainerEarned, 25); assert.strictEqual(r.streak, 1); assert.strictEqual(r.days[6], true); assert.strictEqual(r.days.length, 7);
const rr = P.recordRace({ place: 1, correct: 2, total: 3 });
r = P.weeklyReport(); assert.strictEqual(r.answered, 7); assert.strictEqual(r.correct, 5); assert.strictEqual(r.retainerEarned, 25 + rr.earned);
// days roll by clock; old days fall out; streak display goes stale
DAY = 20003; r = P.weeklyReport(); assert.strictEqual(r.days[6], false); assert.strictEqual(r.days[3], true); assert.strictEqual(r.answered, 7); assert.strictEqual(r.streak, 0);
DAY = 20007; r = P.weeklyReport(); assert.strictEqual(r.answered, 0, '7 days later it is out of the week');
// live streak with a freeze: one missed day still shows alive, two do not
DAY = 100; P = fresh(fakeLS()); for (let d = 94; d <= 100; d++) P.checkIn(d);
DAY = 102; assert.strictEqual(P.weeklyReport().streak, 7); DAY = 103; assert.strictEqual(P.weeklyReport().streak, 0);
// clock edges: midnight UTC boundary, negative / huge / NaN clock
DAY = 20000; Date.now = () => 20000 * 864e5 - 1; assert.strictEqual(P.checkIn().lastDay, 19999);
Date.now = () => 20000 * 864e5; assert.strictEqual(P.checkIn().lastDay, 20000);
Date.now = () => NaN; assert.doesNotThrow(() => { P.weeklyReport(); P.recordAnswer(true); });
Date.now = () => 1e20; assert.doesNotThrow(() => { P.weeklyReport(); P.recordAnswer(true); });
Date.now = () => DAY * 864e5;
// bounded to 14 days
P = fresh(ls = fakeLS());
for (let d = 1; d <= 40; d++) { DAY = 30000 + d; P.recordAnswer(true, { subject: 'torts' }); }
assert(Object.keys(JSON.parse(ls.m[KEY]).days).length <= 14);

// old saves load unchanged; junk is clamped
DAY = 20000; ls = fakeLS();
ls.m[KEY] = JSON.stringify({ balance: 12, streak: { count: 4, best: 6, lastDay: 19999 }, ach: { 'first-win': 5 }, stats: { wins: 1, races: 2, bagels: 3, answers: 9, correct: 7, drifts: 0, subjects: { torts: 2 } } });
P = fresh(ls); assert.strictEqual(P.balance(), 12); assert.deepStrictEqual(P.streak(), { count: 4, best: 6, lastDay: 19999 }); assert.strictEqual(P.freezes(), 0);
assert(P.achievements().find(x => x.id === 'first-win').done); assert.strictEqual(P.weeklyReport().streak, 4);
for (const junk of [{ freezes: 99, days: 'x' }, { freezes: -1, days: [] }, { freezes: 'a', days: { a: 1, '5': 'z', '20000': { a: -4, c: 'q', r: 1e99, s: { '<b>': [1, 1], torts: 'x' } } } }]) {
  ls = fakeLS(); ls.m[KEY] = JSON.stringify(junk); P = fresh(ls);
  assert(P.freezes() >= 0 && P.freezes() <= 2); assert.doesNotThrow(() => P.weeklyReport());
  assert(P.weeklyReport().retainerEarned <= 1e9);
}
// bad storage
const bad = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } };
P = fresh(bad); P.recordAnswer(true, { subject: 'torts' }); assert.strictEqual(P.weeklyReport().answered, 1);
P = fresh(undefined); P.checkIn(1); P.checkIn(2); assert.strictEqual(P.streak().count, 2);

// UI against a fake DOM
function el(tag) {
  const e = { tag, children: [], attrs: {}, className: '', _t: null,
    appendChild(c) { e.children.push(c); return c; }, setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
global.document = { createElement: el }; global.DDUI = {};
delete require.cache[uf]; require(uf);
const S = global.DDUI.streak; assert(S && typeof S.render === 'function' && typeof S.badge === 'function');
const walk = (n, f) => { f(n); n.children.forEach(c => walk(c, f)); };
const find = (n, c) => { const o = []; walk(n, x => { if ((' ' + x.className + ' ').includes(' ' + c + ' ')) o.push(x); }); return o; };
DAY = 20000; Date.now = () => DAY * 864e5; P = fresh(fakeLS());
P.recordAnswer(true, { subject: 'torts' }); P.checkIn(DAY);
let host = el('div'), box = S.render(host);
assert.strictEqual(host.children.length, 1); assert.strictEqual(box.attrs['aria-label'], 'Study streak');
assert.strictEqual(find(box, 'ds-dot').length, 7); assert.strictEqual(find(box, 'ds-done').length, 1);
find(box, 'ds-dot').forEach(d => assert(/: (studied|not studied)$/.test(d.attrs['aria-label'])));
assert(/1 day streak/.test(box.textContent) && /Torts/.test(box.textContent) && /Accuracy100%/.test(box.textContent));
S.render(host); assert.strictEqual(host.children.length, 1, 'render replaces, not appends');
const b = S.badge(); assert.strictEqual(b.attrs.role, 'img'); assert(/1 day study streak/.test(b.attrs['aria-label']));
// no innerHTML used
assert(!/innerHTML|eval\(|http:\/\//.test(require('fs').readFileSync(uf, 'utf8')));
// missing / throwing DDProgress degrades
global.DDProgress = undefined; box = S.render(el('div')); assert(/not available/.test(box.textContent)); assert.strictEqual(S.badge().attrs['aria-label'], '0 days study streak');
global.DDProgress = { weeklyReport() { throw new Error('x'); } }; assert.doesNotThrow(() => { S.render(el('div')); S.badge(); });
assert.strictEqual(S.render(null), null);
Date.now = realNow;
console.log('streak ok');

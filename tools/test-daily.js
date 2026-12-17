// node tools/test-daily.js - exercises game/ui/daily.js with fake DOM and storage
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, attrs: {}, listeners: {}, className: '', disabled: false, type: '', _t: null,
    appendChild(c) { e.children.push(c); return c; }, setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); }, click() { if (!e.disabled) (e.listeners.click || []).forEach(f => f({})); } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
const all = (n, p, r = []) => { if (p(n)) r.push(n); n.children.forEach(c => all(c, p, r)); return r; };
const cls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
global.document = { createElement: el };
const mk = (n) => Array.from({ length: n }, (_, i) => ({ id: 'q' + String(i).padStart(3, '0'), t: 'torts', lvl: (i * 7) % 3 + 1 }));
const pool = mk(100);
global.BAR_DATA = { questions: pool };
global.DDSRS = require('../game/srs.js');
const checkins = []; global.DDProgress = { checkIn: d => checkins.push(d) };
const D = require('../game/ui/daily.js');
const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);

(function determinism() {
  const a = D.ids(20000), b = D.ids(20000);
  assert.strictEqual(a.length, 12); assert.deepStrictEqual(a, b);
  assert.strictEqual(D.seedForDay(5), D.seedForDay(5));
  const lv = id => pool.find(q => q.id === id).lvl;
  for (let i = 1; i < a.length; i++) assert(lv(a[i]) >= lv(a[i - 1]), 'easy to hard');
  global.BAR_DATA = { questions: pool.slice().reverse() };
  assert.deepStrictEqual(D.ids(20000), a, 'pool reorder');
  global.BAR_DATA = { questions: pool };
  assert.notDeepStrictEqual(D.ids(20001), a, 'different day differs');
  assert.notStrictEqual(D.seedForDay(20000), D.seedForDay(20001));
})();

(function recordRoundtrip() {
  assert.strictEqual(D.result(), null);
  assert(!D.record({ correct: 13, total: 12 })); assert(!D.record(null)); assert(!D.record({ correct: 'x', total: 12 }));
  assert(D.record({ correct: 10, total: 12 }));
  assert.deepStrictEqual(D.result(), { day: today, correct: 10, total: 12 });
  assert.deepStrictEqual(checkins, [today]);
  D.record({ correct: 8, total: 12 }); assert.strictEqual(D.result().correct, 10, 'keeps best');
  for (let d = 1; d <= 40; d++) D.record({ day: today - d, correct: 1, total: 12 });
  assert.strictEqual(JSON.parse(store['docketdash.daily']).length, 30, 'keeps last 30');
})();

(function ui() {
  const host = el('div'), started = [];
  D.render(host, { start: ids => started.push(ids) });
  assert.strictEqual(cls(host, 'dl-status')[0].textContent, 'Done today: 10/12');
  assert.strictEqual(cls(host, 'dl-streak')[0].textContent, 'Streak: 30 days');
  assert(/^Next challenge in \d+h \d+m$/.test(cls(host, 'dl-count')[0].textContent));
  assert(cls(host, 'dl-sub')[0].textContent.includes('12 questions, same for everyone'));
  cls(host, 'dl-start')[0].click();
  assert.deepStrictEqual(started[0], D.ids(today));
  store['docketdash.daily'] = '[]'; D.render(host, { start() {} });
  assert.strictEqual(cls(host, 'dl-status')[0].textContent, 'Not done yet today'); assert.strictEqual(cls(host, 'dl-streak').length, 0);
  assert.strictEqual(cls(host, 'dl-start')[0].textContent, 'Start');
})();

(function otherPack() {
  const mixed = [
    { id: 'lr1', t: 'lr', lvl: 1 },
    { id: 'rc1', t: 'rc', lvl: 2 },
    { id: 'x1', t: 'other', lvl: 1 }
  ];
  global.DD = { D: { questions: mixed }, packId: function () { return 'lsat'; } };
  global.DDPacks = { active: function () { return { id: 'lsat', subjects: [{ id: 'lr' }, { id: 'rc' }] }; } };
  global.DDSRS = require('../game/srs.js');
  const ids = D.ids(20000);
  assert.deepStrictEqual(ids.slice().sort(), ['lr1', 'rc1']);
  delete global.DD; delete global.DDPacks;
  global.DDSRS = require('../game/srs.js');
})();

(function junk() {
  for (const j of ['not json', '{"a":1}', '[1,null,{"day":"x"},{"day":1,"correct":5,"total":3}]', 'null']) {
    store['docketdash.daily'] = j; assert.strictEqual(D.result(), null);
    const host = el('div'); D.render(host, {}); assert.strictEqual(cls(host, 'dl-status')[0].textContent, 'Not done yet today');
  }
  global.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  assert.strictEqual(D.result(), null); assert.strictEqual(D.record({ correct: 1, total: 2 }), false);
  delete global.DDSRS; assert.deepStrictEqual(D.ids(1), []);
  const host = el('div'); D.render(host, { start() { throw new Error('x'); } }); cls(host, 'dl-start')[0].click();
})();
console.log('test-daily ok');

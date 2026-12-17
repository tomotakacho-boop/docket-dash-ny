// node tools/test-confidence.js - DDUI.confidence against a fake DOM with a manual MutationObserver
const assert = require('assert');
const { create } = require('../game/ui/confidence.js');
function el(tag) {
  const e = { tag, children: [], parentNode: null, cls: new Set(), attrs: {}, listeners: {}, textContent: '', className: '',
    classList: { add: c => e.cls.add(c), remove: c => e.cls.delete(c), contains: c => e.cls.has(c) },
    setAttribute(k, v) { e.attrs[k] = v; }, getAttribute(k) { return k in e.attrs ? e.attrs[k] : null; },
    appendChild(c) { c.parentNode = e; e.children.push(c); return c; },
    insertBefore(c, ref) { c.parentNode = e; const i = ref ? e.children.indexOf(ref) : -1; if (i < 0) e.children.push(c); else e.children.splice(i, 0, c); return c; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); }, click() { (e.listeners.click || []).forEach(f => f({})); } };
  return e;
}
function world(ls) {
  const ids = {}; ['quiz', 'quizcard', 'quizout', 'quizgo'].forEach(i => ids[i] = el('div')); ids.quizout.appendChild(ids.quizgo);
  ids.quiz.cls.add('hidden');
  let cb = null, timers = [], tid = 0;
  const win = { document: { getElementById: i => ids[i] || null, createElement: t => el(t) }, listeners: {}, localStorage: ls,
    addEventListener(t, f) { (win.listeners[t] = win.listeners[t] || []).push(f); } };
  const MO = function (f) { cb = f; this.observe = () => {}; };
  const api = create(win, { MutationObserver: MO, setTimeout: (f, ms) => { timers.push({ f, ms, id: ++tid }); return tid; }, clearTimeout: id => { timers = timers.filter(t => t.id !== id); } });
  const w = { ids, win, api, timers: () => timers, mut() { cb && cb(); },
    key(k, extra) { (win.listeners.keydown || []).forEach(f => f(Object.assign({ key: k }, extra))); },
    open() { ids.quiz.cls.delete('hidden'); ids.quizcard.cls = new Set(); w.mut(); },
    answer(good) { ids.quizcard.cls.add(good ? 'good' : 'bad'); w.mut(); },
    close() { ids.quiz.cls.add('hidden'); w.mut(); } };
  return w;
}
const row = w => w.ids.quizout.children.find(c => c.className.indexOf('dd-conf') === 0);
(function attachBuilds() {
  const w = world(); w.api.attach(); w.open();
  assert(!row(w), 'no row before an answer');
  w.answer(true); const r = row(w); assert(r && r.className.indexOf('dd-conf') >= 0, 'row built');
  assert(w.ids.quizout.children.indexOf(row(w)) === w.ids.quizout.children.indexOf(w.ids.quizgo) - 1, 'row sits before the go button');
  assert(!r.cls.has('hidden')); assert.strictEqual(r.children.length, 2);
  assert.deepStrictEqual(r.children.map(b => b.children[1].textContent), ['Sure', 'Guessing']);
  assert.deepStrictEqual(r.children.map(b => b.children[0].textContent), ['S', 'G']);
  assert.strictEqual(w.timers().length, 1); assert.strictEqual(w.timers()[0].ms, 3000);
})();
(function keyG() {
  const w = world(); w.api.attach(); w.api.setQid('q9'); w.open(); w.answer(false);
  w.key('1'); w.key('2'); w.key('s', { ctrlKey: true }); assert.strictEqual(w.api.last, null, 'digits/modified keys ignored');
  w.key('G'); assert.deepStrictEqual(w.api.last, { qid: 'q9', conf: 'guess', ok: false });
  assert(row(w).cls.has('hidden')); assert.strictEqual(w.timers().length, 0, 'timer cleared');
  w.key('s'); assert.strictEqual(w.api.last.conf, 'guess', 'only one choice per question');
})();
(function keyS_click_timeout_dismiss() {
  let w = world(); w.api.attach(); w.open(); w.answer(true); w.key('s'); assert.strictEqual(w.api.last.conf, 'sure'); assert.strictEqual(w.api.last.ok, true);
  w = world(); w.api.attach(); w.open(); w.answer(true); row(w).children[1].click(); assert.strictEqual(w.api.last.conf, 'guess', 'click Guessing');
  w = world(); w.api.attach(); w.open(); w.answer(true); w.timers()[0].f(); assert.strictEqual(w.api.last.conf, 'sure', '3 s default');
  w = world(); w.api.attach(); w.open(); w.answer(true); w.close(); assert.strictEqual(w.api.last.conf, 'sure', 'dismiss (Space/Enter) defaults to Sure');
  assert.strictEqual(w.timers().length, 0);
})();
(function nextQuestionAndAttrQid() {
  const w = world(); w.api.attach(); w.open(); w.ids.quizcard.attrs['data-qid'] = 'a1'; w.answer(true); w.key('g'); assert.strictEqual(w.api.last.qid, 'a1');
  w.ids.quizcard.cls = new Set(); w.mut(); w.ids.quizcard.attrs['data-qid'] = 'a2'; w.answer(false); assert(!row(w).cls.has('hidden'), 'row shows again for next question');
  w.mut(); w.mut(); assert.strictEqual(w.timers().length, 1, 'repeated mutations do not re-arm');
  w.key('s'); assert.deepStrictEqual(w.api.last, { qid: 'a2', conf: 'sure', ok: false });
})();
(function takeFlushes() {
  const w = world(); w.api.attach(); w.open(); w.answer(true);
  assert.strictEqual(w.api.take('q1'), 'sure', 'take flushes a pending choice as sure'); assert.strictEqual(w.api.take('q1'), null, 'consumed');
  const v = world(); v.api.attach(); v.open(); v.answer(true); v.key('g'); assert.strictEqual(v.api.take('zz'), 'guess', 'qid null on last matches any id');
  const u = world(); u.api.attach(); u.api.setQid('A'); u.open(); u.answer(true); u.key('g'); assert.strictEqual(u.api.take('B'), null, 'mismatched qid ignored');
})();
(function toggle() {
  const store = {}; const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  let w = world(ls); assert.strictEqual(w.api.isEnabled(), true, 'default on');
  w.api.attach(); w.api.setEnabled(false); assert.strictEqual(store['docketdash.confidence'], '0');
  w.open(); w.answer(true); assert(!row(w), 'no row when off'); assert.strictEqual(w.api.take('x'), null);
  w = world(ls); assert.strictEqual(w.api.isEnabled(), false, 'persisted off'); w.api.setEnabled(true); assert.strictEqual(store['docketdash.confidence'], '1');
  w = world(ls); w.api.attach(); w.open(); w.answer(true); assert(row(w), 'on again');
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } }; w = world(bad); assert.strictEqual(w.api.isEnabled(), true, 'storage errors = default on'); w.api.setEnabled(false);
})();
(function defensive() {
  const win = { document: { getElementById: () => null, createElement: el }, addEventListener() {} };
  const a = create(win, {}); assert.doesNotThrow(() => { a.attach(); a._sync(); a.take(); a.setQid('x'); });
  const nodoc = create({}, {}); assert.doesNotThrow(() => nodoc.attach());
})();
// SRS contract used by the engine
const S = require('../game/srs.js');
assert(S.review(S.fresh(), 'good', 10, { conf: null, rand: () => .5 }).iv === 1);
console.log('confidence tests passed');

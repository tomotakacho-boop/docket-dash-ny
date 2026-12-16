// node tools/test-plan.js - unit tests for game/ui/plan.js compute() plus a render smoke test with a fake DOM
const assert = require('assert');
const plan = require('../game/ui/plan.js');
const C = plan.compute;
const mk = (n, t) => Array.from({ length: n }, (_, i) => ({ id: 'q' + i, t: t || (i % 2 ? 'torts' : 'crim') }));
const D = 20000;

(function noExam() {
  const r = C(mk(100), {}, D, undefined);
  assert.strictEqual(r.state, 'none'); assert.strictEqual(r.daysLeft, null); assert.strictEqual(r.target, null);
  assert.strictEqual(r.unseen, 100); assert(/exam date/i.test(r.sentence));
})();
(function examToday() {
  const r = C(mk(100), {}, D, D);
  assert.strictEqual(r.state, 'today'); assert.strictEqual(r.daysLeft, 0); assert.strictEqual(r.target, null);
})();
(function examPassed() {
  const r = C(mk(100), {}, D, D - 5);
  assert.strictEqual(r.state, 'passed'); assert.strictEqual(r.daysLeft, null); assert.strictEqual(r.target, null);
})();
(function examFar() {
  let r = C(mk(1000), {}, D, D + 33);          // window 30 -> ceil(1000/30)=34
  assert.strictEqual(r.state, 'upcoming'); assert.strictEqual(r.daysLeft, 33); assert.strictEqual(r.target, 34);
  assert(r.sentence.indexOf('Do about 34 questions a day to finish a first pass 3 days before the exam') === 0);
  r = C(mk(50), {}, D, D + 400); assert.strictEqual(r.target, 10, 'min 10');
  r = C(mk(5000), {}, D, D + 5); assert.strictEqual(r.target, 120, 'max 120');
  r = C(mk(100), {}, D, D + 2); assert.strictEqual(r.target, 100, 'window floors at 1 day');
})();
(function emptySaves() {
  const r = C(mk(40), {}, D, D + 10);
  assert.strictEqual(r.seen, 0); assert.strictEqual(r.due, 0); assert.strictEqual(r.unseen, 40); assert.deepStrictEqual(r.weakest, []);
  assert.strictEqual(r.target, 10);
  const e = C([], {}, D, D + 10); assert.strictEqual(e.total, 0); assert.strictEqual(e.target, null);
  assert.doesNotThrow(() => C(null, null, D, D + 10));
})();
(function allSeen() {
  const qs = mk(20), saves = {};
  qs.forEach(q => { saves[q.id] = { ease: 2.5, iv: 5, due: D + 4, reps: 2, lapses: 0, step: 0, last: D - 1, seen: 2, ok: 2 }; });
  let r = C(qs, saves, D, D + 30);
  assert.strictEqual(r.unseen, 0); assert.strictEqual(r.due, 0); assert.strictEqual(r.target, null); assert(/caught up/i.test(r.sentence));
  assert.strictEqual(r.weakest.length, 2);
  qs.slice(0, 6).forEach(q => { saves[q.id].due = D - 1; });
  r = C(qs, saves, D, D + 30); assert.strictEqual(r.due, 6); assert.strictEqual(r.target, 10);
})();
(function weakestOrder() {
  const qs = [{ id: 'a', t: 'torts' }, { id: 'b', t: 'crim' }, { id: 'c', t: 'contracts' }, { id: 'd', t: 'evidence' }];
  const good = { ease: 2.5, iv: 30, due: D + 30, reps: 5, lapses: 0, step: 0, last: D, seen: 6, ok: 6 };
  const bad = { ease: 1.5, iv: 1, due: D, reps: 0, lapses: 4, step: 0, last: D - 20, seen: 6, ok: 1 };
  const r = C(qs, { a: good, b: bad, c: Object.assign({}, bad, { lapses: 0 }) }, D, D + 20);
  assert.strictEqual(r.weakest[0].id, 'crim'); assert.strictEqual(r.weakest.length, 2); assert(r.weakest.every(w => w.id !== 'd'), 'unseen topic excluded');
})();

(function renderSmoke() {
  function el(tag) {
    const e = { tag, children: [], style: {}, dataset: {}, attrs: {}, listeners: {}, className: '', _t: '',
      appendChild(c) { e.children.push(c); return c; }, setAttribute(k, v) { e.attrs[k] = String(v); },
      addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); }, focus() { el.focused = e; } };
    Object.defineProperty(e, 'textContent', { get() { return e.children.length ? e.children.map(c => c.textContent).join('|') : e._t; }, set(v) { e._t = String(v); e.children = []; } });
    return e;
  }
  const dateInput = el('input'), study = { querySelector: () => dateInput }, host = el('div');
  global.document = { createElement: el, getElementById: id => id === 'study' ? study : null };
  global.BAR_DATA = { questions: mk(30) };
  plan.render(host);
  assert(/Study plan/.test(host.textContent)); assert(/First pass: 0\/30/.test(host.textContent));
  const btn = host.children.find(c => c.tag === 'button'); assert(btn, 'prompt button when no exam');
  btn.listeners.click[0](); assert.strictEqual(el.focused, dateInput);
  assert.doesNotThrow(() => plan.render(undefined));
  delete global.document; delete global.BAR_DATA;
  assert.doesNotThrow(() => plan.render(host));
})();
console.log('test-plan: all passed');

// node tools/test-quiz-ui.js - exercises game/ui/quiz.js against a fake DOM
const assert = require('assert');
const { create } = require('../game/ui/quiz.js');
function el(tag) {
  const e = { tag, children: [], cls: new Set(), style: {}, listeners: {}, textContent: '', disabled: false, className: '', scrollTop: 0, href: '',
    get firstElementChild() { return this.children[0]; }, get lastElementChild() { return this.children[this.children.length - 1]; },
    classList: { add: c => e.cls.add(c), remove: c => e.cls.delete(c), contains: c => e.cls.has(c) },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    removeEventListener(t, f) { e.listeners[t] = (e.listeners[t] || []).filter(x => x !== f); },
    querySelectorAll() { return e.children; }, focus() {}, click() { (e.listeners.click || []).slice().forEach(f => f({})); } };
  return e;
}
function world() {
  const ids = {}; ['quiz','quizcard','quizopts','quiztag','quizq','quizbar','quizbonus','quizexit','quizout','quizhead','quizwhy','quizx','quizsrc','quizgo','toast'].forEach(i => ids[i] = el('x'));
  ids.quiz.cls.add('hidden'); ids.quizout.cls.add('hidden');
  ids.quizbar.children = [el('i')];
  for (let i = 0; i < 4; i++) { const b = el('button'); b.className = 'ans'; b.cls = new Set(); b.children = [el('b'), el('span')]; ids.quizopts.children.push(b); }
  const win = { document: { getElementById: i => ids[i] || null }, performance: { now: () => Date.now() }, listeners: {},
    addEventListener(t, f) { (win.listeners[t] = win.listeners[t] || []).push(f); }, removeEventListener(t, f) { win.listeners[t] = (win.listeners[t] || []).filter(x => x !== f); } };
  return { ids, win, btns: ids.quizopts.children };
}
const Q = { id: 't1', t: 'civpro', q: 'Stem?', a: 'RIGHT', d: ['w1', 'w2', 'w3'], why: 'Because.', src: 'FRCP 1', url: 'https://x/y' };
const idxOf = (w, t) => w.btns.findIndex(b => b.children[1].textContent === t);

(function correct() {
  const w = world(), ask = create(w.win); let got = null;
  ask(Q, r => got = r);
  assert(!w.ids.quiz.cls.has('hidden'));
  const ri = idxOf(w, 'RIGHT'); assert(ri >= 0);
  w.btns[ri].click();
  assert.strictEqual(got, null, 'cb waits for dismiss');
  assert.strictEqual(w.ids.quizcard.className, 'card good');
  assert(w.btns[ri].cls.has('right')); assert(!w.ids.quizout.cls.has('hidden'));
  w.ids.quizgo.click();
  assert(got.correct === true && got.choice === ri && typeof got.ms === 'number');
  assert(w.ids.quiz.cls.has('hidden')); assert.strictEqual((w.win.listeners.keydown || []).length, 0);
})();
(function wrong() {
  const w = world(), ask = create(w.win); let got = null, early = null;
  ask(Q, r => got = r, { onAnswer: r => early = r });
  const wi = idxOf(w, 'w2'); w.btns[wi].click();
  assert(early && early.correct === false);
  assert.strictEqual(w.ids.quizcard.className, 'card bad'); assert.strictEqual(w.ids.quizwhy.textContent, 'Because.');
  assert.strictEqual(w.ids.quizsrc.href, 'https://x/y');
  w.btns[idxOf(w, 'RIGHT')].click(); assert.strictEqual(early.choice, wi, 'second click ignored');
  w.win.listeners.keydown[0]({ key: 'Enter', preventDefault() {} });
  assert(got.correct === false && got.choice === wi);
})();
(function keys() {
  const w = world(), ask = create(w.win); let got = null;
  ask(Q, r => got = r, { shuffle: false });
  w.win.listeners.keydown[0]({ key: '1', preventDefault() {}, stopImmediatePropagation() {} });
  w.ids.quizgo.click(); assert(got.correct && got.choice === 0);
})();
(function cancel() {
  const w = world(), ask = create(w.win); let called = false;
  const h = ask(Q, () => called = true); h.cancel();
  assert(w.ids.quiz.cls.has('hidden')); assert.strictEqual((w.win.listeners.keydown || []).length, 0);
  w.btns[0].click(); w.ids.quizgo.click(); assert(!called);
  const w2 = world(), ask2 = create(w2.win); const h2 = ask2(Q, () => { called = true; }); w2.btns[0].click(); h2.cancel(); w2.ids.quizgo.click(); assert(!called);
})();
(function bad() { const w = world(); assert.doesNotThrow(() => create(w.win)(null, () => {}).cancel()); assert.doesNotThrow(() => create({})({q:'a',a:'b',d:[]}, () => {}).cancel()); })();
console.log('quiz ui tests ok');

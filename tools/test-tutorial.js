// node tools/test-tutorial.js - exercises game/ui/tutorial.js against a minimal fake DOM, simulated ddtutorial events and fake timers
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], parentNode: null, attrs: {}, listeners: {}, className: '', hidden: false, id: '', type: '', _t: null,
    appendChild(c) { c.parentNode = e; e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); c.parentNode = null; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    click() { (e.listeners.click || []).slice().forEach(f => f({})); }, focus() { throw new Error('tutorial must not take focus'); } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
const byCls = (n, c) => { const r = []; walk(n, x => { if ((' ' + x.className + ' ').includes(' ' + c + ' ')) r.push(x); }); return r; };
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };

// fake timers
let now = 0, tid = 0, timers = [];
global.setTimeout = (f, ms) => { timers.push({ id: ++tid, at: now + ms, f }); return tid; };
global.clearTimeout = id => { timers = timers.filter(t => t.id !== id); };
const tick = ms => { const end = now + ms; for (;;) { const n = timers.filter(t => t.at <= end).sort((a, b) => a.at - b.at)[0]; if (!n) break; timers = timers.filter(t => t !== n); now = n.at; n.f(); } now = end; };

const docL = {}, winL = {};
const doc = { createElement: el, body: el('body'),
  addEventListener(t, f) { (docL[t] = docL[t] || []).push(f); }, removeEventListener(t, f) { docL[t] = (docL[t] || []).filter(x => x !== f); } };
const store = {};
global.document = doc;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
global.addEventListener = (t, f) => { (winL[t] = winL[t] || []).push(f); };
let started = 0;
global.DD = { startTutorial() { started++; } };
const T = require('../game/ui/tutorial.js');
assert.strictEqual(global.DDUI.tutorial, T);
const ev = (type, extra) => (winL.ddtutorial || []).slice().forEach(f => f({ detail: Object.assign({ type }, extra) }));
const key = k => (docL.keydown || []).slice().forEach(f => f({ key: k }));
const card = () => doc.body.children.find(c => c.className.indexOf('dd-tut') === 0);
const text = () => one(card(), 'dd-tut-text').textContent;
const count = () => one(card(), 'dd-tut-count').textContent;
const reset = () => { T.stop(); doc.body.children = []; delete store['docketdash.tour']; delete global.ontouchstart; timers = []; };

(function api() {
  ['start', 'stop', 'skip', 'isActive', 'onFinish'].forEach(f => assert.strictEqual(typeof T[f], 'function'));
  assert.strictEqual(T.isActive(), false);
  ev('steer'); assert(!card(), 'ignored while inactive');
})();

(function fullRun() {
  reset(); let res = [];
  T.onFinish(r => res.push(r));
  assert.strictEqual(T.start(), true);
  assert.strictEqual(started, 1, 'DD.startTutorial called');
  assert(T.isActive());
  const c = card();
  assert.strictEqual(count(), 'Step 1 of 6');
  assert.strictEqual(byCls(c, 'dd-tut-dot').length, 6);
  assert.strictEqual(one(c, 'dd-tut-text').getAttribute('aria-live'), 'polite');
  assert(byCls(c, 'dd-tut-key').length >= 2, 'key icons for keyboard');
  ev('brake'); assert.strictEqual(count(), 'Step 1 of 6', 'out-of-order ignored');
  ev('bogus'); ev('steer', {}); assert.strictEqual(count(), 'Step 2 of 6');
  ev('steer'); assert.strictEqual(count(), 'Step 2 of 6', 'duplicate ignored');
  ev('brake'); assert.strictEqual(count(), 'Step 3 of 6');
  const t0 = text();
  ev('driftStart'); assert.notStrictEqual(text(), t0, 'drift sub-prompt');
  assert.strictEqual(count(), 'Step 3 of 6');
  ev('driftStart'); assert.strictEqual(count(), 'Step 3 of 6');
  ev('miniturbo', { tier: 1 }); assert.strictEqual(count(), 'Step 4 of 6');
  ev('boxHit'); assert.strictEqual(count(), 'Step 4 of 6');
  assert(/1, 2, 3 or 4/.test(text()));
  ev('answered', { ok: false });
  assert.strictEqual(count(), 'Step 4 of 6', 'wrong answer does not advance');
  assert(!/fail|wrong/i.test(one(c, 'dd-tut-note').textContent), 'kind copy');
  assert(one(c, 'dd-tut-note').textContent.length > 0);
  ev('answered', { ok: true }); assert.strictEqual(count(), 'Step 5 of 6');
  ev('itemGot', { id: 'x' }); assert.strictEqual(count(), 'Step 5 of 6');
  ev('itemUsed', { id: 'x' }); assert.strictEqual(count(), 'Step 6 of 6');
  ev('lap');
  assert.strictEqual(text(), "You're ready");
  assert.strictEqual(store['docketdash.tour'], '1');
  assert.strictEqual(card().className.includes('dd-tut-finish'), true);
  ev('finish'); assert.strictEqual(text(), "You're ready", 'still finish card');
  assert.deepStrictEqual(res, []);
  one(card(), 'dd-tut-done').click();
  assert(!card()); assert(!T.isActive()); assert.deepStrictEqual(res, ['done']);
  ev('steer'); assert(!card(), 'ignored after finish');
})();

(function finishEventAlsoEnds() {
  reset(); T.start();
  ['steer', 'brake', 'miniturbo', 'answered', 'itemUsed'].forEach(t => ev(t, { ok: true }));
  assert.strictEqual(count(), 'Step 6 of 6');
  ev('finish'); assert.strictEqual(text(), "You're ready");
  key('Escape'); assert(!card(), 'Esc closes finish card');
})();

(function skipAndEsc() {
  reset(); let res = []; T.onFinish(r => res.push(r));
  T.start(); one(card(), 'dd-tut-skip').click();
  assert(!card()); assert.strictEqual(store['docketdash.tour'], '1'); assert.strictEqual(res[res.length - 1], 'skipped');
  delete store['docketdash.tour'];
  T.start(); ev('steer'); key('Enter'); assert(card(), 'other keys ignored'); key('Escape');
  assert(!card()); assert.strictEqual(store['docketdash.tour'], '1'); assert.strictEqual(res[res.length - 1], 'skipped');
  assert.strictEqual((docL.keydown || []).length, 0, 'key listener removed');
  T.skip(); assert(!T.isActive());
})();

(function hintsAndSkipStep() {
  reset(); T.start();
  const c = card(), note = one(c, 'dd-tut-note'), ss = one(c, 'dd-tut-skipstep');
  assert.strictEqual(ss.hidden, true); assert.strictEqual(note.textContent, '');
  tick(11000); assert.strictEqual(note.textContent, '');
  tick(1500); assert(note.textContent.length > 0, 'hint after 12 s');
  assert.strictEqual(ss.hidden, true);
  tick(13000); assert.strictEqual(ss.hidden, false, 'skip step after 25 s');
  ss.click(); assert.strictEqual(count(), 'Step 2 of 6');
  assert.strictEqual(one(c, 'dd-tut-note').textContent, '', 'hint cleared');
  assert.strictEqual(one(c, 'dd-tut-skipstep').hidden, true);
  tick(12500); assert(one(c, 'dd-tut-note').textContent.length > 0, 'timers restart per step');
  ev('brake'); assert.strictEqual(one(c, 'dd-tut-note').textContent, '');
  // skipping the last step ends with the finish card
  for (let i = 0; i < 3; i++) { tick(26000); one(c, 'dd-tut-skipstep').click(); }
  assert.strictEqual(count(), 'Step 6 of 6');
  tick(26000); one(c, 'dd-tut-skipstep').click();
  assert.strictEqual(text(), "You're ready");
  assert.strictEqual(timers.length, 0, 'no stray timers');
})();

(function touchAndReplay() {
  reset(); global.ontouchstart = null; global.window = global;
  T.start();
  assert.strictEqual(byCls(card(), 'dd-tut-key').length, 0, 'no key icons on touch');
  assert(/button/i.test(one(card(), 'dd-tut-keys').textContent), 'touch hint text');
  T.stop(); assert(!card()); assert(!store['docketdash.tour'], 'stop does not mark done');
  delete global.ontouchstart;
  const before = started;
  T.start(); ev('steer'); T.start();
  assert.strictEqual(started, before + 2); assert.strictEqual(count(), 'Step 1 of 6', 'replay restarts');
  assert.strictEqual(doc.body.children.filter(c => c.className.indexOf('dd-tut') === 0).length, 1, 'single card');
  T.stop();
})();

(function defensive() {
  reset(); delete global.DD; T.start(); assert(card()); T.stop();
  global.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  T.start(); assert.doesNotThrow(() => T.skip());
  const noDetail = winL.ddtutorial[0]; T.start();
  assert.doesNotThrow(() => { noDetail({}); noDetail(null); noDetail({ detail: null }); });
  T.stop();
})();
console.log('test-tutorial: ok');

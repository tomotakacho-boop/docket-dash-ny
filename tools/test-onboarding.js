// node tools/test-onboarding.js - exercises game/ui/onboarding.js against a minimal fake DOM
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], parentNode: null, attrs: {}, listeners: {}, className: '', disabled: false, id: '', type: '', _t: null,
    appendChild(c) { c.parentNode = e; e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); c.parentNode = null; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    fire(t, ev) { (e.listeners[t] || []).slice().forEach(f => f(Object.assign({ preventDefault() {}, stopPropagation() {} }, ev))); },
    click() { if (!e.disabled) e.fire('click'); }, focus() { doc.activeElement = e; } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
const byCls = (n, c) => { const r = []; walk(n, x => { if ((' ' + x.className + ' ').includes(' ' + c + ' ')) r.push(x); }); return r; };
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };

const docL = {};
const opener = el('button');
const doc = { createElement: el, body: el('body'), activeElement: opener,
  addEventListener(t, f) { (docL[t] = docL[t] || []).push(f); }, removeEventListener(t, f) { docL[t] = (docL[t] || []).filter(x => x !== f); } };
const store = {};
global.document = doc;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const key = (k, o) => (docL.keydown || []).slice().forEach(f => f(Object.assign({ key: k, preventDefault() {}, stopPropagation() {} }, o)));
const O = require('../game/ui/onboarding.js');
const open = () => doc.body.children.find(c => c.className === 'ob-overlay');
const reset = () => { doc.body.children = []; delete store['docketdash.tour']; doc.activeElement = opener; global.DD = { state: 'menu' }; };

(function api() {
  assert.strictEqual(global.DDUI.onboarding, O);
  ['maybeStart', 'start', 'skip'].forEach(f => assert.strictEqual(typeof O[f], 'function'));
})();

(function runsOnceAndRemembered() {
  reset();
  assert.strictEqual(O.maybeStart(), true);
  const o = open(); assert(o);
  const card = one(o, 'ob-card');
  assert.strictEqual(card.getAttribute('role'), 'dialog');
  assert.strictEqual(card.getAttribute('aria-modal'), 'true');
  assert.strictEqual(one(o, 'ob-title').id, card.getAttribute('aria-labelledby'));
  assert.strictEqual(one(o, 'ob-count').textContent, 'Step 1 of 5');
  assert.strictEqual(byCls(o, 'ob-dot').length, 5);
  O.skip();
  assert(!open(), 'closed');
  assert.strictEqual(store['docketdash.tour'], '1');
  assert.strictEqual(O.maybeStart(), false, 'not again');
  assert(!open());
  assert.strictEqual(O.start(), true, 'show again works');
  assert(open()); O.skip();
  assert.strictEqual(doc.activeElement, opener, 'focus restored');
})();

(function boundsAndNav() {
  reset(); O.start();
  const o = open(), next = one(o, 'ob-next'), back = one(o, 'ob-back'), count = one(o, 'ob-count');
  assert.strictEqual(back.disabled, true);
  back.click(); assert.strictEqual(count.textContent, 'Step 1 of 5');
  next.click(); assert.strictEqual(count.textContent, 'Step 2 of 5');
  assert.strictEqual(back.disabled, false);
  back.click(); assert.strictEqual(count.textContent, 'Step 1 of 5');
  for (let i = 2; i <= 5; i++) { next.click(); assert.strictEqual(count.textContent, 'Step ' + i + ' of 5'); }
  assert.strictEqual(next.textContent, 'Done');
  assert(one(o, 'ob-body').textContent.includes('H'));
  assert.strictEqual(byCls(o, 'on').length, 1);
  next.click(); assert(!open(), 'Done closes');
  assert.strictEqual(store['docketdash.tour'], '1');
})();

(function escAndTrap() {
  reset(); O.start();
  const o = open(), next = one(o, 'ob-next'), skipB = one(o, 'ob-skip'), back = one(o, 'ob-back');
  assert.strictEqual(doc.activeElement, next, 'initial focus');
  key('Tab'); assert.strictEqual(doc.activeElement, skipB, 'wraps forward (back disabled)');
  key('Tab', { shiftKey: true }); assert.strictEqual(doc.activeElement, next, 'wraps backward');
  next.click(); next.focus();
  key('Tab'); assert.strictEqual(doc.activeElement, skipB);
  key('Tab'); assert.strictEqual(doc.activeElement, back);
  key('Escape'); assert(!open(), 'Esc skips');
  assert.strictEqual(store['docketdash.tour'], '1');
  assert.strictEqual((docL.keydown || []).length, 0, 'listener removed');
  assert.strictEqual(doc.activeElement, opener);
})();

(function notOutsideMenu() {
  ['race', 'intro', 'count', 'quiz', 'results'].forEach(s => {
    reset(); global.DD.state = s;
    assert.strictEqual(O.maybeStart(), false, s); assert.strictEqual(O.start(), false, s);
    assert(!open()); assert.strictEqual(store['docketdash.tour'], undefined);
  });
  reset(); delete global.DD; assert.strictEqual(O.maybeStart(), true, 'DD undefined ok'); O.skip();
})();

(function storageFails() {
  reset(); const ls = global.localStorage;
  global.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  assert.doesNotThrow(() => { O.maybeStart(); O.skip(); });
  global.localStorage = ls;
})();
console.log('onboarding ok');

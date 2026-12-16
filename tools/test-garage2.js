// node tools/test-garage2.js - exercises game/ui/garage2.js against a minimal fake DOM
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, dataset: {}, attrs: {}, listeners: {}, className: '', disabled: false, hidden: false, value: '', tabIndex: 0, type: '',
    appendChild(c) { e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); },
    get firstChild() { return e.children[0] || null; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    fire(t, ev) { (e.listeners[t] || []).slice().forEach(f => f(Object.assign({ preventDefault() {} }, ev))); },
    click() { if (!e.disabled) e.fire('click'); }, focus() { el.focused = e; } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  e._t = null;
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
function all(n, p) { const r = []; walk(n, x => { if (p(x)) r.push(x); }); return r; }
const byCls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };
const doc = { createElement: el };
const mkHost = () => { const h = el('div'); h.ownerDocument = doc; return h; };

const G = require('../game/ui/garage2.js');
assert.strictEqual(typeof G.render, 'function'); assert.strictEqual(typeof G.refresh, 'function');
assert.strictEqual(global.DDUI.garage2, G);

(function missingApi() {
  const h = mkHost();
  assert.doesNotThrow(() => G.render(h));
  assert(one(h, 'g2-soon').textContent.includes('coming soon'));
  assert.doesNotThrow(() => G.refresh());
  global.DDCosmetics = { BODIES: [], PAINTS: [], PATTERNS: [], TOPPERS: [], TRAILS: [], get: () => ({}) };
  assert.doesNotThrow(() => G.render(h));
  assert(one(h, 'g2-soon'), 'empty arrays show message');
  global.DDCosmetics = { get() { throw new Error('boom'); } };
  assert.doesNotThrow(() => G.render(h));
  delete global.DDCosmetics;
  assert.strictEqual(G.render(null), null);
})();

let bal = 100, cbs = [], sets = [];
const cur = { body: 'b1', paint1: 'p1', paint2: 'p2', pattern: 'solid', number: 7, topper: 'none', trail: 't1', nickname: '' };
const owned = new Set(['body:b1', 'paint:p1', 'paint:p2', 'pattern:solid', 'topper:none', 'trail:t1']);
global.DDCosmetics = {
  BODIES: [{ id: 'b1', name: 'Coupe', cost: 0 }, { id: 'b2', name: 'Van', cost: 50 }],
  PAINTS: [{ id: 'p1', name: 'Taxi', hex: '#f6c433', cost: 0 }, { id: 'p2', name: 'Ink', hex: '#222222', cost: 0 }, { id: 'p3', name: 'Gold', hex: '#ffd700', cost: 500 }],
  PATTERNS: [{ id: 'solid', name: 'Solid', cost: 0 }], TOPPERS: [{ id: 'none', name: 'None', cost: 0 }, { id: 'gavel', name: 'Gavel', cost: 30 }],
  TRAILS: [{ id: 't1', name: 'Smoke', hex: '#cccccc', cost: 0 }],
  get: () => Object.assign({}, cur), set(p) { sets.push(p); Object.assign(cur, p); return Object.assign({}, cur); },
  isUnlocked: (k, id) => owned.has(k + ':' + id),
  unlock(k, id) { const c = this.costOf(k, id); if (bal < c) return false; bal -= c; owned.add(k + ':' + id); cbs.forEach(f => f()); return true; },
  costOf(k, id) { const l = { body: this.BODIES, paint: this.PAINTS, topper: this.TOPPERS }[k] || []; const it = l.find(x => x.id === id); return it ? it.cost : 0; }
};
global.DDProgress = { balance: () => bal, onChange: f => cbs.push(f) };

const h = mkHost(); G.render(h);
(function renderOk() {
  assert.strictEqual(byCls(h, 'g2-tab').length, 8);
  assert.strictEqual(byCls(h, 'g2-item').length, 2, 'body tab shows bodies');
  assert.strictEqual(one(h, 'g2-balance').textContent, 'Retainer: 100');
  assert(one(h, 'g2-preview').children.length, 'fallback swatch drawn');
  assert(byCls(h, 'g2-item').every(b => b.getAttribute('role') === 'radio'));
  assert(byCls(h, 'g2-item')[1].getAttribute('aria-label').includes('locked'));
})();
(function selectAndTabs() {
  byCls(h, 'g2-tab')[1].click(); // Paint 1
  assert.strictEqual(byCls(h, 'g2-item').length, 3);
  assert.strictEqual(byCls(h, 'g2-item')[0].getAttribute('aria-checked'), 'true');
  byCls(h, 'g2-item')[1].click();
  assert.deepStrictEqual(sets[sets.length - 1], { paint1: 'p2' });
  assert.strictEqual(byCls(h, 'g2-item')[1].getAttribute('aria-checked'), 'true');
  byCls(h, 'g2-tab')[2].click(); byCls(h, 'g2-item')[0].click();
  assert.deepStrictEqual(sets[sets.length - 1], { paint2: 'p1' });
  byCls(h, 'g2-tab')[0].fire('keydown', { key: 'ArrowRight' });
  assert.strictEqual(byCls(h, 'g2-tab')[1].getAttribute('aria-selected'), 'true');
})();
(function number() {
  byCls(h, 'g2-tab')[4].click();
  const inp = one(h, 'g2-numin'), [minus, plus] = byCls(h, 'g2-step');
  assert.strictEqual(inp.value, '7');
  plus.click(); assert.strictEqual(cur.number, 8);
  inp.value = '99'; plus.click(); assert.strictEqual(cur.number, 99, 'clamped at 99');
  inp.value = '0'; minus.click(); assert.strictEqual(cur.number, 0, 'clamped at 0');
  inp.value = 'a4x2'; inp.fire('input'); assert.strictEqual(cur.number, 42);
})();
(function nickname() {
  byCls(h, 'g2-tab')[7].click();
  const inp = one(h, 'g2-nick' === '' ? '' : 'g2-input'); assert.strictEqual(inp.maxLength, 16);
  inp.value = 'ABCDEFGHIJKLMNOPQRST'; inp.fire('input');
  assert.strictEqual(cur.nickname.length, 16);
})();
(function lockedPurchase() {
  byCls(h, 'g2-tab')[1].click();
  const n = sets.length;
  byCls(h, 'g2-item')[2].click(); // Gold, 500, balance 100
  assert.strictEqual(sets.length, n, 'locked click does not select');
  const box = one(h, 'g2-confirm'); assert.strictEqual(box.hidden, false);
  assert(box.textContent.includes('Unlock for 500 retainer?'));
  one(h, 'g2-yes').click();
  assert(!owned.has('paint:p3') && one(h, 'g2-status').textContent.includes('Not enough'));
  assert.strictEqual(box.hidden, true);
  // cancel path
  byCls(h, 'g2-tab')[0].click(); byCls(h, 'g2-item')[1].click(); // Van, 50
  assert(one(h, 'g2-confirm').textContent.includes('Unlock for 50 retainer?'));
  one(h, 'g2-no').click(); assert(!owned.has('body:b2') && one(h, 'g2-confirm').hidden);
  byCls(h, 'g2-item')[1].click(); one(h, 'g2-yes').click();
  assert(owned.has('body:b2'), 'unlocked'); assert.strictEqual(bal, 50);
  assert.strictEqual(cur.body, 'b2', 'selected after unlock');
  assert.strictEqual(one(h, 'g2-balance').textContent, 'Retainer: 50', 'balance updates');
  bal = 5; cbs.forEach(f => f()); assert.strictEqual(one(h, 'g2-balance').textContent, 'Retainer: 5', 'onChange');
})();
(function randomResetRefresh() {
  Math.random = () => 0.99;
  one(h, 'g2-rand').click();
  assert(owned.has('body:' + cur.body) && owned.has('paint:' + cur.paint1) && owned.has('topper:' + cur.topper), 'only unlocked');
  assert.notStrictEqual(cur.paint1, 'p3');
  one(h, 'g2-reset').click();
  assert.deepStrictEqual([cur.body, cur.paint1, cur.paint2, cur.number, cur.nickname], ['b1', 'p1', 'p2', 0, '']);
  assert.doesNotThrow(() => G.refresh());
})();
console.log('test-garage2 ok');

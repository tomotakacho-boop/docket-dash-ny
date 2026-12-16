// node tools/test-mpresults.js - exercises game/ui/mp-results.js against a minimal fake DOM
const assert = require('assert');
const mod = require('../game/ui/mp-results.js');
function el(tag) {
  const e = { tag, children: [], style: {}, dataset: {}, attrs: {}, listeners: {}, textContent: '', className: '', disabled: false, hidden: false, value: '', checked: false, tabIndex: 0, type: '',
    get classList() { const s = () => new Set(e.className.split(' ').filter(Boolean)); return { toggle(c, on) { const x = s(); on ? x.add(c) : x.delete(c); e.className = [...x].join(' '); }, contains: c => s().has(c) }; },
    appendChild(c) { e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    fire(t, ev) { (e.listeners[t] || []).slice().forEach(f => f(Object.assign({ preventDefault() {} }, ev))); },
    click() { if (!e.disabled) e.fire('click'); }, focus() { el.focused = e; }, select() {} };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e._t = v; if (v === '') { e._t = null; } e.children = []; if (v !== '' ) e._t = String(v); } });
  e._t = null;
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
function all(n, pred) { const r = []; walk(n, x => { if (pred(x)) r.push(x); }); return r; }
const byCls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };
const doc = { createElement: el, body: el('body') };
function mount(data) {
  const host = el('div'); host.ownerDocument = doc; const calls = [];
  mod.render(host, { rematch: () => calls.push('rematch'), leave: () => calls.push('leave') });
  if (data) global.DDUI.mpresults.show(data);
  return { host, calls };
}
const P = (o) => Object.assign({ id: 'x', name: 'Ann', color: '#f00', place: 1, time: 75.5, correct: 8, total: 10, avgMs: 4200 }, o);
const Q = (o) => Object.assign({ id: 'q1', q: 'Rule text here', a: 3, why: 'Because.', missedBy: ['Bob'] }, o);
const rows = h => byCls(h, 'mpr-row');

(function twoPlayers() {
  const { host, calls } = mount({ players: [P({ id: 'b', name: 'Bob', place: 2, time: 80, you: true }), P()], missed: [Q()] });
  const r = rows(host); assert.strictEqual(r.length, 2);
  assert.strictEqual(byCls(r[0], 'mpr-pname')[0].textContent, 'Ann', 'sorted by place');
  assert(byCls(r[1], 'mpr-you').length && r[1].className.includes('you') && !r[0].className.includes('you'));
  assert.strictEqual(byCls(r[0], 'mpr-time')[0].textContent, '1:15.50');
  assert.strictEqual(byCls(r[0], 'mpr-score')[0].textContent, '8/10');
  assert.strictEqual(byCls(r[0], 'mpr-avg')[0].textContent, '4.2 s');
  assert.strictEqual(byCls(r[0], 'mpr-swatch')[0].style.background, '#f00');
  assert(one(host, 'mpr-summary').textContent.includes('2nd of 2'));
  assert.strictEqual(one(host, 'mpr').hidden, false);
  one(host, 'mpr-rematch').click(); one(host, 'mpr-leave').click();
  assert.deepStrictEqual(calls, ['rematch', 'leave']);
})();

(function fourAndTies() {
  const { host } = mount({ players: [P({ name: 'D', place: 3 }), P({ name: 'A', place: 1 }), P({ name: 'B', place: 1 }), P({ name: 'C', place: 3, you: true })] });
  const names = rows(host).map(r => byCls(r, 'mpr-pname')[0].textContent);
  assert.deepStrictEqual(names, ['A', 'B', 'D', 'C']);
  assert(byCls(rows(host)[0], 'mpr-place')[0].textContent.includes('tie'));
  assert(one(host, 'mpr-summary').textContent.includes('3rd of 4'));
  const extra = mount({ players: [1, 2, 3, 4, 5, 6].map(i => P({ place: i })) }); assert.strictEqual(rows(extra.host).length, 4, 'capped at 4');
})();

(function emptyMissed() {
  const { host } = mount({ players: [P()], missed: [] });
  assert.strictEqual(byCls(host, 'mpr-item').length, 0);
  assert(one(host, 'mpr-note').textContent.includes('Nobody missed'));
  assert.strictEqual(one(host, 'mpr-missed').hidden, true);
  mount({}); mount(null); mount({ players: 'x', missed: 5 }); mount({ players: [null, 7, {}], missed: [null, 'z', {}] });
})();

(function expandMissed() {
  const { host } = mount({ players: [P()], missed: [Q(), Q({ id: 'q2', a: 'C', why: '' })] });
  const items = byCls(host, 'mpr-item'); assert.strictEqual(items.length, 2);
  const b = one(items[0], 'mpr-qbtn'), d = one(items[0], 'mpr-detail');
  assert.strictEqual(b.getAttribute('aria-expanded'), 'false'); assert.strictEqual(d.hidden, true);
  assert.strictEqual(one(items[0], 'mpr-by').textContent, 'Missed by Bob');
  b.click();
  assert.strictEqual(b.getAttribute('aria-expanded'), 'true'); assert.strictEqual(d.hidden, false);
  assert.strictEqual(one(items[0], 'mpr-ans').textContent, 'Right answer: 3');
  assert.strictEqual(one(items[0], 'mpr-why').textContent, 'Because.');
  assert.strictEqual(one(items[1], 'mpr-ans').textContent, 'Right answer not available', 'letters never shown');
  b.click(); assert.strictEqual(d.hidden, true);
})();

(function hostile() {
  const evil = '<script>alert(1)</script>ABCDEFGHIJKLMNOP';
  const { host } = mount({ players: [P({ name: evil, color: 'red;background:url(http://x)' })], missed: [Q({ q: '<img src=x onerror=1>', missedBy: [evil] })] });
  const nm = byCls(host, 'mpr-pname')[0].textContent;
  assert.strictEqual(nm, evil.slice(0, 16)); assert(nm.startsWith('<script>'));
  assert.strictEqual(byCls(host, 'mpr-swatch')[0].style.background, '#888888', 'bad color rejected');
  assert.strictEqual(byCls(host, 'mpr-by')[0].textContent, 'Missed by ' + evil.slice(0, 16));
  assert.strictEqual(byCls(host, 'mpr-q')[0].textContent, '<img src=x onerror=1>');
  assert(!all(host, x => x.tag === 'script' || x.tag === 'img').length, 'no injected elements');
})();

(function safeWithoutHostOrApi() {
  assert.strictEqual(mod.render(null), null);
  const h = el('div'); h.ownerDocument = doc; mod.render(h, { rematch() { throw new Error('x'); } });
  one(h, 'mpr-rematch').click(); one(h, 'mpr-leave').click();
  global.DDUI.mpresults.hide(); assert.strictEqual(one(h, 'mpr').hidden, true);
})();
console.log('test-mpresults: all passed');

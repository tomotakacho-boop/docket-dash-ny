// node tools/test-profile.js - exercises game/ui/profile.js with a fake DOM and a fake DDProgress
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, dataset: {}, attrs: {}, className: '', _t: null,
    appendChild(c) { e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; }, addEventListener() {} };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
const all = (n, p, r = []) => { if (p(n)) r.push(n); n.children.forEach(c => all(c, p, r)); return r; };
const byCls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const timers = [];
global.document = { createElement: el, body: el('body'), readyState: 'complete', addEventListener() {} };
global.setTimeout = (f, ms) => { timers.push({ f, ms }); return timers.length; };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null) };

// 1. no DDProgress: friendly fallback, no throw
delete global.DDProgress;
const P = require('../game/ui/profile.js');
assert.strictEqual(global.DDUI.profile, P);
let host = el('div'); P.render(host);
assert(host.textContent.includes('Play a race to start your profile'));

// 2. stats: safe on junk
assert.deepStrictEqual(P.stats('not json'), { seen: 0, accuracy: null });
assert.deepStrictEqual(P.stats(null), { seen: 0, accuracy: null });
assert.deepStrictEqual(P.stats('{"q":5}'), { seen: 0, accuracy: null });
assert.deepStrictEqual(P.stats({ q: { a: null, b: 'x', c: { reps: 3, lapses: 1 }, d: { m: 1 } } }), { seen: 2, accuracy: 80 });

// 3. with a fake DDProgress
let ach = [{ id: 'a', name: 'First Lap', desc: 'Finish a race', done: true, doneDay: 20800 }, { id: 'b', name: 'Perfect Lap', desc: 'No misses', done: false }];
let cb = null, unsubbed = false;
global.DDProgress = { balance: () => 1250, streak: () => ({ count: 3, best: 5, lastDay: 20800 }), achievements: () => ach, onChange: f => { cb = f; return () => { unsubbed = true; }; } };
store['docketdash.v1'] = JSON.stringify({ q: { x: { reps: 4, lapses: 1 } } });
P.render(host);
const t = host.textContent;
assert(t.includes('1,250') && t.includes('3 days') && t.includes('5Best streak'), t);
assert(t.includes('1Questions seen') && t.includes('80%Accuracy'), t);
assert.strictEqual(byCls(host, 'pf-flame').length, 7);
assert.strictEqual(byCls(host, 'on').length, 3, 'three lit flames');
assert.strictEqual(byCls(host, 'done').length, 1); assert.strictEqual(byCls(host, 'locked').length, 1);
assert(byCls(host, 'locked')[0].textContent.includes('No misses'));
assert(byCls(host, 'done')[0].textContent.includes('Earned'));
assert(typeof cb === 'function', 'subscribed');

// 4. toast on newly completed achievement, refresh on change
ach = [{ id: 'a', name: 'First Lap', desc: 'x', done: true, doneDay: 1 }, { id: 'b', name: 'Perfect Lap', desc: 'No misses', done: true, doneDay: 20801 }];
cb();
let toasts = byCls(global.document.body, 'pf-toast');
assert.strictEqual(toasts.length, 1); assert(toasts[0].textContent.includes('Perfect Lap'));
assert.strictEqual(byCls(host, 'done').length, 2, 'panel refreshed');
cb(); assert.strictEqual(byCls(global.document.body, 'pf-toast').length, 1, 'no repeat toast');
assert.strictEqual(byCls(global.document.body, 'pf-toasts')[0].getAttribute('aria-live'), 'polite');

// 5. max 2 stacked, 3 s expiry
P.toast('one'); P.toast('two');
assert.strictEqual(byCls(global.document.body, 'pf-toast').length, 2);
assert(timers.every(x => x.ms === 3000));
timers.forEach(x => x.f());
assert.strictEqual(byCls(global.document.body, 'pf-toast').length, 0);

// 6. throwing / junk DDProgress never throws
global.DDProgress = { balance() { throw new Error('x'); }, streak: () => null, achievements: () => 'junk', onChange() { throw new Error('y'); } };
P.refresh();
assert(host.textContent.includes('Profile'));
console.log('test-profile: ok');

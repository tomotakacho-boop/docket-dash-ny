// node tools/test-sharecard.js - exercises game/ui/sharecard.js with a fake canvas context
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, attrs: {}, listeners: {}, className: '', hidden: false, textContent: '', parentNode: null,
    appendChild(c) { c.parentNode = e; e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); },
    setAttribute(k, v) { e.attrs[k] = String(v); }, addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    click() { (e.listeners.click || []).forEach(f => f({})); }, focus() {} };
  if (tag === 'canvas') {
    e.calls = [];
    e.getContext = () => new Proxy({ measureText: t => ({ width: String(t).length * 10 }) }, {
      get: (o, k) => k in o ? o[k] : (...a) => { e.calls.push([k, ...a]); },
      set: (o, k, v) => { e.calls.push(['set:' + k, v]); o[k] = v; return true; } });
    e.toBlob = cb => cb({ fake: true });
  }
  return e;
}
const walk = (n, f) => { f(n); n.children.forEach(c => walk(c, f)); };
const find = (n, c) => { let r = null; walk(n, x => { if (!r && (' ' + x.className + ' ').includes(' ' + c + ' ')) r = x; }); return r; };
global.document = { createElement: el, body: el('body') };
global.window = global;
global.URL = { createObjectURL: () => 'blob:x', revokeObjectURL() {} };
const S = require('../game/ui/sharecard.js');
assert.strictEqual(global.DDUI.sharecard, S);
const texts = c => c.calls.filter(x => x[0] === 'fillText').map(x => x[1]);

// no DDProgress / DDCosmetics, no clipboard
const host = el('div');
S.render(host);
const root = host.children[0], cv = find(root, 'sc-canvas');
assert.strictEqual(cv.width, 1080); assert.strictEqual(cv.height, 1350);
assert.strictEqual(find(root, 'sc-cp').hidden, true, 'copy hidden without clipboard');
assert.strictEqual(S.show({ place: 2, laps: 3, track: 'Midtown Sprint', correct: 7, total: 10, bestSubject: 'Torts', bagels: 2 }), true);
let t = texts(cv);
['Docket Dash New York', '2nd', 'Midtown Sprint', '7 / 10 correct'].forEach(s => assert(t.includes(s), 'missing ' + s));
assert(t.some(s => s.includes('Best subject: Torts')));
assert(!t.some(s => s.startsWith('Driver:')) && !t.some(s => s.includes('streak')));
assert.strictEqual(root.hidden, false);
S.hide(); assert.strictEqual(root.hidden, true);

// bad input never throws
assert.doesNotThrow(() => { S.show(); S.show({}); S.show({ place: 'x', total: -1, correct: 99 }); });

// with extras
global.DDCosmetics = { get: () => ({ nickname: 'Counselor' }) };
global.DDProgress = { get: () => ({ streak: 5 }) };
cv.calls.length = 0; S.show({ place: 1, total: 4, correct: 4, track: 'T' });
t = texts(cv);
assert(t.includes('1st') && t.includes('Driver: Counselor') && t.some(s => s.includes('5-day streak')));
global.DDCosmetics = { get() { throw new Error('x'); } }; global.DDProgress = { streak() { throw new Error('x'); } };
assert.doesNotThrow(() => S.show({ place: 3, total: 1, correct: 0 }));

// download
let clicked = 0;
const realCreate = global.document.createElement;
global.document.createElement = tag => { const e = realCreate(tag); if (tag === 'a') e.click = () => clicked++; return e; };
find(root, 'sc-dl').click(); assert.strictEqual(clicked, 1); assert.strictEqual(find(root, 'sc-status').textContent, 'Saved to your downloads.');
cv.toBlob = () => { throw new Error('x'); };
assert.doesNotThrow(() => find(root, 'sc-dl').click());

// copy available
global.ClipboardItem = function (o) { this.o = o; };
let wrote = 0; Object.defineProperty(global, 'navigator', { value: { clipboard: { write: () => { wrote++; return Promise.resolve(); } } }, configurable: true });
cv.toBlob = cb => cb({});
S.show({ place: 1, total: 1, correct: 1 });
assert.strictEqual(find(root, 'sc-cp').hidden, false);
find(root, 'sc-cp').click(); assert.strictEqual(wrote, 1);
assert.strictEqual(S._ordinal(11), '11th'); assert.strictEqual(S._ordinal(22), '22nd');
console.log('test-sharecard: ok');

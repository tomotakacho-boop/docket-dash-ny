// node tools/test-quickmatch.js - exercises game/ui/quickmatch.js and game/ui/emotes.js against a minimal fake DOM
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, attrs: {}, listeners: {}, className: '', disabled: false, hidden: false, type: '', _t: null,
    appendChild(c) { e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    fire(t, ev) { (e.listeners[t] || []).slice().forEach(f => f(Object.assign({ preventDefault() {} }, ev))); },
    click() { if (!e.disabled) e.fire('click'); } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
const byCls = (n, c) => { const r = []; walk(n, x => { if ((' ' + x.className + ' ').includes(' ' + c + ' ')) r.push(x); }); return r; };
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };

// fake timers, clock, storage, document
let clock = 1000, intervals = [], timeouts = [];
const store = {};
const docListeners = {};
const body = el('body');
const doc = { createElement: el, body, addEventListener(t, f) { (docListeners[t] = docListeners[t] || []).push(f); }, removeEventListener() {} };
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
global.setInterval = f => { intervals.push(f); return intervals.length; };
global.clearInterval = id => { intervals[id - 1] = null; };
global.setTimeout = (f, ms) => { timeouts.push({ f, ms }); return timeouts.length; };
Date.now = () => clock;
const tick = n => { for (let i = 0; i < n; i++) intervals.forEach(f => f && f()); };

const QM = require('../game/ui/quickmatch.js');
const EM = require('../game/ui/emotes.js');
const visible = (h, c) => !one(h, c).hidden;

(function quickmatch() {
  const calls = [];
  const api = { find: () => calls.push('find'), cancel: () => calls.push('cancel'), leave: () => calls.push('leave'), report: () => calls.push('report') };
  const host = el('div'); host.ownerDocument = doc;
  const q = QM.render(host, api);
  assert.strictEqual(typeof global.DDUI.quickmatch.setSearching, 'function');
  q.show();
  assert(visible(host, 'qm-notice'), 'notice shown first time');
  const text = byCls(host, 'qm-item').map(n => n.textContent).join(' ');
  ['strangers', 'no chat', 'name', 'leave', 'no accounts', 'free public service'].forEach(w => assert(text.toLowerCase().includes(w), 'notice mentions ' + w));
  assert.strictEqual(one(host, 'qm-yes').textContent, 'I understand, find a race');
  assert.strictEqual(one(host, 'qm-no').textContent, 'Not now');
  one(host, 'qm-no').click(); assert(!visible(host, 'qm-idle') === false); assert(!(store['docketdash.qmok']), 'not remembered on Not now');
  q.show(); assert(visible(host, 'qm-notice'), 'still shown after Not now');
  one(host, 'qm-yes').click();
  assert.strictEqual(store['docketdash.qmok'], '1', 'remembered');
  assert.deepStrictEqual(calls, ['cancel', 'find']);
  assert(visible(host, 'qm-search')); assert.strictEqual(one(host, 'qm-searching').textContent, 'Looking for racers...');
  assert.strictEqual(one(host, 'qm-count').textContent, '60 seconds left');
  tick(5); assert.strictEqual(one(host, 'qm-count').textContent, '55 seconds left');
  q.setSearching(true, 1); assert.strictEqual(one(host, 'qm-count').textContent, '1 second left');
  one(host, 'qm-cancel').click(); assert.strictEqual(calls[calls.length - 1], 'cancel'); assert(visible(host, 'qm-idle'));
  // second visit: no notice
  const host2 = el('div'); host2.ownerDocument = doc; const q2 = QM.render(host2, api); q2.show();
  assert(!visible(host2, 'qm-idle') === false && one(host2, 'qm-notice').hidden, 'notice not shown again');
  one(host2, 'qm-find').click(); assert.strictEqual(calls[calls.length - 1], 'find');
  tick(60); assert(visible(host2, 'qm-idle'), 'timeout returns to idle'); assert(one(host2, 'qm-status').textContent.length);
  one(host2, 'qm-leave').click(); assert.deepStrictEqual(calls.slice(-2), ['leave', 'report']);
  q2.setStatus('Oops', 'error'); assert(one(host2, 'qm-status').className.includes('err')); assert.strictEqual(one(host2, 'qm-status').getAttribute('role'), 'status');
  // storage failure does not throw
  const keep = global.localStorage; global.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  const h3 = el('div'); h3.ownerDocument = doc; const q3 = QM.render(h3, api); q3.show(); one(h3, 'qm-yes').click();
  global.localStorage = keep;
})();

(function emotes() {
  const sent = [];
  let gstate = 'race';
  const host = el('div'); host.ownerDocument = doc;
  EM.render(host, { send: id => sent.push(id), state: () => gstate });
  const btns = byCls(host, 'em-btn');
  assert.strictEqual(btns.length, 6);
  btns.forEach(b => assert(b.getAttribute('aria-label')));
  assert.strictEqual(one(host, 'em-live').getAttribute('aria-live'), 'polite');
  btns[0].click(); assert.deepStrictEqual(sent, ['gg']);
  clock += 1500; btns[1].click(); assert.deepStrictEqual(sent, ['gg'], 'rate limited within 2s');
  clock += 600; btns[1].click(); assert.deepStrictEqual(sent, ['gg', 'nice']);
  // hotkeys: need data-mp, not quiz
  clock += 2100; body.setAttribute('data-mp', '0');
  docListeners.keydown.forEach(f => f({ shiftKey: true, code: 'Digit3', key: '#', preventDefault() {} }));
  assert.strictEqual(sent.length, 2, 'not multiplayer');
  body.setAttribute('data-mp', '1'); gstate = 'quiz';
  docListeners.keydown.forEach(f => f({ shiftKey: true, code: 'Digit3', key: '#', preventDefault() {} }));
  assert.strictEqual(sent.length, 2, 'blocked during quiz');
  gstate = 'race';
  docListeners.keydown.forEach(f => f({ shiftKey: true, code: 'Digit3', key: '#', preventDefault() {} }));
  assert.strictEqual(sent[2], 'oops');
  clock += 2100;
  docListeners.keydown.forEach(f => f({ shiftKey: false, code: 'Digit7', key: '7', preventDefault() {} }));
  docListeners.keydown.forEach(f => f({ shiftKey: true, code: 'Digit7', key: '&', preventDefault() {} }));
  assert.strictEqual(sent.length, 3, '7 and unmodified keys unused');
  // receive
  const live = one(host, 'em-live');
  assert.strictEqual(EM.receive('p9', 'bogus', 'Bo'), false); assert.strictEqual(live.children.length, 0, 'unknown ignored');
  ['gg', 'nice', 'oops', 'close'].forEach((id, i) => EM.receive('p' + i, id, 'N' + i));
  assert.strictEqual(live.children.length, 3, 'max 3 bubbles');
  assert.strictEqual(byCls(live, 'em-who')[0].textContent, 'N1', 'oldest dropped');
  const t = timeouts[timeouts.length - 1]; assert.strictEqual(t.ms, 2500);
  t.f(); assert.strictEqual(live.children.length, 2, 'bubble expires');
})();
console.log('test-quickmatch ok');

// node tools/test-menutour.js - exercises game/ui/menutour.js against a minimal fake DOM
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], parentNode: null, attrs: {}, listeners: {}, className: '', disabled: false, hidden: false, id: '', type: '', _t: null, style: {}, scrolled: 0,
    appendChild(c) { c.parentNode = e; e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); c.parentNode = null; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    click() { if (!e.disabled) (e.listeners.click || []).slice().forEach(f => f({})); }, focus() { doc.activeElement = e; },
    scrollIntoView() { e.scrolled++; }, getBoundingClientRect() { return { left: 10, top: 20, width: 100, height: 40, right: 110, bottom: 60 }; } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
const byCls = (n, c) => { const r = []; walk(n, x => { if ((' ' + x.className + ' ').includes(' ' + c + ' ')) r.push(x); }); return r; };
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };

const docL = {}, byId = {};
const opener = el('button');
const doc = { createElement: el, body: el('body'), activeElement: opener, getElementById: id => byId[id] || null,
  addEventListener(t, f) { (docL[t] = docL[t] || []).push(f); }, removeEventListener(t, f) { docL[t] = (docL[t] || []).filter(x => x !== f); } };
const store = {};
global.document = doc; global.innerWidth = 1000; global.innerHeight = 800;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const key = (k, o) => (docL.keydown || []).slice().forEach(f => f(Object.assign({ key: k, preventDefault() {}, stopPropagation() {} }, o)));

// menu with home entries (label + sub, like home.js) and a hidden Study row
const menu = el('div'); byId.menu = menu;
const home = el('nav'); home.id = 'home'; byId.home = home; menu.appendChild(home);
function entry(label, sub) { const b = el('button'); b.appendChild(Object.assign(el('span'), { className: 'dh-label', textContent: label })); b.appendChild(Object.assign(el('span'), { className: 'dh-sub', textContent: sub })); home.appendChild(b); return b; }
['Play now', 'Multiplayer', 'Tutorial', 'Garage', 'Study', 'Profile', 'Settings'].forEach(l => entry(l, 'sub text'));
const row = el('div'); row.hidden = true; ['Drill', 'Choose exam'].forEach(l => { const b = el('button'); b.textContent = l; row.appendChild(b); }); menu.appendChild(row);
doc.body.appendChild(menu);

const M = require('../game/ui/menutour.js');
const open = () => doc.body.children.find(c => c.className === 'mt-overlay');
const reset = () => { M.stop(); delete store['docketdash.menutour']; store['docketdash.tour'] = '1'; doc.activeElement = opener; global.DD = { state: 'menu' }; delete global.DDUI.tutorial; };

(function api() {
  assert.strictEqual(global.DDUI.menutour, M);
  ['start', 'stop', 'isActive', 'maybeStart'].forEach(f => assert.strictEqual(typeof f === 'string' && typeof M[f], 'function'));
  assert(one(home, 'mt-open').textContent.includes('Tour the menu'), 'tour button added');
})();

(function maybeStartRules() {
  reset(); delete store['docketdash.tour'];
  assert.strictEqual(M.maybeStart(), false, 'needs driving tutorial done'); assert(!open());
  store['docketdash.tour'] = '1';
  assert.strictEqual(M.maybeStart(), true); assert(open()); M.stop();
  store['docketdash.menutour'] = '1';
  assert.strictEqual(M.maybeStart(), false, 'once only'); assert(!M.isActive());
  assert.strictEqual(M.start(), true, 'manual start always works'); M.stop();
  global.DD = { state: 'race' }; assert.strictEqual(M.start(), false, 'not during a race'); global.DD = { state: 'menu' };
  global.DDUI.tutorial = { isActive: () => true }; assert.strictEqual(M.start(), false, 'not during the tutorial');
})();

(function stepsAndSpotlight() {
  reset(); M.start();
  const o = open(), card = one(o, 'mt-card'), next = one(o, 'mt-next'), back = one(o, 'mt-back'), count = one(o, 'mt-count'), body = one(o, 'mt-body');
  assert.strictEqual(card.getAttribute('role'), 'dialog'); assert.strictEqual(body.getAttribute('aria-live'), 'polite');
  const n = byCls(o, 'mt-dot').length; assert(n >= 6 && n <= 7, 'dots ' + n);
  assert.strictEqual(count.textContent, 'Stop 1 of ' + n);
  assert.strictEqual(one(o, 'mt-spot').style.display, 'block'); assert.strictEqual(one(o, 'mt-spot').style.width, '112px');
  assert.strictEqual(doc.activeElement, next); assert.strictEqual(back.disabled, true);
  for (let i = 1; i <= n; i++) { assert(body.textContent.split(/\s+/).length <= 25, 'caption too long: ' + body.textContent); if (i < n) next.click(); }
  assert.strictEqual(next.textContent, 'Done'); assert.strictEqual(byCls(o, 'on').length, 1);
  next.click(); assert(!open()); assert.strictEqual(store['docketdash.menutour'], '1'); assert.strictEqual(doc.activeElement, opener);
  // Study group row is hidden, so the exam stop falls back to the Study button, never a hidden one
  reset(); M.start(); const o2 = open(); assert(!/undefined/.test(o2.textContent));
})();

(function keysAndTrap() {
  reset(); M.start(); const o = open(), next = one(o, 'mt-next'), skipB = one(o, 'mt-skip'), back = one(o, 'mt-back'), count = one(o, 'mt-count');
  key('ArrowRight'); assert(/^Stop 2/.test(count.textContent)); key('ArrowDown'); assert(/^Stop 3/.test(count.textContent));
  key('ArrowLeft'); assert(/^Stop 2/.test(count.textContent)); key('ArrowUp'); assert(/^Stop 1/.test(count.textContent));
  key('ArrowLeft'); assert(/^Stop 1/.test(count.textContent), 'no underflow');
  key('Tab'); assert.strictEqual(doc.activeElement, skipB); key('Tab', { shiftKey: true }); assert.strictEqual(doc.activeElement, next);
  next.click(); next.focus(); key('Tab'); assert.strictEqual(doc.activeElement, skipB); key('Tab'); assert.strictEqual(doc.activeElement, back);
  key('Escape'); assert(!open()); assert.strictEqual(store['docketdash.menutour'], '1');
  assert.strictEqual((docL.keydown || []).length, 0, 'listener removed');
})();

(function skipButtonAndMissingTargets() {
  reset(); M.start(); one(open(), 'mt-skip').click(); assert(!open()); assert.strictEqual(store['docketdash.menutour'], '1');
  reset(); [].concat(home.children).forEach(b => { if (b.textContent.indexOf('Garage') === 0 || b.textContent.indexOf('Profile') === 0) b.hidden = true; });
  M.start(); const o = open(), titles = []; const nx = one(o, 'mt-next'), t = one(o, 'mt-title');
  for (let i = 0; i < 20 && open(); i++) { titles.push(t.textContent); nx.click(); }
  assert(!titles.includes('Garage') && !titles.includes('Profile'), 'missing targets skipped: ' + titles.join('|'));
  reset(); menu.children = []; assert.strictEqual(M.start(), false, 'no targets, no tour'); assert(!open());
  const t2 = global.localStorage; global.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  assert.strictEqual(M.maybeStart(), false); global.localStorage = t2;
})();
console.log('menutour ok');

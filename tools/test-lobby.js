// node tools/test-lobby.js - exercises game/ui/lobby.js against a minimal fake DOM
const assert = require('assert');
const lobbyMod = require('../game/ui/lobby.js');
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
const doc = { createElement: el, body: el('body'), execCommand: () => false };
const host = el('div'); host.ownerDocument = doc;
const calls = [];
const api = { host: o => { calls.push(['host', o]); return 'KTMB'; }, join: (c, n, l) => calls.push(['join', c, n, l]), ready: on => calls.push(['ready', on]),
  start: o => calls.push(['start', o]), leave: () => calls.push(['leave']), liveries: () => [{ id: 'a', name: 'Alpha', color: '#f00' }, { id: 'b', name: 'Beta', color: '#0f0' }] };
const L = lobbyMod.render(host, api);

(function renderOk() {
  assert(L && one(host, 'lobby'));
  assert.strictEqual(one(host, 'lb-status').getAttribute('role'), 'status');
  assert.strictEqual(byCls(host, 'lb-card').length, 2, 'livery cards from api');
  assert(one(host, 'lb-note').textContent.length);
  const notes = byCls(host, 'lb-note').map(n => n.textContent);
  assert(notes.includes('A free public service introduces players; no accounts, no data stored.'));
  assert.strictEqual(typeof global.DDUI.lobby.setPlayers, 'function');
  assert.strictEqual(byCls(host, 'lb-view')[0].hidden, false); // choose visible
  assert.strictEqual(byCls(host, 'lb-view')[1].hidden, true);
})();

(function codeNormalization() {
  const n = lobbyMod.normalizeCode;
  assert.strictEqual(n('bk t m'), 'BKTM');
  assert.strictEqual(n('bktmdfgh'), 'BKTM');
  assert.strictEqual(n('iae0o1u-'), '', 'vowels and digits dropped');
  assert.strictEqual(n('k7 t2 m9 b'), 'KTMB');
  one(host, 'lb-big').click(); // host, to leave choose
  L.reset();
  byCls(host, 'lb-big')[1].click(); // join
  const inp = one(host, 'lb-codein'), join = one(host, 'lb-join'), btn = all(join, x => x.type === 'submit')[0];
  inp.value = 'bk 1t'; inp.fire('input');
  assert.strictEqual(inp.value, 'BKT', '1 is not in the alphabet'); assert(btn.disabled);
  inp.value = 'k7 t2 m b'; inp.fire('input');
  assert.strictEqual(inp.value, 'KTMB'); assert(!btn.disabled);
  const nm = all(join, x => x.id === 'lb-name')[0]; assert.strictEqual(nm.maxLength, 16);
  nm.value = 'Sam'; join.fire('submit');
  assert.deepStrictEqual(calls.find(c => c[0] === 'join'), ['join', 'KTMB', 'Sam', 'a']);
})();

(function hostFlow() {
  L.reset(); calls.length = 0;
  one(host, 'lb-big').click();
  assert.deepStrictEqual(calls[0][1], { subjects: ['civpro', 'conlaw', 'contracts', 'crim', 'evidence', 'property', 'torts', 'ny'], laps: 3 });
  assert.strictEqual(one(host, 'lb-code').textContent, 'KTMB');
  assert.strictEqual(byCls(host, 'lb-check').length, 8);
  assert.strictEqual(one(host, 'lb-opts').hidden, false);
  const start = one(host, 'lb-start');
  assert(start.disabled, 'no players');
  L.setPlayers([{ name: 'Me', color: '#f00', ready: true, host: true, you: true }]);
  assert.strictEqual(byCls(host, 'lb-player').length, 4); assert.strictEqual(byCls(host, 'empty').length, 3);
  assert(start.disabled, '1 ready is not enough');
  assert(one(host, 'lb-waiting').textContent.startsWith('Waiting for players'));
  L.setPlayers([{ name: 'Me', color: '#f00', ready: true, host: true, you: true }, { name: 'Bo', livery: 'b', ready: false }]);
  assert(start.disabled, 'second player not ready');
  L.setPlayers([{ name: 'Me', color: '#f00', ready: true, host: true, you: true }, { name: 'Bo', livery: 'b', ready: true }, { name: 'C' }, { name: 'D' }, { name: 'E' }]);
  assert.strictEqual(byCls(host, 'lb-player').length, 4, 'capped at 4'); assert.strictEqual(byCls(host, 'empty').length, 0);
  assert(!start.disabled, '2 ready enables start');
  start.click(); assert.strictEqual(calls[calls.length - 1][0], 'start');
  const cb = byCls(host, 'lb-check')[0].children.find(c => c.type === 'checkbox'); cb.checked = false; cb.fire('change');
  assert.strictEqual(L.getOptions().subjects.length, 7);
  byCls(host, 'lb-lap')[2].click(); assert.strictEqual(L.getOptions().laps, 5);
  L.setPlayers([{ name: 'Me', ready: false, host: true, you: true }, { name: 'Bo', ready: true }]);
  assert(start.disabled, 'unready host disables');
  L.setStatus('The host left, so the lobby is closed.', 'error');
  assert.strictEqual(one(host, 'lb-status').textContent, lobbyMod.messages.hostLeft); assert(one(host, 'lb-status').className.includes('err'));
})();

(function guestFlow() {
  L.reset(); calls.length = 0;
  byCls(host, 'lb-big')[1].click();
  one(host, 'lb-codein').value = 'KTMB'; one(host, 'lb-codein').fire('input'); one(host, 'lb-join').fire('submit');
  assert.strictEqual(one(host, 'lb-opts').hidden, true, 'options host-only'); assert.strictEqual(one(host, 'lb-start').hidden, true);
  L.setPlayers([{ name: 'H', ready: true, host: true }, { name: 'Me', ready: false, you: true }]);
  assert(one(host, 'lb-start').disabled, 'guest can never start');
  one(host, 'lb-ready').click(); assert.deepStrictEqual(calls[calls.length - 1], ['ready', true]);
})();
console.log('test-lobby ok');

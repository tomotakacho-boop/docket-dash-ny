// node tools/test-review.js - exercises game/ui/review.js against a fake DOM
const assert = require('assert');
function mk(tag) {
  const e = { tag, children: [], cls: new Set(), attrs: {}, listeners: {}, _t: '', parent: null, get parentNode() { return this.parent; },
    get textContent() { return this.children.length ? this.children.map(c => c.textContent).join('') : this._t; },
    set textContent(v) { this.children = []; this._t = String(v); },
    get className() { return [...this.cls].join(' '); }, set className(v) { this.cls = new Set(String(v).split(/\s+/).filter(Boolean)); },
    classList: { add: c => e.cls.add(c), remove: c => e.cls.delete(c), contains: c => e.cls.has(c) },
    appendChild(c) { this.children.push(c); c.parent = this; return c; },
    removeChild(c) { this.children = this.children.filter(x => x !== c); c.parent = null; return c; },
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; },
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); },
    querySelector() { return null; },
    click() { (this.listeners.click || []).forEach(f => f({})); } };
  return e;
}
function walk(e, f) { f(e); e.children.forEach(c => walk(c, f)); }
const find = (r, f) => { const o = []; walk(r, e => { if (f(e)) o.push(e); }); return o; };
const results = mk('section'); results.id = 'results'; results.cls.add('hidden');
const byId = {};
global.window = global; global.setInterval = () => 1;
global.document = { readyState: 'complete', createElement: mk, getElementById: id => (id === 'results' ? results : byId[id] || (id === 'ddreview' ? find(results, e => e.id === 'ddreview')[0] || null : null)) };
require('../game/ui/review.js');
const R = window.DDUI.review;
const q = (id, t, extra) => Object.assign({ id, t, a: 'Right ' + id, why: 'Rule ' + id, src: 'Src ' + id, url: 'https://example.com/' + id }, extra);

// empty log
let host = mk('div'); window.DD = { log: [] };
R.render(host, {});
assert(host.textContent.includes('Clean race: nothing to review'));
assert.strictEqual(find(host, e => e.tag === 'button').length, 0);
// missing DD entirely, junk entries
delete window.DD; host = mk('div'); R.render(host, undefined); assert(host.textContent.includes('Clean race'));
host = mk('div'); R.render(host, { log: [null, {}, { q: null }, { q: {} }] }); assert(host.textContent.includes('Clean race'));
// all correct and fast
host = mk('div'); R.render(host, { log: [{ q: q(1, 'torts'), ok: true, first: true }] }); assert(host.textContent.includes('Clean race'));

// mixed
const log = [
  { q: q(1, 'torts'), ok: false, first: true, chose: 'Wrong one' },
  { q: q(1, 'torts'), ok: true, rematch: true, chose: 'Right 1' },
  { q: q(2, 'torts', { url: 'http://insecure.example/x' }), ok: false, first: true, chose: 'Bad2' },
  { q: q(3, 'civpro', { url: 'javascript:alert(1)' }), ok: true, first: true, ms: 30000 },
  { q: { id: 4 }, ok: false },                       // missing fields
  { q: q(5, 'ny'), ok: true, first: true, ms: 1000 } // fine
];
host = mk('div'); const sec = R.render(host, { log });
const txt = host.textContent;
assert(txt.includes('Torts') && txt.includes('Civil Procedure') && txt.includes('General'));
assert(!txt.includes('New York distinctions'), 'clean question not listed');
assert(txt.includes('You chose: Wrong one') && txt.includes('Right answer: Right 1'.replace('1', '1')));
assert(txt.includes('Rule 2') && txt.includes('Review again soon'));
const links = find(host, e => e.tag === 'a');
assert.strictEqual(links.length, 1, 'only the https link renders'); assert.strictEqual(links[0].attrs.href, 'https://example.com/1');
assert.strictEqual(links[0].attrs.rel, 'noopener noreferrer');
assert(!/insecure|javascript/.test(JSON.stringify(find(host, e => e.attrs.href).map(e => e.attrs.href))));
assert.strictEqual(find(host, e => e.cls.has('rv-subject')).length, 3);
// items count: 1 recovered, 2 missed, 3 slow, 4 missed
assert.strictEqual(find(host, e => e.cls.has('rv-item')).length, 4);

// drill button
const calls = []; window.DDUI.drill = { render: h => calls.push(['render', h]), start: o => calls.push(['start', o]) };
const btn = find(host, e => e.tag === 'button')[0]; assert.strictEqual(btn.textContent, 'Drill these'); assert.strictEqual(btn.type, 'button');
btn.click();
assert.deepStrictEqual(calls[1][1].ids, [1, 2, 3, 4]);
window.DDUI.drill = { render: h => calls.push(['r2']) }; btn.click(); assert.strictEqual(calls[calls.length - 1][0], 'r2');
delete window.DDUI.drill; btn.click(); // no throw

// attach / tick: once per race, below existing content
const existing = mk('div'); results.appendChild(existing);
window.DD = { log }; window.DDUI.lastResult = {};
R._reset(); R.attach();
assert.strictEqual(find(results, e => e.id === 'ddreview').length, 0, 'hidden: nothing yet');
results.cls.delete('hidden'); R._tick();
assert.strictEqual(find(results, e => e.id === 'ddreview').length, 1);
assert.strictEqual(results.children[results.children.length - 1].id, 'ddreview'); assert.strictEqual(results.children[0], existing);
R._tick(); R._tick(); assert.strictEqual(find(results, e => e.id === 'ddreview').length, 1, 'once per race');
results.cls.add('hidden'); R._tick(); results.cls.delete('hidden'); R._tick();
assert.strictEqual(find(results, e => e.id === 'ddreview').length, 1, 'new race replaces panel');
console.log('test-review OK');

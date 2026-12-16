// node tools/test-packs-ui.js - exercises game/ui/packs.js against a fake DOM and fake localStorage
const assert = require('assert');
function mk(tag) {
  const e = { tag, children: [], cls: new Set(), listeners: {}, attrs: {}, _t: '', disabled: false, id: '', value: '', checked: false, type: '', name: '',
    style: { props: {}, setProperty(k, v) { this.props[k] = v; } },
    get textContent() { return this.children.length ? this.children.map(c => c.textContent).join('') : this._t; },
    set textContent(v) { this.children = []; this._t = String(v); },
    get className() { return [...this.cls].join(' '); }, set className(v) { this.cls = new Set(String(v).split(/\s+/).filter(Boolean)); },
    appendChild(c) { this.children.push(c); c.parent = this; return c; }, setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }, focus() { doc.active = this; },
    click() { if (!this.disabled) (this.listeners.click || []).slice().forEach(f => f({})); },
    fire(t) { (this.listeners[t] || []).slice().forEach(f => f({})); } };
  return e;
}
function walk(e, f) { f(e); e.children.forEach(c => walk(c, f)); }
const find = (h, p) => { const r = []; walk(h, e => { if (p(e)) r.push(e); }); return r; };
const doc = { active: null, createElement: mk };
const store = {};
global.window = global; global.document = doc;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const U = require('../game/ui/packs.js'); const D = window.DDUI.packs;
const host = mk('div');

(function stubWhenAbsent() {
  assert.strictEqual(window.DDPacks, undefined);
  D.render(host, {}); assert(host.textContent.includes('Choose your exam') && host.textContent.includes('Unofficial practice'));
  assert.deepStrictEqual(D.getSubjects('bar-ny'), []); assert.strictEqual(D.getPrefs('bar-ny').len, 12);
})();

const SUB = { 'bar-ny': ['torts', 'contracts', 'evidence'], lsat: ['lr', 'rc'] };
let active = 'bar-ny'; const cbs = [], sets = [];
window.DDPacks = {
  DISCLAIMER: 'Unofficial practice. Not affiliated with or endorsed by the test makers.',
  list: () => [
    { id: 'bar-ny', name: 'New York Bar', blurb: 'Flagship', accent: '#f6c433', status: 'ready' },
    { id: 'lsat', name: 'LSAT', blurb: 'Reasoning', accent: '#4aa3ff', status: 'beta' },
    { id: 'mcat', name: 'MCAT', blurb: 'Med', accent: '#e5484d', status: 'soon' }],
  active: () => ({ id: active }), setActive: id => { active = id; sets.push(id); cbs.forEach(f => f(id)); },
  onChange: f => { cbs.push(f); return () => cbs.splice(cbs.indexOf(f), 1); },
  subjectsOf: id => (SUB[id] || []).map(s => ({ id: s, label: s.toUpperCase(), short: s }))
};
const got = [];
function cards() { return find(host, e => e.cls.has('pk-card')); }

(function grid() {
  D.render(host, { onChange: (id, p) => got.push([id, p]) });
  const c = cards(); assert.strictEqual(c.length, 3);
  assert(c[0].cls.has('active') && c[0].attrs['aria-pressed'] === 'true');
  assert(c[2].cls.has('soon') && c[2].disabled && c[2].attrs['aria-disabled'] === 'true'); assert(c[2].textContent.includes('Roadmap') && c[2].textContent.includes('Coming soon'));
  c[2].click(); assert.strictEqual(sets.length, 0, 'soon not selectable');
  assert(c.every(x => x.attrs['aria-label']));
  assert(c[0].textContent.includes('3 subjects') && c[0].textContent.includes('Active'));
  assert(host.textContent.includes('Unofficial practice'));
  assert.strictEqual(find(host, e => e.type === 'checkbox').length, 3);
  assert.strictEqual(find(host, e => e.type === 'radio').length, 6);
  assert.strictEqual(find(host, e => e.type === 'date').length, 1);
})();
(function subjects() {
  assert.deepStrictEqual(D.getSubjects('bar-ny'), SUB['bar-ny'], 'default all');
  const cb = find(host, e => e.type === 'checkbox'); cb[1].checked = false; cb[1].fire('change');
  assert.deepStrictEqual(JSON.parse(store['docketdash.bar-ny.subjects']), ['torts', 'evidence']);
  assert.deepStrictEqual(D.getSubjects('bar-ny'), ['torts', 'evidence']);
  cb[0].checked = false; cb[0].fire('change'); cb[2].checked = false; cb[2].fire('change');
  assert(cb[2].checked, 'last subject cannot be turned off'); assert(host.textContent.includes('at least one'));
  assert.deepStrictEqual(D.getSubjects('bar-ny'), ['evidence']);
  store['docketdash.lsat.subjects'] = '["zzz"]'; assert.deepStrictEqual(D.getSubjects('lsat'), ['lr', 'rc'], 'bad ids fall back to all');
  store['docketdash.lsat.subjects'] = 'not json'; assert.deepStrictEqual(D.getSubjects('lsat'), ['lr', 'rc']);
})();
(function prefs() {
  const r = find(host, e => e.type === 'radio'); const six = r.find(x => x.value === '6'), rel = r.find(x => x.value === 'relaxed');
  six.checked = true; six.fire('change'); rel.checked = true; rel.fire('change');
  const d = find(host, e => e.type === 'date')[0]; d.value = '2027-02-23'; d.fire('change');
  let p = D.getPrefs('bar-ny'); assert.strictEqual(p.len, 6); assert.strictEqual(p.timer, 'relaxed'); assert.strictEqual(p.exam, '2027-02-23');
  d.value = '2027-13-45'; d.fire('change'); assert.strictEqual(D.getPrefs('bar-ny').exam, '2027-02-23', 'invalid date rejected');
  assert(got.length >= 3 && got[got.length - 1][0] === 'bar-ny');
  store['docketdash.bar-ny.prefs'] = '{"len":99,"timer":"x","exam":"nope"}'; p = D.getPrefs('bar-ny');
  assert.deepStrictEqual([p.len, p.timer, p.exam], [12, 'off', '']);
  assert.strictEqual(D.getPrefs('lsat').len, 12);
})();
(function select() {
  D.render(host, {}); const c = cards(); c[1].click();
  assert.deepStrictEqual(sets, ['lsat']); assert(cards()[1].cls.has('active') && !cards()[0].cls.has('active'));
  assert(host.textContent.includes('Customize: LSAT') || host.textContent.includes('Customize'));
  assert.strictEqual(find(host, e => e.type === 'checkbox').length, 2);
  assert(doc.active && doc.active.cls.has('active'), 'focus kept on active card');
  window.DDPacks.setActive('bar-ny'); assert(cards()[0].cls.has('active'), 'external change redraws');
  D.render(host, {}); assert.strictEqual(cbs.length, 1, 'no listener leak on re-render');
})();
(function neverThrows() {
  window.DDPacks.list = () => { throw new Error('x'); }; window.DDPacks.subjectsOf = () => { throw new Error('y'); };
  D.render(host, {}); assert(host.textContent.includes('Choose your exam'));
  window.localStorage = { getItem() { throw new Error('q'); }, setItem() { throw new Error('q'); } };
  assert.strictEqual(D.getPrefs('bar-ny').len, 12);
})();
console.log('packs ui tests ok');

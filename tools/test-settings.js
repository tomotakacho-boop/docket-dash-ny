// node tools/test-settings.js - exercises game/ui/settings.js against a fake DOM and fake storage
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, dataset: {}, attrs: {}, listeners: {}, className: '', checked: false, value: '', _t: null,
    get classList() { const s = () => new Set(e.className.split(' ').filter(Boolean)); return { toggle(c, on) { const x = s(); on ? x.add(c) : x.delete(c); e.className = [...x].join(' '); }, contains: c => s().has(c) }; },
    get firstChild() { return e.children[0]; },
    appendChild(c) { e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    fire(t) { (e.listeners[t] || []).slice().forEach(f => f({})); }, click() { e.fire('click'); } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e._t = String(v); e.children = []; } });
  return e;
}
const walk = (n, f) => { f(n); n.children.forEach(c => walk(c, f)); };
const all = (n, p) => { const r = []; walk(n, x => { if (p(x)) r.push(x); }); return r; };
const byCls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));

const store = {}; let storeBroken = false;
global.localStorage = { getItem: k => { if (storeBroken) throw new Error('blocked'); return k in store ? store[k] : null; }, setItem: (k, v) => { if (storeBroken) throw new Error('blocked'); store[k] = String(v); } };
const doc = { createElement: el, body: el('body') };
global.document = doc;
const events = [];
global.CustomEvent = function (type, o) { this.type = type; this.detail = o && o.detail; };
global.dispatchEvent = ev => events.push(ev);
const S = require('../game/ui/settings.js');
const cls = () => doc.body.className.split(' ').filter(Boolean).sort().join(' ');
const reset = () => { Object.keys(store).forEach(k => delete store[k]); events.length = 0; doc.body.className = ''; S.reload(); };

(function defaults() {
  reset();
  assert.deepStrictEqual(S.get(), { music: 'street', musicVolume: 35, sfxVolume: 80, controlsHint: true, reducedMotion: false, highContrast: false, colorblind: 'none', timerSeconds: 'off' });
  assert.strictEqual(cls(), '');
  assert.strictEqual(global.window, undefined); assert(global.DDUI.settings === S);
})();

(function persistence() {
  reset();
  assert.strictEqual(S.set('music', 'night'), true); S.set('musicVolume', 60); S.set('timerSeconds', '40'); S.set('colorblind', 'tritan');
  const saved = JSON.parse(store['docketdash.settings']);
  assert.strictEqual(saved.music, 'night'); assert.strictEqual(saved.musicVolume, 60); assert.strictEqual(saved.timerSeconds, 40);
  doc.body.className = ''; S.reload();   // simulate a new page load
  const g = S.get(); assert.strictEqual(g.music, 'night'); assert.strictEqual(g.musicVolume, 60); assert.strictEqual(g.timerSeconds, 40); assert.strictEqual(g.colorblind, 'tritan');
  assert.strictEqual(cls(), 'cb-on cb-tritan', 'classes applied at load');
})();

(function junkRejected() {
  reset(); events.length = 0;
  for (const [k, v] of [['music', 'loud'], ['music', 1], ['musicVolume', 101], ['musicVolume', -1], ['musicVolume', NaN], ['musicVolume', 'x'], ['sfxVolume', null], ['controlsHint', 'maybe'], ['reducedMotion', 1],
    ['colorblind', 'red'], ['timerSeconds', 30], ['timerSeconds', null], ['nope', true], ['__proto__', 1], ['toString', 1]]) assert.strictEqual(S.set(k, v), false, k + '=' + v);
  assert.strictEqual(events.length, 0); assert.strictEqual(S.get().music, 'street'); assert.strictEqual(S.get().musicVolume, 35);
  store['docketdash.settings'] = '{"music":"bogus","musicVolume":500,"sfxVolume":"55","timerSeconds":99,"colorblind":"deuter","highContrast":"yes","extra":1}';
  S.reload(); const g = S.get();
  assert.strictEqual(g.music, 'street'); assert.strictEqual(g.musicVolume, 35); assert.strictEqual(g.sfxVolume, 55); assert.strictEqual(g.timerSeconds, 'off'); assert.strictEqual(g.colorblind, 'deuter'); assert.strictEqual(g.highContrast, false); assert(!('extra' in g));
  for (const bad of ['not json', '[1,2]', 'null', '"str"']) { store['docketdash.settings'] = bad; S.reload(); assert.deepStrictEqual(S.get(), S.defaults, bad); }
  const g2 = S.get(); g2.music = 'off'; assert.strictEqual(S.get().music, 'street', 'get returns a copy');
})();

(function eventsAndClasses() {
  reset(); events.length = 0;
  S.set('reducedMotion', true); assert.strictEqual(events.length, 1);
  assert.strictEqual(events[0].type, 'ddsettings'); assert.strictEqual(events[0].detail.reducedMotion, true); assert.strictEqual(Object.keys(events[0].detail).length, 8, 'full settings in detail');
  assert.strictEqual(cls(), 'reduce-motion');
  S.set('reducedMotion', true); assert.strictEqual(events.length, 1, 'no event when unchanged');
  S.set('highContrast', true); S.set('colorblind', 'deuter');
  assert.strictEqual(cls(), 'cb-deuter cb-on hi-contrast reduce-motion'.split(' ').sort().join(' '));
  S.set('colorblind', 'tritan'); assert(cls().includes('cb-tritan') && !cls().includes('cb-deuter'));
  S.set('colorblind', 'none'); assert(!cls().includes('cb-'));
  S.set('reducedMotion', false); S.set('highContrast', false); assert.strictEqual(cls(), '');
  assert.strictEqual(events.length, 7);
})();

(function hintsMirror() {
  reset();
  S.set('controlsHint', false); assert.strictEqual(store['docketdash.hints'], 'off');
  S.set('controlsHint', true); assert.strictEqual(store['docketdash.hints'], 'on');
  store['docketdash.hints'] = 'off'; S.reload(); assert.strictEqual(S.get().controlsHint, false, 'H key choice is honored');
})();

(function storageBroken() {
  reset(); storeBroken = true;
  S.reload(); assert.deepStrictEqual(S.get(), S.defaults);
  assert.doesNotThrow(() => S.set('music', 'off')); assert.strictEqual(S.get().music, 'off');
  storeBroken = false;
})();

(function renderUi() {
  reset();
  const host = el('div'); host.ownerDocument = doc;
  const r = S.render(host); assert(r);
  assert.strictEqual(S.render(null), null);
  const btns = byCls(host, 'st-btn'); assert.strictEqual(btns.length, 3 + 3 + 3);
  const pressed = n => btns.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent);
  assert.deepStrictEqual(pressed(), ['Street', 'Off', 'Standard']);
  btns.find(b => b.textContent === 'Night').click(); assert.strictEqual(S.get().music, 'night');
  assert(pressed().includes('Night') && !pressed().includes('Street'));
  btns.find(b => b.textContent === '20 s').click(); assert.strictEqual(S.get().timerSeconds, 20);
  btns.find(b => b.textContent === 'Red-green').click(); assert(cls().includes('cb-deuter'));
  const checks = byCls(host, 'st-check'); assert.strictEqual(checks.length, 3);
  checks[1].checked = true; checks[1].fire('change'); assert.strictEqual(S.get().reducedMotion, true); assert(cls().includes('reduce-motion'));
  checks[0].checked = false; checks[0].fire('change'); assert.strictEqual(store['docketdash.hints'], 'off');
  const ranges = byCls(host, 'st-range'); assert.strictEqual(ranges.length, 2);
  ranges[1].value = '10'; ranges[1].fire('input'); assert.strictEqual(S.get().sfxVolume, 10);
  assert.strictEqual(byCls(host, 'st-val')[1].textContent, '10%');
  S.set('musicVolume', 70); assert.strictEqual(ranges[0].value, '70', 'UI follows set()');
  assert(!all(host, x => x.tag === 'button' && x.type !== 'button').length, 'buttons are type=button');
  S.render(host); assert.strictEqual(byCls(host, 'settings').length, 1, 're-render replaces');
})();
console.log('test-settings: all passed');

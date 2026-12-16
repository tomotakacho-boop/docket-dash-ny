// node tools/test-home.js - exercises game/ui/home.js against a minimal fake DOM
const assert = require('assert');
const ids = {};
function el(tag) {
  const e = { tag, children: [], parentNode: null, attrs: {}, listeners: {}, className: '', disabled: false, hidden: false, type: '', _t: null, _id: '',
    appendChild(c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = e; e.children.push(c); return c; },
    removeChild(c) { e.children = e.children.filter(x => x !== c); c.parentNode = null; return c; },
    insertBefore(c, ref) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = e; const i = ref ? e.children.indexOf(ref) : -1; if (i < 0) e.children.push(c); else e.children.splice(i, 0, c); return c; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    click() { (e.listeners.click || []).forEach(f => f({ preventDefault() {} })); }, focus() { doc.activeElement = e; },
    querySelector(sel) { const c = sel.slice(1); let r = null; walk(e, x => { if (!r && x !== e && (' ' + x.className + ' ').includes(' ' + c + ' ')) r = x; }); return r; } };
  Object.defineProperty(e, 'id', { get() { return e._id; }, set(v) { e._id = v; ids[v] = e; } });
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
const all = (n, p) => { const r = []; walk(n, x => { if (p(x)) r.push(x); }); return r; };
const cls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const named = (n, t) => all(n, x => x.tag === 'button' && x.textContent.indexOf(t) === 0)[0];

const doc = { readyState: 'complete', createElement: el, getElementById: i => ids[i] || null, activeElement: null, addEventListener() {} };
global.document = doc;
const store = {}; let storageBroken = false;
global.localStorage = { getItem: k => { if (storageBroken) throw new Error('x'); return k in store ? store[k] : null; }, setItem() {} };
global.DD = {}; global.DDUI = {};

// page scaffold mirroring game/index.html
const menu = el('main'); menu.id = 'menu'; const wrap = el('div'); menu.appendChild(wrap);
const mast = el('div'); mast.className = 'mast'; const how = el('ul'); how.className = 'how'; mast.appendChild(how); wrap.appendChild(mast);
const pickSec = el('section'); const daily = el('section'); daily.id = 'daily'; const h2 = el('h2'); h2.id = 'pick';
pickSec.appendChild(daily); pickSec.appendChild(h2); wrap.appendChild(pickSec);
const keys = el('div'); keys.className = 'keys'; wrap.appendChild(keys);
const examSec = el('section'); const ex = el('h2'); ex.id = 'exam'; examSec.appendChild(ex); wrap.appendChild(examSec);
const note = el('p'); note.id = 'note'; wrap.appendChild(note);
const hub = el('nav'); hub.id = 'hub'; wrap.appendChild(hub);
const clicks = [];
['Choose exam', 'Customize', 'Drill', 'Profile', 'Name and avatar', 'Play with friends', 'Quick Match', 'Settings'].forEach(l => { const b = el('button'); b.textContent = l; b.addEventListener('click', () => clicks.push(l)); hub.appendChild(b); });

const H = require('../game/ui/home.js');
assert.strictEqual(global.DDUI.home, H);
['show', 'showSetup'].forEach(f => assert.strictEqual(typeof H[f], 'function'));
assert(menu.className.includes('dh-home') && H.mode() === 'home');

// no innerHTML anywhere, structure moved into details
const how1 = cls(wrap, 'dh-disc'); assert.strictEqual(how1.length, 2);
assert.strictEqual(how.parentNode.parentNode, ids['dh-how']);
assert.strictEqual(keys.parentNode.parentNode, ids['dh-how']);
assert.strictEqual(examSec.parentNode.parentNode, ids['dh-exam']);
assert.strictEqual(ids['dh-how'].tag, 'details'); assert.strictEqual(ids['dh-how'].children[0].tag, 'summary');
assert(daily.parentNode === pickSec, 'daily stays');

// buttons
const labels = cls(wrap, 'dh-label').map(x => x.textContent);
assert.deepStrictEqual(labels, ['Play now', 'Multiplayer', 'Tutorial', 'Garage', 'Study', 'Profile', 'Settings']);
all(wrap, x => x.tag === 'button' && x.parentNode !== hub).forEach(b => assert.strictEqual(b.type, 'button'));
named(wrap, 'Garage').click(); named(wrap, 'Settings').click();
assert.deepStrictEqual(clicks.splice(0), ['Customize', 'Settings']);
named(wrap, 'Profile').click(); named(ids['dh-ch-profile'], 'Progress').click(); named(ids['dh-ch-profile'], 'Name and avatar').click();
assert.deepStrictEqual(clicks.splice(0), ['Profile', 'Name and avatar']);
const mp = named(wrap, 'Multiplayer'); assert.strictEqual(mp.getAttribute('aria-expanded'), 'false');
const mpRow = ids['dh-ch-multiplayer']; assert(mpRow.hidden);
mp.click(); assert.strictEqual(mp.getAttribute('aria-expanded'), 'true'); assert(!mpRow.hidden);
named(mpRow, 'Quick Match').click(); assert.deepStrictEqual(clicks.splice(0), ['Quick Match']);
const st = named(wrap, 'Study'); st.click(); assert(mpRow.hidden, 'one sub open at a time');
named(ids['dh-ch-study'], 'Drill').click(); named(ids['dh-ch-study'], 'Choose exam').click();
assert.deepStrictEqual(clicks.splice(0), ['Drill', 'Choose exam']);

// first visit highlight
assert(named(wrap, 'Tutorial').className.includes('dh-first') && cls(wrap, 'dh-badge').length === 1);

// tutorial routing
let t = 0; DDUI.onboarding = { start() { t += 1; } };
named(wrap, 'Tutorial').click(); assert.strictEqual(t, 1);
DD.startTutorial = () => { t += 10; }; named(wrap, 'Tutorial').click(); assert.strictEqual(t, 11);

// setup mode
named(wrap, 'Play now').click(); assert(menu.className.includes('dh-setup') && !menu.className.includes('dh-home'));
assert.strictEqual(doc.activeElement.textContent, 'Back');
doc.activeElement.click(); assert.strictEqual(H.mode(), 'home'); assert.strictEqual(doc.activeElement.textContent.indexOf('Play now'), 0);
H.showSetup(); assert.strictEqual(H.mode(), 'setup'); H.show(); assert.strictEqual(H.mode(), 'home');

// missing hub button degrades with a message, never throws
hub.children = []; named(wrap, 'Garage').click(); assert(ids['dh-status'].textContent.length > 0);
DD.startTutorial = undefined; DDUI.onboarding = undefined; named(wrap, 'Tutorial').click(); assert(/not available/.test(ids['dh-status'].textContent));

console.log('home ok');

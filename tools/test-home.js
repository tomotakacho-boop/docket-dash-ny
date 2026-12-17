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
['Choose exam', 'Customize', 'Drill', 'Profile', 'Name and avatar', 'Play with friends', 'Quick Match', 'Settings', 'Streak and week'].forEach(l => { const b = el('button'); b.textContent = l; b.addEventListener('click', () => clicks.push(l)); hub.appendChild(b); });

const H = require('../game/ui/home.js');
assert.strictEqual(global.DDUI.home, H);
['show', 'showSetup', 'build', 'mode'].forEach(f => assert.strictEqual(typeof H[f], 'function'));
assert(menu.className.includes('dh-home') && H.mode() === 'home');

// front page: wordmark + exactly six big cards, nothing else big
assert.strictEqual(cls(wrap, 'dh-title')[0].textContent, 'Docket Dash');
const gridCards = cls(ids['home'], 'dh-grid')[0].children;
assert.deepStrictEqual(gridCards.map(b => cls(b, 'dh-label')[0].textContent), ['Single Player', 'Multiplayer', 'Study', 'Garage', 'Profile', 'Settings']);
gridCards.forEach(b => { assert.strictEqual(b.tag, 'button'); assert.strictEqual(b.type, 'button'); assert(cls(b, 'dh-sub')[0].textContent.length > 0, 'subtitle'); });
all(wrap, x => x.tag === 'button' && x.parentNode !== hub).forEach(b => assert.strictEqual(b.type, 'button'));

// help content moved into holders, nothing deleted; daily stays
assert.strictEqual(how.parentNode, ids['dh-how']); assert.strictEqual(keys.parentNode, ids['dh-how']);
assert.strictEqual(examSec.parentNode, ids['dh-exam']); assert.strictEqual(note.parentNode, ids['dh-exam']);
assert(daily.parentNode === pickSec, 'daily stays');
assert.strictEqual(cls(wrap, 'dh-disc').length, 0);

// streak badge shown when DDUI.streak exists (re-render on show)
assert.strictEqual(cls(wrap, 'dh-badgehost')[0].children.length, 0);
DDUI.streak = { badge() { const b = el('span'); b.className = 'ds-badge'; b.textContent = '3'; return b; } };
H.show(); assert.strictEqual(cls(cls(wrap, 'dh-badgehost')[0], 'ds-badge').length, 1);
H.show(); assert.strictEqual(cls(cls(wrap, 'dh-badgehost')[0], 'ds-badge').length, 1, 'no duplicates');

// direct buttons
named(wrap, 'Garage').click(); named(wrap, 'Settings').click();
assert.deepStrictEqual(clicks.splice(0), ['Customize', 'Settings']);

// panels: one open at a time, grid hidden, back restores and focuses the card
const grid = cls(wrap, 'dh-grid')[0];
const mp = named(wrap, 'Multiplayer'); assert.strictEqual(mp.getAttribute('aria-expanded'), 'false');
const mpP = ids['dh-panel-multi']; assert(mpP.hidden);
mp.click(); assert.strictEqual(mp.getAttribute('aria-expanded'), 'true'); assert(!mpP.hidden && grid.hidden && menu.className.includes('dh-panel'));
assert.strictEqual(doc.activeElement.textContent.indexOf('Play with friends'), 0);
named(mpP, 'Quick Match').click(); named(mpP, 'Play with friends').click(); assert.deepStrictEqual(clicks.splice(0), ['Quick Match', 'Play with friends']);
mpP.listeners.keydown[0]({ key: 'Escape' }); assert(mpP.hidden && !grid.hidden && !menu.className.includes('dh-panel')); assert.strictEqual(doc.activeElement, mp);
named(wrap, 'Study').click(); assert(mpP.hidden);
['Drill', 'Choose exam', 'Streak and week'].forEach(l => named(ids['dh-panel-study'], l).click());
assert.deepStrictEqual(clicks.splice(0), ['Drill', 'Choose exam', 'Streak and week']);
named(ids['dh-panel-study'], 'Back').click(); assert(!grid.hidden);
named(wrap, 'Profile').click(); named(ids['dh-panel-profile'], 'Progress').click(); named(ids['dh-panel-profile'], 'Name and avatar').click();
assert.deepStrictEqual(clicks.splice(0), ['Profile', 'Name and avatar']); H.show(); assert(!grid.hidden);

// Single Player panel: campaign (no hub, no module), tutorial, first-visit badge
named(wrap, 'Single Player').click(); const sp = ids['dh-panel-single'];
assert.deepStrictEqual(cls(sp, 'dh-label').map(x => x.textContent), ['Walk the city', 'Campaign map', 'Quick Race', 'Tutorial']);
assert(named(sp, 'Tutorial').className.includes('dh-first') && cls(sp, 'dh-badge').length === 1);
named(sp, 'Campaign map').click(); assert(/coming soon/.test(ids['dh-status'].textContent));
const dlg = []; DDUI.hub = { open(title, fill, closer) { const h = el('div'); fill(h); dlg.push({ title, h, closer }); } };
named(sp, 'Campaign map').click(); assert.strictEqual(dlg[0].title, 'Campaign'); assert.strictEqual(dlg[0].h.children[0].textContent, 'Campaign coming soon');
let rendered = 0; DDUI.campaign = { render(h) { rendered++; h.appendChild(el('p')); } };
named(sp, 'Campaign map').click(); assert.strictEqual(rendered, 1); assert.strictEqual(dlg[1].h.children.length, 1);
let t = 0; DDUI.onboarding = { start() { t += 1; } };
named(sp, 'Tutorial').click(); assert.strictEqual(t, 1);
DD.startTutorial = () => { t += 10; }; named(sp, 'Tutorial').click(); assert.strictEqual(t, 11);

// Quick Race = setup mode; Back returns to the Single Player panel; show() returns to the grid
named(sp, 'Quick Race').click(); assert(menu.className.includes('dh-setup') && !menu.className.includes('dh-home') && H.mode() === 'setup');
assert.strictEqual(doc.activeElement.textContent, 'Back');
doc.activeElement.click(); assert.strictEqual(H.mode(), 'home'); assert(!sp.hidden, 'back lands on single player panel');
H.showSetup(); assert.strictEqual(H.mode(), 'setup'); H.show(); assert.strictEqual(H.mode(), 'home'); assert(!grid.hidden && sp.hidden);
assert.strictEqual(doc.activeElement.textContent.indexOf('Single Player'), 0);

// Help row: small links, dialog moves content in and back out (hub present)
const helpRow = cls(wrap, 'dh-help')[0];
assert.deepStrictEqual(helpRow.children.filter(c => c.tag === 'button').map(b => b.textContent), ['How it works', 'About this exam', 'Tour the menu']);
named(helpRow, 'How it works').click(); const d = dlg[dlg.length - 1];
assert.strictEqual(d.title, 'How it works'); assert.strictEqual(d.h.children[0], ids['dh-how']); assert(!ids['dh-how'].hidden);
d.closer(); assert(ids['dh-how'].hidden); assert.strictEqual(ids['dh-how'].parentNode, ids['dh-info']);
named(helpRow, 'About this exam').click(); assert.strictEqual(dlg[dlg.length - 1].h.children[0], ids['dh-exam']);
let tours = 0; DDUI.menutour = { start() { tours++; } }; named(helpRow, 'Tour the menu').click(); assert.strictEqual(tours, 1);
// inline fallback without hub
dlg[dlg.length - 1].closer(); DDUI.hub = undefined; named(helpRow, 'About this exam').click(); assert(!ids['dh-exam'].hidden && !ids['dh-info'].hidden);
named(helpRow, 'About this exam').click(); assert(ids['dh-exam'].hidden && ids['dh-info'].hidden);
DDUI.menutour = undefined; named(helpRow, 'Tour the menu').click(); assert(/not available/.test(ids['dh-status'].textContent));

// missing hub button degrades with a message, never throws
hub.children = []; named(wrap, 'Garage').click(); assert(/not available/.test(ids['dh-status'].textContent));
DD.startTutorial = undefined; DDUI.onboarding = undefined; named(wrap, 'Single Player').click(); named(sp, 'Tutorial').click(); assert(/tutorial is not available/.test(ids['dh-status'].textContent));

console.log('home ok');

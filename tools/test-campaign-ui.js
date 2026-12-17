// node tools/test-campaign-ui.js - exercises game/ui/dialogue.js and game/ui/campaign.js against a minimal fake DOM
const assert = require('assert');
function el(tag, ns) {
  const e = { tag, ns, children: [], style: {}, dataset: {}, attrs: {}, listeners: {}, className: '', disabled: false, hidden: false, tabIndex: 0, type: '', id: '', parentNode: null, tagName: String(tag).toUpperCase(),
    appendChild(c) { c.parentNode = e; e.children.push(c); return c; }, removeChild(c) { e.children = e.children.filter(x => x !== c); c.parentNode = null; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; }, removeAttribute(k) { delete e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); },
    fire(t, ev) { (e.listeners[t] || []).slice().forEach(f => f(Object.assign({ preventDefault() {} }, ev))); },
    click() { if (!e.disabled) e.fire('click'); }, focus() { doc.activeElement = e; } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  e._t = null; return e;
}
const docL = {};
const doc = { createElement: t => el(t), createElementNS: (ns, t) => el(t, ns), body: el('body'), activeElement: null,
  addEventListener(t, f) { (docL[t] = docL[t] || []).push(f); }, removeEventListener(t, f) { docL[t] = (docL[t] || []).filter(x => x !== f); } };
const key = (k, extra) => (docL.keydown || []).slice().forEach(f => f(Object.assign({ key: k, preventDefault() {} }, extra)));
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
function all(n, p) { const r = []; walk(n, x => { if (p(x)) r.push(x); }); return r; }
const byCls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const one = (n, c) => { const r = byCls(n, c); assert(r.length, 'missing .' + c); return r[0]; };
const visible = n => byCls(n, 'ddd-btn').filter(b => !b.hidden);
global.document = doc; global.window = global;
let timers = []; global.setTimeout = f => { timers.push(f); return timers.length; }; global.clearTimeout = () => {};
const flush = () => { let n = 0; while (timers.length && n++ < 500) timers.shift()(); };

const dlg = require('../game/ui/dialogue.js'), camp = require('../game/ui/campaign.js');
const D = () => doc.body.children.filter(c => c.className === 'ddd-wrap');
const text = n => n.textContent;

(function missingCampaign() {
  global.DDCampaign = undefined; global.matchMedia = () => ({ matches: true });
  let closed = 0;
  assert.strictEqual(dlg.open('nobody', { onClose: () => closed++ }), true);
  assert.strictEqual(D().length, 1);
  assert(text(one(D()[0], 'ddd-text')).includes('Nobody is here'));
  assert.strictEqual(visible(D()[0])[0].textContent, 'Close');
  key('Escape'); assert.strictEqual(D().length, 0); assert.strictEqual(closed, 1);
  assert.strictEqual(dlg.react('nobody', { passed: true, stars: 2 }), true); dlg.close(); assert.strictEqual(D().length, 0);
  const host = el('div'); host.ownerDocument = doc; let quick = 0, back = 0;
  camp.render(host, { onQuickRace: () => quick++, onBack: () => back++ });
  assert(text(one(host, 'ddc-empty')).includes('not ready'));
  one(host, 'ddc-quickbtn').click(); one(host, 'ddc-back').click(); assert.strictEqual(quick + back, 2);
  const h2 = el('div'); assert.doesNotThrow(() => camp.render(h2)); assert.strictEqual(camp.render(null), null);
})();

const LONG = 'Bartholomew Featherstonehaugh-Montgomery the Third of Westchester County';
const npcs = {
  mar: { id: 'mar', name: 'Marisol Vega', role: 'Fountain regular', subject: 'Torts', intro: ['Hi there.', 'Think you can keep up?'], success: ['Well driven!'], fail: ['So close.'], race: { track: 't1', ai: 5, minPlace: 3, minCorrect: 4, of: 6 }, requires: [] },
  ned: { id: 'ned', name: LONG, role: 'Clerk who talks a lot about everything under the sun', subject: 'Contracts', intro: ['Hmm.'], success: ['Yes.'], fail: ['No.'], race: { minPlace: 1, minCorrect: 3, of: 5 }, requires: ['mar'] },
  jo: { id: 'jo', name: 'Jo', role: 'Boss', subject: 'Evidence', intro: ['x'], success: ['y'], fail: ['z'], race: { minPlace: 2, minCorrect: 5, of: 6 }, requires: ['ned'] },
  zed: { id: 'zed', name: 'Zed Jungle', role: 'Guide', subject: 'Crim', intro: ['hi'], race: {}, requires: [] }
};
let stars = { mar: 2 };
global.DDCampaign = {
  chapters: () => [{ id: 'c1', name: 'Docket City', npcs: ['mar', 'ned', 'jo'], boss: 'jo' }, { id: 'c2', name: 'Jungle', npcs: ['zed'], locked: true }],
  state: () => ({ chapter: 'c1', stars }), npc: id => npcs[id] || null, available: () => ['ned'],
  nextHint: () => ({ id: 'ned', name: LONG, hint: 'by the clock tower' }), setChapter() {}, reset() {}, complete() {} };

(function dialogueFlow() {
  global.matchMedia = () => ({ matches: true }); // reduced motion: no typing
  const log = [];
  dlg.open('mar', { onRace: (id, race) => log.push(['race', id, race.minPlace]), onClose: () => log.push(['close']) });
  const w = D()[0], box = one(w, 'ddd-box');
  assert.strictEqual(box.getAttribute('role'), 'dialog'); assert.strictEqual(box.getAttribute('aria-modal'), 'true');
  assert.strictEqual(one(w, 'ddd-sr').getAttribute('aria-live'), 'polite');
  assert.strictEqual(text(one(w, 'ddd-name')), 'Marisol Vega'); assert.strictEqual(text(one(w, 'ddd-role')), 'Fountain regular');
  assert.strictEqual(text(one(w, 'ddd-text')), 'Hi there.'); assert.strictEqual(timers.length, 0, 'reduced motion: no typing timers');
  const svg = all(w, x => x.tag === 'svg')[0]; assert(svg && svg.ns && text(svg) === 'MV', 'initials portrait via svg');
  assert.deepStrictEqual(visible(w).map(b => b.textContent), ['Next']);
  assert(one(w, 'ddd-info').hidden);
  assert.strictEqual(doc.activeElement && doc.activeElement.textContent, 'Next', 'focus moves into the dialog');
  key(' '); assert.strictEqual(text(one(w, 'ddd-text')), 'Hi there.', 'focused button handles its own Space');
  doc.activeElement = null; key(' '); assert.strictEqual(text(one(w, 'ddd-text')), 'Think you can keep up?');
  one(w, 'ddd-next').focus();
  key('Enter', {}); // focus is on a button: browser handles it, we do not double-advance
  assert.strictEqual(text(one(w, 'ddd-text')), 'Think you can keep up?');
  visible(w)[0].click();
  assert(!one(w, 'ddd-info').hidden);
  assert(text(one(w, 'ddd-goal')).includes('Finish top 3 and answer 4 of 6 right'), text(one(w, 'ddd-goal')));
  assert(text(one(w, 'ddd-best')).includes('\u2605\u2605\u2606'));
  assert.deepStrictEqual(visible(w).map(b => b.textContent), ['Race!', 'Not now']);
  // focus trap
  const list = visible(w); doc.activeElement = list[1]; key('Tab'); assert.strictEqual(doc.activeElement, list[0]);
  key('Tab', { shiftKey: true }); assert.strictEqual(doc.activeElement, list[1]);
  list[0].click();
  assert.deepStrictEqual(log, [['race', 'mar', 3]]); assert.strictEqual(D().length, 0, 'closed on race');
  assert.strictEqual((docL.keydown || []).length, 0, 'key listener removed');
  // not now
  dlg.open('mar', { onClose: () => log.push(['close']) }); visible(D()[0])[0].click(); visible(D()[0])[0].click(); visible(D()[0])[1].click();
  assert.deepStrictEqual(log[1], ['close']); assert.strictEqual(D().length, 0);
})();

(function reactFlow() {
  dlg.open('mar', { onRace: () => {} }); dlg.react('mar', { passed: true, stars: 3 });
  assert.strictEqual(D().length, 1, 'react replaces the open box');
  let w = D()[0];
  assert.strictEqual(text(one(w, 'ddd-text')), 'Well driven!');
  assert(!one(w, 'ddd-stars').hidden); assert.strictEqual(text(one(w, 'ddd-stars')), '\u2605\u2605\u2605');
  assert(text(one(w, 'ddd-hint')).startsWith('Next: go see ' + LONG), text(one(w, 'ddd-hint')));
  assert(!one(w, 'ddd-hint').hidden); assert.deepStrictEqual(visible(w).map(b => b.textContent), ['Close']);
  dlg.close();
  // fail: no stars, retry runs onRace
  let raced = 0; dlg.open('mar', { onRace: () => raced++ }); dlg.close(); dlg.react('mar', { passed: false });
  w = D()[0]; assert.strictEqual(text(one(w, 'ddd-text')), 'So close.'); assert(one(w, 'ddd-stars').hidden);
  assert.deepStrictEqual(visible(w).map(b => b.textContent), ['Try again', 'Close']);
  visible(w)[0].click(); assert.strictEqual(raced, 1); assert.strictEqual(D().length, 0);
})();

(function typingAndLong() {
  global.matchMedia = () => ({ matches: false }); timers = [];
  dlg.open('ned', {}); const w = D()[0], t = one(w, 'ddd-text');
  assert.strictEqual(one(w, 'ddd-sr').textContent, 'Hmm.', 'screen reader gets full line at once');
  assert(timers.length, 'typing active'); assert(text(t).length < 4);
  visible(w)[0].click(); assert.strictEqual(text(t), 'Hmm.', 'Next finishes typing first'); assert(one(w, 'ddd-info').hidden);
  assert.strictEqual(text(one(w, 'ddd-name')), LONG);
  visible(w)[0].click(); assert(text(one(w, 'ddd-goal')).includes('Win the race and answer 3 of 5 right'));
  dlg.close(); timers = []; global.matchMedia = () => ({ matches: true });
  assert.strictEqual(dlg.goalText({ minPlace: 2 }), 'Finish top 2'); assert.strictEqual(dlg.goalText({}), '');
})();

(function campaignMap() {
  const host = el('div'); host.ownerDocument = doc; const calls = [];
  const m = camp.render(host, { onTalk: id => calls.push(id), onQuickRace: () => calls.push('quick'), onBack: () => calls.push('back') });
  assert.strictEqual(byCls(host, 'ddc-tab').length, 2);
  assert.strictEqual(byCls(host, 'ddc-tab')[0].getAttribute('aria-selected'), 'true');
  assert.strictEqual(byCls(host, 'ddc-tab')[1].getAttribute('aria-disabled'), 'true');
  assert.strictEqual(byCls(host, 'ddc-npc').length, 3);
  const rows = byCls(host, 'ddc-npc');
  assert(rows[0].className.includes('next') === false);
  assert(rows[1].className.includes('next'), 'ned is next up');
  assert.strictEqual(text(one(rows[1], 'ddc-npc-name')), LONG);
  assert(text(one(rows[1], 'ddc-npc-hint')).includes('by the clock tower'));
  assert.strictEqual(text(one(rows[0], 'ddc-npc-stars')), '\u2605\u2605\u2606');
  assert(rows[2].className.includes('locked')); assert.strictEqual(text(one(rows[2], 'ddc-npc-why')), 'Talk to ' + LONG + ' first');
  byCls(rows[2], 'ddc-npc-btn')[0].click(); assert.deepStrictEqual(calls, [], 'locked row does nothing');
  byCls(rows[0], 'ddc-npc-btn')[0].click(); one(host, 'ddc-continue').click(); assert.deepStrictEqual(calls, ['mar', 'ned']);
  assert(text(one(host, 'ddc-next-name')) === LONG);
  one(host, 'ddc-quickbtn').click(); one(host, 'ddc-back').click(); assert.deepStrictEqual(calls.slice(2), ['quick', 'back']);
  // locked chapter tab shows reason and greyed npc
  byCls(host, 'ddc-tab')[1].click();
  assert.strictEqual(text(one(host, 'ddc-lock')), 'Beat Jo to unlock');
  assert(byCls(host, 'ddc-npc')[0].className.includes('locked'));
  byCls(host, 'ddc-npc-btn')[0].click(); assert.strictEqual(calls.length, 4);
  // keyboard between tabs
  byCls(host, 'ddc-tab')[1].fire('keydown', { key: 'ArrowLeft' }); assert.strictEqual(text(one(host, 'ddc-chname')), 'Docket City');
  // live update
  stars = { mar: 3, ned: 1 }; m.refresh(); assert.strictEqual(text(one(byCls(host, 'ddc-npc')[0], 'ddc-npc-stars')), '\u2605\u2605\u2605');
  assert(!byCls(host, 'ddc-npc')[2].className.includes('locked'));
  // throwing campaign does not throw
  global.DDCampaign = { chapters() { throw new Error('x'); } }; assert.doesNotThrow(() => m.refresh());
  global.DDCampaign = { chapters: () => [] }; m.refresh(); assert(text(one(host, 'ddc-empty')).includes('No chapters'));
})();

(function realModule() { // integration with the real DDCampaign when present
  let C; try { const mem = {}; global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
    global.DDCampaign = undefined; require('../game/tracks.js'); require('../game/campaign.js'); require('../game/campaign-compat.js'); C = global.DDCampaign; } catch (e) { return; }
  if (!C || typeof C.chapters !== 'function') return;
  try { C.reset(); } catch (e) {}
  const host = el('div'); host.ownerDocument = doc; const m = camp.render(host, { onTalk() {} });
  assert(byCls(host, 'ddc-tab').length >= 1); assert(byCls(host, 'ddc-npc').length >= 1);
  assert(byCls(host, 'ddc-npc').some(r => r.className.includes('next')), 'a next-up row from nextHint');
  assert.strictEqual(typeof C.complete, 'function', 'compat layer present'); const first = C.chapters()[0].npcs[0].id; dlg.open(first, {}); assert.strictEqual(D().length, 1); dlg.close();
  const r = C.complete(first, { place: 1, correct: 6, total: 6, bagels: 1, wrong: 0 });
  dlg.react(first, r); assert(text(one(D()[0], 'ddd-stars')).length >= 3); for (let i = 0; i < 5 && one(D()[0], 'ddd-hint').hidden; i++) visible(D()[0])[0].click(); assert(text(one(D()[0], 'ddd-hint')).startsWith('Next: go see')); assert(!text(one(D()[0], 'ddd-hint')).includes('Go see', 10), 'no duplicated hint'); dlg.close();
  m.refresh(); assert(text(one(byCls(host, 'ddc-npc')[0], 'ddc-npc-stars')).startsWith('\u2605'));
  try { C.reset(); } catch (e) {}
})();

(function noInnerHTML() {
  const src = require('fs').readFileSync(__dirname + '/../game/ui/dialogue.js', 'utf8') + require('fs').readFileSync(__dirname + '/../game/ui/campaign.js', 'utf8');
  assert(!/innerHTML|eval\(|http:\/\//.test(src));
})();
console.log('test-campaign-ui OK');

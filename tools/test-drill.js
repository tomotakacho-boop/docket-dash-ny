// node tools/test-drill.js - exercises game/ui/drill.js against a fake DOM and fake localStorage
const assert = require('assert');
function mk(tag) {
  const e = { tag, children: [], cls: new Set(), style: {}, listeners: {}, attrs: {}, _t: '', disabled: false, className: '', id: '', value: '', checked: false, type: '', name: '',
    get textContent() { return this.children.length ? this.children.map(c => c.textContent).join('') : this._t; },
    set textContent(v) { this.children = []; this._t = String(v); },
    get firstChild() { return this.children[0]; },
    get className() { return [...this.cls].join(' '); }, set className(v) { this.cls = new Set(String(v).split(/\s+/).filter(Boolean)); },
    classList: { add: c => e.cls.add(c), remove: c => e.cls.delete(c), contains: c => e.cls.has(c) },
    appendChild(c) { this.children.push(c); c.parent = this; return c; }, setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }, focus() { doc.active = this; },
    click() { if (!this.disabled) (this.listeners.click || []).slice().forEach(f => f({})); } };
  return e;
}
function walk(e, f) { f(e); e.children.forEach(c => walk(c, f)); }
const doc = { active: null, createElement: mk, getElementById: () => null };
const store = {};
global.window = global; require('../game/questions.js'); global.document = doc;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const kl = []; global.addEventListener = (t, f) => { if (t === 'keydown') kl.push(f); }; global.removeEventListener = (t, f) => { const i = kl.indexOf(f); if (i >= 0) kl.splice(i, 1); };
require('../game/srs.js'); require('../game/ui/drill.js');
const D = window.DDUI.drill, Q = window.BAR_DATA.questions, byId = {}; Q.forEach(q => byId[q.id] = q);
const press = key => kl.slice().forEach(f => f({ key, preventDefault() {}, stopPropagation() {} }));
const host = mk('div'); doc.getElementById = id => (id === 'drill' ? host : null);
const calls = { ans: [], checkIn: 0 }; window.DDProgress = { recordAnswer: ok => calls.ans.push(ok), checkIn: () => calls.checkIn++ };
const answersBtns = () => { const r = []; walk(host, e => { if (e.cls.has('dr-ans')) r.push(e); }); return r; };
const shown = () => { const stem = []; walk(host, e => { if (e.cls.has('dr-stem')) stem.push(e.textContent); }); return Q.find(q => q.q === stem[0]); };
const idxOfText = (q, right) => answersBtns().findIndex(b => (b.children[1].textContent === q.a) === right);
store['docketdash.v1'] = JSON.stringify({ name: 'Tomo', coins: 42, q: {} });

(function setup() {
  D.render(host); let boxes = 0, radios = 0; walk(host, e => { if (e.type === 'checkbox') boxes++; if (e.type === 'radio') radios++; });
  assert.strictEqual(boxes, 8); assert.strictEqual(radios, 6);
})();
(function drill() {
  assert(D.start({ subjects: ['civpro', 'torts'], n: 10, timer: 0 }));
  assert.strictEqual(calls.checkIn, 1); assert.strictEqual(kl.length, 1);
  const first = shown(); assert(['civpro', 'torts'].includes(first.t));
  const labels = answersBtns().map(b => b.children[0].textContent); assert.deepStrictEqual(labels, ['1', '2', '3', '4']);
  press('a'); press('A'); press('b');
  assert(answersBtns().every(b => !b.disabled), "letter keys do nothing");
  // wrong answer on question 1 by key
  const wrongIdx = idxOfText(first, false); press(String(wrongIdx + 1));
  assert(answersBtns().every(b => b.disabled));
  let txt = host.textContent; assert(txt.includes('Incorrect')); assert(txt.includes(first.why));
  const sav = JSON.parse(store['docketdash.v1']);
  assert.strictEqual(sav.name, 'Tomo'); assert.strictEqual(sav.coins, 42, 'other fields survive');
  const rec = sav.q[first.id]; assert(rec && rec.learning && rec.lapses === 1 && rec.s === 1 && rec.c === 0 && rec.w === true);
  press('2'); assert.strictEqual(JSON.parse(store['docketdash.v1']).q[first.id].s, 1, 'digit ignored in feedback phase');
  press('Enter');
  // requeue: first question returns as the 3rd next question
  const seq = [first.id]; let missedAgain = false;
  const log = [];
  // answer 2 more correctly, then expect first again
  for (let k = 0; k < 2; k++) { const q = shown(); seq.push(q.id); press(String(idxOfText(q, true) + 1)); assert(host.textContent.includes('Correct.')); press(' '); }
  const again = shown(); assert.strictEqual(again.id, first.id, 'wrong answer re-queued 3 questions later');
  press(String(idxOfText(again, true) + 1)); press('Enter');
  const r2 = JSON.parse(store['docketdash.v1']).q[first.id]; assert(r2.learning && r2.s === 2 && r2.c === 1, 'one right: still learning');
  // finish the rest correctly; first should return once more (after 8 more) if the queue is long enough
  let guard = 0;
  while (!host.textContent.includes('Drill complete') && guard++ < 40) { const q = shown(); press(String(idxOfText(q, true) + 1)); press('Enter'); }
  assert(host.textContent.includes('Drill complete'), 'summary shown');
  assert(host.textContent.includes('9 of 10') || host.textContent.includes('correct first time'));
  assert(host.textContent.includes('Missed (1)') && host.textContent.includes(first.why), 'missed list with rule');
  assert(host.textContent.includes('Drill missed only') && host.textContent.includes('Back'));
  assert(calls.ans.length >= 12 && calls.ans[0] === false);
  const r3 = JSON.parse(store['docketdash.v1']).q[first.id]; assert(!r3.learning, 'two right in a row cleared learning');
  assert.strictEqual(calls.checkIn, 1, 'checkIn once');
})();
(function fiveAndMissedOnly() {
  const ids = Q.slice(0, 5).map(q => q.id); calls.ans.length = 0;
  assert(D.start({ ids })); let n = 0; const seen = [];
  while (!host.textContent.includes('Drill complete') && n++ < 30) {
    const q = shown(); seen.push(q.id); const right = seen.length !== 2 && seen.length !== 4;
    press(String(idxOfText(q, right) + 1)); press('Enter');
  }
  assert.strictEqual(new Set(seen).size, 5); assert(seen.length > 5, 'misses re-asked');
  assert(host.textContent.includes('Missed (2)'), host.textContent);
  let mb = null, bb = null; walk(host, e => { if (e.textContent === 'Drill missed only' && e.tag === 'button') mb = e; if (e.textContent === 'Back' && e.tag === 'button') bb = e; });
  mb.click(); const q = shown(); assert(q && [seen[1], seen[3]].includes(q.id), 'missed only restarts with missed ids');
  D.stop(); assert.strictEqual(kl.length, 0, 'key listener removed'); assert.strictEqual(host.textContent, '');
  D.render(host); assert(host.textContent.includes('Start drill'));
})();
(function timerOff() {
  D.start({ n: 10, timer: 20 }); let hasBar = false; walk(host, e => { if (e.cls.has('dr-bar')) hasBar = true; }); assert(hasBar); D.stop();
})();
(function packDailyDrill() {
  const q = { id: 'gre-verbal-001', t: 'verbal', topic: 'Inference', q: 'Which conclusion follows?', a: 'The stated result occurred.', d: ['It never occurred.', 'Every person agreed.', 'The cause is proven.'], x: ['The passage states the result.', 'No unanimity is stated.', 'The evidence does not establish cause.'], why: 'Use only the stated evidence.', lvl: 1 };
  global.DD = { D: { questions: [q] }, KEY: 'docketdash.gre.v1', save: { q: {} }, packId: () => 'gre', packKey: k => 'docketdash.gre.' + k, persist() {} };
  global.DDPacks = { active: () => ({ id: 'gre', subjects: [{ id: 'verbal', label: 'Verbal' }, { id: 'quant', label: 'Quant' }, { id: 'reading', label: 'Reading' }] }) };
  store['docketdash.gre.v1'] = JSON.stringify({ q: {} });
  let recorded = null; global.DDUI.daily = { record: r => { recorded = r; } };
  D.render(host); let boxes = 0; walk(host, e => { if (e.type === 'checkbox') boxes++; }); assert.strictEqual(boxes, 3, 'drill subjects follow the selected pack');
  assert(D.start({ ids: [q.id], n: 10, timer: 0, daily: true }));
  assert(host.textContent.includes(q.q));
  press(String(idxOfText(q, true) + 1)); press('Enter');
  assert(host.textContent.includes('Drill complete'));
  assert(JSON.parse(store['docketdash.gre.v1']).q[q.id], 'pack SRS is stored in the pack namespace');
  assert(!JSON.parse(store['docketdash.v1']).q[q.id], 'pack question does not enter the NY save');
  assert.deepStrictEqual(recorded, { correct: 1, total: 1, packId: 'gre' }, 'daily result records its pack');
  D.stop(); delete global.DD; delete global.DDPacks; delete global.DDUI.daily;
})();
console.log('drill tests ok');

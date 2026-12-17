// node tools/test-campaign-compat.js - game/campaign-compat.js on top of Codex's game/campaign.js
const assert = require('assert');
const mem = {}; let broken = false;
global.window = global;
global.localStorage = {
  getItem: k => { if (broken) throw new Error('x'); return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: (k, v) => { if (broken) throw new Error('x'); mem[k] = String(v); },
  removeItem: k => { delete mem[k]; }
};
require('../game/tracks.js'); const C = require('../game/campaign.js'); require('../game/campaign-compat.js');
const words = s => String(s).trim().split(/\s+/).length;
['chapters', 'npc', 'available', 'nextHint', 'setChapter', 'complete'].forEach(k => assert.strictEqual(typeof C[k], 'function', k));
['missions', 'districts', 'npcs', 'state', 'isUnlocked', 'evaluate', 'record', 'reset', 'getMission', 'getNpc'].forEach(k => assert(C[k], 'codex member kept: ' + k));
assert.strictEqual(global.DDCampaign, C);
C.missions.forEach(m => assert(global.DDTracks[m.track], 'track exists: ' + m.track));

C.reset();
// first person available
let av = C.available(); assert.deepStrictEqual(av.map(n => n.id), ['mara']);
assert.deepStrictEqual(C.nextHint(), { id: 'mara', name: 'Mara Velez', hint: 'Go see Mara Velez about First Shift' });
let n = C.npc('mara');
assert.deepStrictEqual(n.race, { track: 'civpro', laps: 3, minPlace: 6, minCorrect: 3, of: 6, ai: 0.8, mission: 'boroughs-01' });
[].concat(n.intro, n.success, n.fail).forEach(l => assert(l && words(l) <= 14, 'line <=14 words: ' + l));
C.npcs.forEach(p => { const x = C.npc(p.id); [].concat(x.intro, x.success, x.fail).forEach(l => assert(l && words(l) <= 14, l)); assert(x.race.minCorrect <= x.race.of); });
assert.strictEqual(C.npc('imani').locked, true); assert.strictEqual(C.npc('imani').available, false); assert(/Clear The Long Block first/.test(C.npc('imani').hint));
assert.strictEqual(C.npc('nobody'), null); assert.strictEqual(C.npc(null), null); assert.strictEqual(C.npc({}), null);
let ch = C.chapters(); assert.strictEqual(ch.length, C.districts.length);
assert.strictEqual(ch[0].unlocked, true); assert.strictEqual(ch[1].unlocked, false);
assert.strictEqual(ch[0].boss, 'mara'); assert.strictEqual(ch[0].npcs[0].boss, true); assert.strictEqual(ch[0].npcs[0].available, true);
assert.strictEqual(ch[1].npcs[0].locked, true);

// thresholds: fail leaves progress unchanged
let r = C.complete('mara', { place: 7, correct: 6, total: 6 }); assert.strictEqual(r.passed, false); assert.strictEqual(r.stars, 0);
r = C.complete('mara', { place: 1, correct: 2, total: 6 }); assert.strictEqual(r.passed, false);
assert.deepStrictEqual(C.state().results, {});
// boundary pass: place 6, 3/6 = 0.5
r = C.complete('mara', { place: 6, correct: 3, total: 6 });
assert.strictEqual(r.passed, true); assert.strictEqual(r.stars, 1); assert.strictEqual(r.chapterDone, false);
assert.deepStrictEqual(r.unlocked, []); assert.strictEqual(r.next.id, 'mara');
assert(C.state().results['boroughs-01'], 'consistent with record()');
assert.strictEqual(C.npc('mara').missionId, 'boroughs-02'); assert.strictEqual(C.npc('mara').race.minCorrect, 5);
// chapter done and unlock of next person
r = C.complete('mara', { place: 1, correct: 8, total: 8 });
assert.strictEqual(r.passed, true); assert.strictEqual(r.stars, 3); assert.strictEqual(r.chapterDone, true);
assert.deepStrictEqual(r.unlocked, ['imani']); assert.strictEqual(r.next.id, 'imani');
assert.strictEqual(C.nextHint().hint, 'Go see Imani Okafor about Greenway Trial');
assert.strictEqual(C.chapters()[1].unlocked, true);
assert.strictEqual(C.chapters()[0].npcs[0].done, true); assert.strictEqual(C.chapters()[0].npcs[0].stars, 3);
// done person can be replayed, never throws, progress keeps best
assert.strictEqual(C.available().some(x => x.id === 'mara'), false);
assert.strictEqual(C.npc('mara').done, true); assert.strictEqual(C.npc('mara').race.mission, 'boroughs-02');
r = C.complete('mara', { place: 5, correct: 5, total: 8 }); assert.strictEqual(r.passed, true); assert.strictEqual(C.state().results['boroughs-02'].stars, 3);
// locked person cannot complete
r = C.complete('sol', { place: 1, correct: 10, total: 10 }); assert.strictEqual(r.passed, false); assert(!C.state().results['redline-01']);
// full run to the end
['imani', 'imani', 'ada', 'leo', 'sol', 'sol', 'bea', 'bea', 'kenji'].forEach(id => assert.strictEqual(C.complete(id, { place: 1, correct: 20, total: 20 }).passed, true, id));
let last = C.complete('kenji', { place: 1, correct: 15, total: 15 });
assert.strictEqual(last.passed, true); assert.strictEqual(last.chapterDone, true); assert.strictEqual(last.next, null); assert.strictEqual(C.nextHint(), null); assert.deepStrictEqual(C.available(), []);

// hostile inputs
C.reset();
[undefined, null, 5, 'x', [], { place: NaN, correct: Infinity, total: 0 }, { place: -3, correct: -1, total: -1 }, { place: 1, correct: 99, total: 1 }, { place: '1', correct: '6', total: '6' }].forEach(x => assert.doesNotThrow(() => C.complete('mara', x)));
C.reset();
[undefined, null, 7, {}, [], '__proto__', 'constructor', 'toString'].forEach(id => { assert.doesNotThrow(() => C.complete(id, { place: 1, correct: 6, total: 6 })); assert.strictEqual(C.complete(id, {}).passed, false); assert.strictEqual(C.npc(id), null); });
assert.deepStrictEqual(C.state().results, {});
assert.strictEqual(C.complete('mara', { place: 1, correct: 99, total: 1 }).passed, true, 'accuracy clamped to 1');
assert.strictEqual(C.setChapter('nope'), false); assert.strictEqual(C.setChapter({}), false); assert.strictEqual(C.setChapter(null), false);

// setChapter / currentChapter
C.reset(); delete mem['docketdash.campaign.ui'];
assert.strictEqual(C.currentChapter(), 'boroughs');
assert.strictEqual(C.setChapter('canopy'), true); assert.deepStrictEqual(JSON.parse(mem['docketdash.campaign.ui']), { chapter: 'canopy' });
assert.strictEqual(C.currentChapter(), 'boroughs', 'locked chapter not selectable');
C.complete('mara', { place: 1, correct: 6, total: 6 }); C.complete('mara', { place: 1, correct: 8, total: 8 });
assert.strictEqual(C.currentChapter(), 'canopy');
assert.strictEqual(C.setChapter('boroughs'), true); assert.strictEqual(C.currentChapter(), 'boroughs');

// corrupt / broken storage
mem['docketdash.campaign.v1'] = '{not json'; mem['docketdash.campaign.ui'] = '[1,2';
assert.deepStrictEqual(C.available().map(x => x.id), ['mara']); assert.doesNotThrow(() => C.chapters()); assert.strictEqual(C.currentChapter(), 'boroughs');
mem['docketdash.campaign.v1'] = JSON.stringify({ results: { 'boroughs-01': { stars: 99, bestPlace: -4, bestAccuracy: 'x' }, ghost: { stars: 3 }, 'boroughs-02': 7 } });
assert.strictEqual(C.chapters()[0].npcs[0].stars <= 3, true); assert.strictEqual(C.npc('mara').missionId, 'boroughs-02');
mem['docketdash.campaign.v1'] = 'null'; assert.strictEqual(C.npc('mara').missionId, 'boroughs-01');
broken = true;
assert.doesNotThrow(() => { C.chapters(); C.available(); C.nextHint(); C.npc('mara'); C.complete('mara', { place: 1, correct: 6, total: 6 }); });
assert.strictEqual(C.setChapter('canopy'), false); assert.strictEqual(C.currentChapter(), 'boroughs');
broken = false;

// augment-only: existing members are not replaced
const src = require('fs').readFileSync(__dirname + '/../game/campaign-compat.js', 'utf8');
assert(!/innerHTML|eval\(|http:\/\//.test(src));
console.log('test-campaign-compat OK');

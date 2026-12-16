/* Pack storage stays on docketdash.v1 for the NY bar. Run with node tools/check-packstate.js. */
const assert = require('node:assert/strict');
global.window = global;
const mem = {};
global.localStorage = { getItem(k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }, setItem(k, v) { mem[k] = String(v); } };
mem['docketdash.v1'] = JSON.stringify({ q: { 'ny-1': { s: 3, c: 2 } }, best: { ny: 1 }, mute: false, tr: {}, days: [10] });
mem['docketdash.exam'] = '2026-07-28';
global.BAR_DATA = { questions: [{ id: 'ny-1', t: 'ny', q: 'q', a: 'a', d: ['b', 'c', 'd'] }] };
require('../game/packs.js');
require('../game/packstate.js');
const DD = { D: { questions: global.BAR_DATA.questions }, save: { q: {}, best: {}, mute: false }, KEY: 'docketdash.v1', SUBJECT: {}, byId: { 'ny-1': global.BAR_DATA.questions[0] } };
DDPackState.boot(DD);
assert.equal(DD.KEY, 'docketdash.v1');
assert.equal(DD.save.q['ny-1'].s, 3);
assert.equal(DD.packKey('exam'), 'docketdash.exam');
assert.equal(DD.term('docket', 'Docket'), 'Docket');
assert.equal(DD.enabledSubjects(), null);
assert.equal(DD.D.questions, global.BAR_DATA.questions);
const demoQs = [{ id: 'demo-1', t: 'verbal', q: 'q', a: 'a', d: ['b', 'c', 'd'] }];
global.DDPackBanks = { 'demo-exam': demoQs };
assert.equal(DDPacks.register({
  id: 'demo-exam', name: 'Demo Exam', kind: 'grad', status: 'ready', accent: '#2255aa',
  subjects: [{ id: 'verbal', label: 'Verbal', short: 'Verbal' }], questionFiles: []
}).id, 'demo-exam');
DDPacks.setActive('demo-exam');
assert.equal(DD.KEY, 'docketdash.demo-exam.v1');
assert.equal(DD.save.q['ny-1'], undefined);
assert.equal(JSON.parse(mem['docketdash.v1']).q['ny-1'].s, 3);
assert.equal(DD.D.questions, demoQs);
assert.equal(DD.byId['demo-1'].t, 'verbal');
assert.equal(DD.term('docket', 'Docket'), 'Docket');
DDPacks.setActive('bar-ny');
assert.equal(DD.KEY, 'docketdash.v1');
assert.equal(DD.save.q['ny-1'].s, 3);
assert.equal(DD.D.questions[0].id, 'ny-1');
global.DDPackQuestionBank = { 'demo-bank': [{ id: 'bank-1', t: 'lr', q: 'q', a: 'a', d: ['b', 'c', 'd'] }] };
assert.equal(DDPacks.register({
  id: 'demo-bank', name: 'Bank', kind: 'law', status: 'beta', accent: '#111111',
  subjects: [{ id: 'lr', label: 'LR', short: 'LR' }], questionFiles: []
}).id, 'demo-bank');
DDPacks.setActive('demo-bank');
assert.equal(DD.D.questions[0].id, 'bank-1');
DDPacks.setActive('bar-ny');
assert.equal(DD.D.questions[0].id, 'ny-1');
console.log('pack state ok');

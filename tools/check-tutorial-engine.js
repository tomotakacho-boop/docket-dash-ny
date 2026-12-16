/* Engine contract for the driving tutorial. Run with node tools/check-tutorial-engine.js. */
const assert = require('node:assert/strict');
global.window = global;
require('../game/tutorial-questions.js');
const events = [];
global.CustomEvent = class CustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } };
global.dispatchEvent = function (ev) { events.push(ev.detail); };
global.DD = {
  state: 'menu', keys: { left: false, right: false, brake: false, drift: false },
  items: [], rivals: [], log: [], save: { q: {} }, MAXS: 76, HALF: 13,
  S: { len: 1000, lesson: { lengthScale: 0.72, roadWidthScale: 1.25, driftTurn: [0.27, 0.43], boxLine: 0.64 } },
  SUBJECT: {}, RIVALS: [{ name: 'A', color: '#111', kind: 'owl' }, { name: 'B', color: '#222', kind: 'cat' }, { name: 'C', color: '#333', kind: 'dog' }],
  show() {}, audio() {}, beep() {},
  Music: { start() {}, duck() {}, stop() {} },
  seen: { clear() {} },
  buildWorld(t) { assert.equal(t.id, 'tutorial'); },
  askQuestion() { global.DD.asked = (global.DD.asked || 0) + 1; global.DD.cur = { q: global.DD.queue[0].q, ok: false }; },
  answer() {},
  resume() { global.DD.state = 'race'; global.DD.cur = null; },
  useItem() { if (global.DD.items.length) global.DD.items.shift(); },
  toMenu() { global.DD.state = 'menu'; }
};
global.DDUI = {
  tutorial: {
    active: false,
    start() { this.active = true; global.DD.startTutorial(); },
    stop() { this.active = false; },
    isActive() { return this.active; },
    onFinish(fn) { this._fn = fn; }
  }
};
require('../game/tutorial.js');
const api = global.DD.tutorial;
const ids = api.questions().map(q => q.id);
assert.deepEqual(ids, ['tut-steering', 'tut-drift-release', 'tut-docket-item', 'tut-use-item']);
assert.equal(typeof api.say, 'undefined');
DD.startTutorial();
assert.equal(DD.state, 'race');
assert.equal(DD.tutorial.on, true);
assert.equal(DD.speed, 76 * 0.6);
assert.equal(DD.rivals.length, 0);
assert.ok(Math.abs(DD.dist - 50) < 1);
DD.keys.left = true;
api.tick(0.5);
assert.equal(events.filter(e => e.type === 'steer').length, 1);
DD.keys.left = false; DD.keys.brake = true;
api.tick(0.1);
assert.equal(events.some(e => e.type === 'brake'), true);
api.noteDrift(); api.noteDrift();
assert.equal(events.filter(e => e.type === 'driftStart').length, 1);
api.noteMini(2);
assert.deepEqual(events.find(e => e.type === 'miniturbo'), { type: 'miniturbo', tier: 2 });
assert.equal(api.boxFrac, 0.64);
const at = api.boxAt;
api.tryBox(at - 1);
DD.dist = at;
assert.equal(api.tryBox(at - 1), true);
assert.equal(DD.asked, 1);
assert.equal(DD.queue[0].q.id, 'tut-docket-item');
assert.equal(DD.save.q['tut-docket-item'], undefined);
api.answered(false);
DD.cur = { ok: false };
api.pendingRetry = true;
DD.resume();
assert.equal(DD.queue[0].q.t, 'tutorial');
assert.ok(String(DD.queue[0].q.id).indexOf('tut-') === 0);
DD.items = ['Nitro'];
DD.useItem();
assert.equal(events.some(e => e.type === 'itemUsed' && e.id === 'Nitro'), true);
assert.equal(DD.rivals.length, 2);
assert.equal(DD.rivals[0].tutPace, 0.7);
assert.equal(DD.rivals[1].tutPace, 0.7);
api.noteProgress(DD.dist);
DD.dist += DD.S.len;
api.noteProgress(DD.dist - DD.S.len);
assert.equal(events.some(e => e.type === 'lap'), true);
assert.equal(events.some(e => e.type === 'finish'), true);
DDUI.tutorial._fn('done');
assert.equal(DD.tutorial.on, false);
assert.equal(DD.state, 'menu');
assert.equal(DD.tutorial.result, 'done');
console.log('tutorial engine ok');

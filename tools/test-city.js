/* City hub: weighty walk, and the campaign door. Does not touch bar-NY saves. */
const assert = require('assert');
const mem = {};
global.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: function (k, v) { mem[k] = String(v); },
  removeItem: function (k) { delete mem[k]; }
};
const camp = require('../game/campaign.js');
const city = require('../game/city.js');

camp.reset();
assert.strictEqual(city.nextMission(camp).id, 'boroughs-01');
assert.strictEqual(city.nextMission(camp).npc, 'mara');
assert.strictEqual(city.openForNpc(camp, 'imani'), null);

var fail = camp.record('boroughs-01', { place: 1, accuracy: 0.2 });
assert.strictEqual(fail.passed, false);
assert.strictEqual(city.nextMission(camp).id, 'boroughs-01');
assert.strictEqual(camp.record('canopy-01', { place: 1, accuracy: 1 }).locked, true);
assert.strictEqual(city.nextMission(camp).npc, 'mara');

var pass = camp.record('boroughs-01', { place: 4, accuracy: 0.6 });
assert.strictEqual(pass.passed, true);
assert.strictEqual(city.nextMission(camp).id, 'boroughs-02');
assert.strictEqual(city.openForNpc(camp, 'mara').id, 'boroughs-02');
assert.strictEqual(city.nextMission(camp).npc, 'mara');

assert.strictEqual(camp.record('boroughs-02', { place: 3, accuracy: 0.7 }).passed, true);
assert.strictEqual(city.nextMission(camp).npc, 'imani');
assert.strictEqual(city.openForNpc(camp, 'imani').id, 'canopy-01');

assert.strictEqual(city.accuracyFromLog([]), 0);
assert.strictEqual(city.accuracyFromLog([
  { q: { id: 'a' }, ok: true },
  { q: { id: 'b' }, ok: false },
  { q: { id: 'b' }, ok: true }
]), 0.5);
assert.strictEqual(city.accuracyFromLog([{ q: { id: 'a' }, ok: true }]), 1);

var b = { yaw: 0, yawVel: 0, vx: 0, vz: 0 };
city.stepBody(b, { throttle: 1, yaw: 0 }, 1 / 60);
var sp = Math.hypot(b.vx, b.vz);
assert(sp > 0.02 && sp < 0.45, 'first step ' + sp);
for (var i = 0; i < 7; i++) city.stepBody(b, { throttle: 1, yaw: 0 }, 1 / 60);
sp = Math.hypot(b.vx, b.vz);
assert(sp < 1.2, 'still building speed ' + sp);
for (var j = 0; j < 80; j++) city.stepBody(b, { throttle: 1, yaw: 0 }, 1 / 60);
sp = Math.hypot(b.vx, b.vz);
assert(sp > 1.7 && sp <= city.walkSpeed + 0.02, 'cruise ' + sp);
var before = sp;
city.stepBody(b, { throttle: 0, yaw: 0 }, 1 / 60);
var after = Math.hypot(b.vx, b.vz);
assert(after < before && after > before * 0.7, 'coast ' + after);

b = { yaw: 0, yawVel: 0, vx: 0, vz: 0 };
for (var k = 0; k < 6; k++) city.stepBody(b, { throttle: 0, yaw: 1 }, 1 / 60);
assert(Math.abs(b.yaw) > 0.005 && Math.abs(b.yaw) < 0.35, 'yaw ' + b.yaw);

camp.reset();
assert.strictEqual(mem['docketdash.v1'], undefined);
console.log('city hub: weighted walk, campaign door, five-npc chain');

/* Local ghost stores one best lap. Run with node tools/check-ghost.js. */
const assert = require('node:assert/strict');
global.window = global;
const mem = {};
global.localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem(k, v) { mem[k] = String(v); }
};
const ghost = require('../game/ghost.js');
const DD = global.DD;
DD.state = 'race';
DD.track = { id: 'mixed' };
DD.packId = function () { return 'bar-ny'; };
DD.tutorial = { on: false };
DD.raceT = 0;
DD.lap = 0;
DD.dist = 10;
DD.d = 0;
ghost.reset();
ghost.tick();
DD.raceT = 0.25; DD.dist = 40; ghost.tick();
DD.raceT = 0.5; DD.dist = 80; ghost.tick();
DD.raceT = 0.75; DD.dist = 120; ghost.tick();
DD.raceT = 1; DD.dist = 160; ghost.tick();
DD.raceT = 1.25; DD.dist = 200; ghost.tick();
assert.equal(ghost.pose(), null);
DD.lap = 1;
DD.raceT = 1.3;
ghost.tick();
const saved = ghost.best();
assert.ok(saved && saved.s.length > 4 && saved.t > 1 && saved.t < 1.5);
assert.ok(mem['docketdash.ghost.bar-ny.mixed']);
DD.tutorial.on = true;
DD.raceT = 2;
ghost.tick();
assert.equal(ghost.pose(), null);
DD.tutorial.on = false;
ghost.reset();
DD.lap = 0;
DD.raceT = 0.1;
DD.dist = 12;
ghost.tick();
assert.ok(ghost.pose() && ghost.pose().dist >= 10);
console.log('ghost ok');

/* Campaign routes keep the selected exam identity when worlds are rebuilt. */
'use strict';
const assert = require('assert');
global.window = global;
require('../game/tracks.js');
const base = { top: 'original' }, seen = [];
const D = global.DD = {
  TH: { civpro: base, mixed: base }, world: {}, track: null,
  buildPath(t) { seen.push(t.id); },
  buildWorld(t) { this.track = t; this.look = this.TH[t.id].top; this.buildPath(t); },
  startRace(t) { if (this.track !== t || !this.world) this.buildWorld(t); }
};
require('../game/campaign.js');
const t = { id: 'civpro' };
D.cityRace = true; D.cityMission = 'boroughs-01'; D.startRace(t);
assert.strictEqual(seen.pop(), 'city'); assert.strictEqual(D.track, t);
assert.notStrictEqual(D.look, base.top); assert.strictEqual(D.TH.civpro, base);
D.cityMission = 'canopy-01'; D.startRace(t); assert.strictEqual(seen.pop(), 'jungle');
D.cityMission = 'manhattan-01'; D.startRace(t); assert.strictEqual(seen.pop(), 'manhattan');
assert.notStrictEqual(D.look, base.top); assert.strictEqual(D.TH.civpro, base);
D.cityRace = false; D.startRace(t); assert.strictEqual(seen.pop(), 'civpro');
console.log('test-campaign-courses ok');

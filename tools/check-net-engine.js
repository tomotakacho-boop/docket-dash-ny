/* Multiplayer transport rules. Run with node tools/check-net-engine.js. */
const assert = require('node:assert/strict');
global.window = global;
global.DDItems = { defs: { Nitro: 1, Objection: 1, Stay: 1 } };
global.DDUI = { avatar: {
  publicProfile(priv) { var o = { name: 'Counsel', preset: 'gavel', color: '#f6c433' }; if (priv) o.photo = 'data:image/jpeg;base64,aaaa'; return o; },
  validatePeer(obj, priv) { var o = { name: obj.name || 'Counsel', preset: 'gavel', color: '#f6c433' }; if (priv && obj.photo) o.photo = obj.photo; return o; }
}};
require('../game/net-protocol.js');
const mp = require('../game/net.js');
assert.equal(typeof mp.host, 'function');
assert.equal(typeof mp.find, 'function');
assert.equal(typeof mp.send, 'function');
const room = mp._room;
room.privateRoom = false;
room.limiter = { allow() { return true; }, forget() {} };
room.role = 'guest'; room.code = 'BCDF'; room.nonces = { host: 5, me: 9 };
const badPhoto = mp._profileIn({ name: 'Ava', photo: 'data:image/jpeg;base64,aaaa' }, false);
assert.equal(badPhoto.photo, undefined);
const okPhoto = mp._profileIn({ name: 'Ava', photo: 'data:image/jpeg;base64,aaaa' }, true);
assert.equal(okPhoto.photo, 'data:image/jpeg;base64,aaaa');
mp._ingest('p1', { type: 'state', t: 1, d: 0, dist: 10, speed: 20, drift: false, item: 'NotARealItem' });
assert.equal(room.ghosts.p1.item, null);
mp._ingest('p1', { type: 'state', t: 2, d: 0.1, dist: 12, speed: 21, drift: 0, item: 'Nitro' });
assert.equal(room.ghosts.p1.item, 'Nitro');
mp._ingest('p1', { type: 'item', kind: 'constructor', from: 'p1', to: 'p2', at: 1 });
assert.equal(room.ghosts.p1.dist, 12);
const seed = mp._hashJoin('BCDF', { host: 5, me: 9 });
assert.equal(seed, mp._hashJoin('BCDF', { me: 9, host: 5 }));
room.on = true;
mp._ingest('host', { type: 'start', seed: 1, t0: 10, track: 'mixed', laps: 3, qseed: 1 });
assert.equal(room.on, false);
var relayed = [];
room.role = 'host'; room.on = true; room.hostId = 'host'; room.peerId = 'host'; room.selfId = 'host';
room.limiter = { allow() { return true; }, forget() {} };
room.players = [{ id: 'host' }, { id: 'g1', ai: false }, { id: 'g2', ai: false }];
room.conns = {
  g1: { send() {}, close() {} },
  g2: { send(m) { relayed.push(m); }, close() {} }
};
mp._ingest('g1', { type: 'bye' });
assert.equal(relayed.length, 1);
assert.equal(relayed[0].type, 'bye');
assert.equal(relayed[0].from, 'g1');
assert.equal(room.conns.g1, undefined);
var hostClosed = false;
room.role = 'guest'; room.on = true; room.hostId = 'host'; room.peerId = 'me'; room.selfId = 'me';
room.players = [{ id: 'host' }, { id: 'g1' }, { id: 'me' }];
room.conns = { host: { send() {}, close() { hostClosed = true; } } };
mp._ingest('host', { type: 'bye', from: 'g1' });
assert.equal(hostClosed, false);
assert.equal(room.on, true);
assert.equal(room.players.filter(function (p) { return p.id === 'g1' && p.ai; }).length, 1);
mp._ingest('host', { type: 'bye' });
assert.equal(room.on, false);
var nonceRelay = [];
room.role = 'host'; room.on = true; room.code = 'BCDF'; room.hostId = 'host';
room.limiter = { allow() { return true; }, forget() {} };
room.nonces = { host: 11 };
room.conns = { g1: { send() {}, close() {} }, g2: { send(m) { nonceRelay.push(m); }, close() {} } };
mp._ingest('g1', { type: 'nonce', n: 22 });
assert.equal(room.nonces.host, 11);
assert.equal(room.nonces.g1, 22);
assert.equal(nonceRelay[0].from, 'g1');
assert.equal(nonceRelay[0].n, 22);
room.role = 'guest'; room.hostId = 'host'; room.nonces = { host: 11, me: 3 };
mp._ingest('host', { type: 'nonce', n: 22, from: 'g1' });
mp._ingest('host', { type: 'nonce', n: 44, from: 'g2' });
assert.equal(room.nonces.host, 11);
assert.equal(room.nonces.g1, 22);
assert.equal(room.nonces.g2, 44);
assert.equal(mp._hashJoin('BCDF', room.nonces), mp._hashJoin('BCDF', { host: 11, me: 3, g1: 22, g2: 44 }));
var joined = [];
var peerHandlers = {};
room.role = 'host'; room.players = [{ id: 'ddny-Q-1' }]; room.selfId = 'ddny-Q-1'; room.nonces = { 'ddny-Q-1': 7 };
room.privateRoom = false; room.pack = 'bar-ny'; room.conns = {};
mp._acceptGuests({ on: function (ev, fn) { peerHandlers[ev] = fn; } });
assert.equal(typeof peerHandlers.connection, 'function');
peerHandlers.connection({
  peer: 'guest1',
  send: function (m) { joined.push(m.type); },
  close: function () {},
  on: function (ev, fn) { if (ev === 'open') fn(); }
});
assert.ok(room.conns.guest1);
assert.ok(joined.indexOf('profile') >= 0);
assert.ok(joined.indexOf('lobby') >= 0);
assert.equal(mp._stateHz, 20);
room.role = 'guest'; room.on = true; room.hostId = 'host'; room.peerId = 'me'; room.selfId = 'me';
room.budgets = null;
room.players = [{ id: 'host' }, { id: 'g1', ai: false }, { id: 'me' }];
room.conns = { host: { send() {}, close() {} } };
for (var i = 0; i < 90; i++) mp._ingest('host', { type: 'state', t: i, d: 0, dist: i, speed: 1, drift: false, item: null });
mp._ingest('host', { type: 'bye', from: 'g1' });
assert.equal(room.on, true);
assert.equal(room.players.filter(function (p) { return p.id === 'g1' && p.ai; }).length, 1);

var wire = [], seeds = [], decorated = 0, shown = null;
global.DDSRS = { buildSeeded: function (pool, subjects, seed, count) { seeds.push({ subjects: subjects.slice(), seed: seed, count: count }); return ['qa', 'qb']; } };
global.DD = {
  TRACKS: [{ id: 'mixed', name: 'Grand Prix' }, { id: 'civpro', name: 'Removal' }],
  LAPS: 3, GPL: 4,
  byId: { qa: { id: 'qa', q: 'Q', a: 'A', why: 'W' }, qb: { id: 'qb', q: 'Q2', a: 'B', why: 'W2' } },
  poolFor: function () { return [{ id: 'qa', t: 'civpro' }, { id: 'qb', t: 'civpro' }]; },
  log: [],
  startRace: function (t) { this.started = (this.started || 0) + 1; this.track = t; this.state = 'intro'; this.queue = []; this.mpRace = false; },
  show: function () {},
  finish: function () { this.raceT = 42.5; this.finalPlace = 1; this.log = [{ ok: false, q: { id: 'qa', q: 'Q', a: 'A', why: 'W' } }]; }
};
global.document = {
  getElementById: function (id) { return id === 'results' ? { appendChild: function () {} } : null; },
  createElement: function () { return { id: '' }; }
};
global.DDUI.results = { decorate: function () { decorated++; } };
global.DDUI.mpresults = { render: function () { this.show = function (data) { shown = data; }; }, show: function (data) { shown = data; } };
room.role = 'host'; room.on = true; room.code = 'BCDF'; room.hostId = 'host'; room.peerId = 'host'; room.selfId = 'host';
room.nonces = { host: 11, g1: 22 }; room.laps = 3; room.subjects = []; room.budgets = null; room.privateRoom = true;
room.players = [{ id: 'host', name: 'Host', color: '#111111' }, { id: 'g1', name: 'Guest', color: '#222222' }];
room.conns = { g1: { send: function (m) { wire.push(JSON.parse(JSON.stringify(m))); }, close: function () {} } };
mp.start({ subjects: ['civpro'], laps: 2 });
assert.equal(global.DD.started, 1);
assert.equal(global.DD.mpRace, true);
assert.equal(global.DD.state, 'count');
assert.equal(global.DD.LAPS, 2);
assert.equal(global.DD.track.id, 'civpro');
assert.ok(global.DD.countT > 2 && global.DD.countT < 4);
assert.deepEqual(global.DD.queue.map(function (item) { return item.q.id; }), ['qa', 'qb']);
assert.deepEqual(seeds[0].subjects, ['civpro']);
assert.equal(seeds[0].count, 8);
var startMsg = wire.filter(function (m) { return m.type === 'start'; })[0];
var roomMsg = wire.filter(function (m) { return m.type === 'room'; })[0];
assert.equal(startMsg.qseed, mp._hashJoin('BCDF', { host: 11, g1: 22 }));
assert.equal(startMsg.track, 'civpro');
assert.equal(startMsg.laps, 2);
assert.deepEqual(roomMsg.subjects, ['civpro']);
var hostIds = global.DD.queue.map(function (item) { return item.q.id; });
room.role = 'guest'; room.on = true; room.hostId = 'host'; room.selfId = 'g1'; room.peerId = 'g1';
room.nonces = { host: 11, g1: 22 }; room.budgets = null;
room.players = [{ id: 'host', name: 'Host' }, { id: 'g1', name: 'Guest' }];
mp._ingest('host', roomMsg);
mp._ingest('host', startMsg);
assert.equal(global.DD.started, 2);
assert.equal(global.DD.mpRace, true);
assert.equal(global.DD.state, 'count');
assert.deepEqual(global.DD.queue.map(function (item) { return item.q.id; }), hostIds);
assert.equal(seeds[1].seed, seeds[0].seed);
room.role = 'host'; room.on = true; room.selfId = 'host'; room.hostId = 'host';
room.players = [{ id: 'host', name: 'Host', color: '#111111' }, { id: 'g1', name: 'Guest', color: '#222222' }];
room.conns = { g1: { send: function (m) { wire.push(m); }, close: function () {} } };
global.DD.mpRace = true;
global.DD.finish();
var fin = wire.filter(function (m) { return m.type === 'finish'; }).pop();
assert.equal(fin.t, 42.5);
assert.equal(fin.place, 1);
assert.equal(fin.correct, 0);
assert.ok(decorated > 0);
assert.equal(shown.players.length, 2);
assert.equal(shown.missed.length, 1);
var relayedFin = [];
room.conns = { g1: { send: function () {}, close: function () {} }, g2: { send: function (m) { relayedFin.push(m); }, close: function () {} } };
mp._ingest('g1', { type: 'finish', t: 33, place: 2, correct: 3 });
assert.equal(room.finishes.g1.place, 2);
assert.equal(relayedFin[0].from, 'g1');
room.role = 'guest'; room.on = true; room.hostId = 'host'; room.selfId = 'g1'; room.finishes = {};
mp._ingest('host', { type: 'finish', t: 30, place: 2, correct: 4, from: 'g2' });
assert.equal(room.finishes.g2.correct, 4);
assert.equal(room.finishes.host, undefined);
mp._ingest('host', { type: 'finish', t: 28, place: 1, correct: 5 });
assert.equal(room.finishes.host.place, 1);
room.role = 'guest'; room.on = true; room.code = 'BCDF'; room.hostId = 'host'; room.selfId = 'g1';
room.nonces = { host: 11, g1: 22 }; room.conns = { host: { send: function () {}, close: function () {} } };
mp._ingest('host', { type: 'start', seed: 1, t0: Date.now() + 3000, track: 'civpro', laps: 2, qseed: 1 });
assert.equal(room.on, false);
console.log('net engine ok');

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
console.log('net engine ok');

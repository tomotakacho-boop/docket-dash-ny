/* Tests for game/net-protocol.js and DDSRS.buildSeeded. Run: node tools/check-net.js */
const N = require('../game/net-protocol.js'); const S = require('../game/srs.js');
global.window = global.window || {}; require('../game/questions.js');
const Q = window.BAR_DATA.questions; const bad = [];
const ok = (c, m) => { if (!c) bad.push(m); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* codes */
ok(N.ROOM_ALPHABET === 'BCDFGHJKLMNPQRSTVWXZ', 'alphabet');
for (let i = 0; i < 500; i++) { const c = N.makeCode(); ok(c.length === 4 && [...c].every(ch => N.ROOM_ALPHABET.includes(ch)), 'code shape ' + c); }
ok(N.makeCode(() => 0.999999999).length === 4 && N.makeCode(() => 0) === 'BBBB', 'makeCode edge rand');
ok(N.normalizeCode(' bk t-m ') === 'BKTM', 'normalize lower/space');
ok(N.normalizeCode('bktm') === 'BKTM', 'normalize lower');
['', 'BKT', 'BKTMD', 'BKT0', 'BKTA', 'BKTE', 'BKTI', 'BKTO', 'BK<M', null, undefined, 12345, {}].forEach(x => ok(N.normalizeCode(x) === null, 'normalize rejects ' + String(x)));
ok(N.peerId('BKTM') === 'ddny-BKTM' && N.MAX_PLAYERS === 4, 'peerId / MAX_PLAYERS');

/* validators: good messages */
const good = {
  hello: { type: 'hello', name: 'Tomo', livery: 'red', v: 1 },
  lobby: { type: 'lobby', players: [{ id: 'ddny-BKTM', name: 'Tomo', livery: 0, ready: true }], subjects: ['torts', 'contracts'], laps: 3, track: 'oval' },
  ready: { type: 'ready', on: true },
  start: { type: 'start', seed: 12345, t0: 1700000003000, track: 'oval', laps: 3, qseed: 99 },
  state: { t: 12.5, type: 'state', d: -1.2, dist: 340.5, speed: 55, drift: false, item: null },
  item: { type: 'item', kind: 'gavel', from: 'p1', to: 'p2', at: 1234.5 },
  answer: { type: 'answer', qid: Q[0].id, ok: true, ms: 4200 },
  finish: { type: 'finish', t: 95.2, place: 2, correct: 7 },
  bye: { type: 'bye' }
};
for (const k in good) { const r = N.validate(good[k]); ok(r.ok && r.msg.type === k, 'accepts good ' + k + ' ' + (r.why || '')); }
ok(N.TYPES.length === 9, 'nine types');

/* validators: bad messages */
const no = (m, why) => ok(N.validate(m).ok === false, 'rejects ' + why);
[null, undefined, 5, 'hello', [], [good.hello]].forEach(x => no(x, 'non-object ' + JSON.stringify(x)));
no({ type: 'nope' }, 'unknown type'); no({}, 'missing type'); no({ type: 'toString' }, 'proto key type'); no({ type: 7 }, 'numeric type');
const mod = (k, o) => Object.assign({}, good[k], o);
no(mod('hello', { name: 'X'.repeat(17) }), 'oversized name'); no(mod('hello', { name: 'X'.repeat(5000) }), 'huge name');
no(mod('hello', { name: '' }), 'empty name'); no(mod('hello', { name: '<>&' }), 'name only stripped chars'); no(mod('hello', { name: 42 }), 'numeric name');
no(mod('hello', { v: NaN }), 'NaN v'); no(mod('hello', { livery: {} }), 'object livery');
const nm = N.validate(mod('hello', { name: ' <b>Al\u0000ex</b>&\n ' })); ok(nm.ok && nm.msg.name === 'bAlex/b', 'name stripped: ' + (nm.msg && nm.msg.name));
ok(!/[<>&\u0000-\u001F]/.test(nm.msg.name), 'no bad chars survive');
no(mod('lobby', { players: [] }), 'empty players'); no(mod('lobby', { players: 'x' }), 'players not array');
no(mod('lobby', { players: Array(5).fill(good.lobby.players[0]) }), '5 players');
no(mod('lobby', { players: [{ id: 'a', name: 'X'.repeat(30), livery: 0, ready: true }] }), 'lobby long name');
no(mod('lobby', { players: [{ id: 'a', name: 'x', livery: 0, ready: 'yes' }] }), 'lobby ready type'); no(mod('lobby', { players: [null] }), 'null player');
no(mod('lobby', { subjects: Array(40).fill('torts') }), 'too many subjects'); no(mod('lobby', { laps: 0 }), 'laps 0'); no(mod('lobby', { laps: 1.5 }), 'laps fraction');
no(mod('ready', { on: 'true' }), 'ready string'); no(mod('ready', { on: undefined }), 'ready missing');
no(mod('start', { seed: -1 }), 'neg seed'); no(mod('start', { seed: 2 ** 33 }), 'huge seed'); no(mod('start', { t0: NaN }), 'NaN t0'); no(mod('start', { t0: Infinity }), 'Inf t0'); no(mod('start', { laps: 999 }), 'laps 999');
no(mod('state', { t: NaN }), 'state NaN t'); no(mod('state', { dist: Infinity }), 'state Inf dist'); no(mod('state', { speed: 1e9 }), 'state speed huge');
no(mod('state', { speed: '55' }), 'state speed string'); no(mod('state', { d: -1e9 }), 'state d huge'); no(mod('state', { item: '<script>' }), 'state item markup');
no(mod('item', { kind: '<img>' }), 'item kind markup'); no(mod('item', { to: '' }), 'item to empty'); no(mod('item', { at: NaN }), 'item at NaN');
no(mod('answer', { qid: '' }), 'qid empty'); no(mod('answer', { qid: 'a'.repeat(100) }), 'qid long'); no(mod('answer', { ok: 1 }), 'answer ok number'); no(mod('answer', { ms: -5 }), 'answer neg ms'); no(mod('answer', { ms: NaN }), 'answer NaN ms');
no(mod('finish', { place: 0 }), 'place 0'); no(mod('finish', { place: 5 }), 'place 5'); no(mod('finish', { correct: -1 }), 'neg correct'); no(mod('finish', { t: NaN }), 'finish NaN t');
/* validator returns a clean copy, not extra fields */
const ex = N.validate(Object.assign({ evil: '<x>', __proto__: { y: 1 } }, good.ready)); ok(ex.ok && !('evil' in ex.msg), 'extra fields dropped');

/* rate limiter */
let clock = 1000; const rl = N.makeRateLimiter(3, 1000, () => clock);
ok(rl.allow('a') && rl.allow('a') && rl.allow('a'), 'limiter allows up to max'); ok(!rl.allow('a'), 'limiter blocks over max');
ok(rl.allow('b'), 'limiter is per peer'); clock += 1001; ok(rl.allow('a'), 'limiter recovers after window');
rl.forget('a'); ok(rl.allow('a') && rl.allow('a') && rl.allow('a') && !rl.allow('a'), 'forget resets one peer');

/* seeded rng + shuffle */
const r1 = N.seededRng(5), r2 = N.seededRng(5); const a1 = [r1(), r1(), r1()], a2 = [r2(), r2(), r2()];
ok(same(a1, a2) && a1.every(x => x >= 0 && x < 1), 'rng deterministic in [0,1)'); ok(!same(a1, [N.seededRng(6)(), 0, 0].slice(0, 1).concat(a1.slice(1))), 'rng seed matters');
ok(Math.abs(N.seededRng(1)() - 0.6270739405881613) < 1e-12, 'mulberry32 known value for seed 1');
const base = Array.from({ length: 50 }, (_, i) => i);
ok(same(N.seededShuffle(base, 42), N.seededShuffle(base, 42)), 'shuffle deterministic'); ok(!same(N.seededShuffle(base, 42), N.seededShuffle(base, 43)), 'shuffle seed matters');
ok(same(N.seededShuffle(base, 42).slice().sort((a, b) => a - b), base), 'shuffle is a permutation'); ok(base[0] === 0 && base[49] === 49, 'shuffle does not mutate input');

/* buildSeeded with the real questions */
ok(Q.length === 179, 'expected 179 questions, got ' + Q.length);
const ids = new Set(Q.map(q => q.id)); ok(ids.size === Q.length, 'question ids unique');
const b1 = S.buildSeeded(Q, [], 777, 20), b2 = S.buildSeeded(Q, [], 777, 20);
ok(b1.length === 20 && same(b1, b2), 'buildSeeded deterministic + count'); ok(new Set(b1).size === 20 && b1.every(i => ids.has(i)), 'buildSeeded unique valid ids');
ok(!same(b1, S.buildSeeded(Q, [], 778, 20)), 'buildSeeded seed matters');
ok(same(b1, S.buildSeeded(Q.slice().reverse(), [], 777, 20)), 'buildSeeded independent of pool order (same on every device)');
ok(S.buildSeeded(Q, null, 1, 9999).length === Q.length, 'count larger than pool returns all'); ok(S.buildSeeded(Q, [], 1, 0).length === 0, 'count 0');
const subj = [...new Set(Q.map(q => q.t))]; ok(subj.length > 1, 'questions have several subjects (' + subj.join(',') + ')');
const one = subj[0], onlyOne = S.buildSeeded(Q, [one], 5, 9999), byId = {}; Q.forEach(q => byId[q.id] = q);
ok(onlyOne.length === Q.filter(q => q.t === one).length && onlyOne.every(i => byId[i].t === one), 'buildSeeded respects one subject');
const two = S.buildSeeded(Q, subj.slice(0, 2), 5, 9999); ok(two.every(i => subj.slice(0, 2).includes(byId[i].t)) && two.length === Q.filter(q => subj.slice(0, 2).includes(q.t)).length, 'buildSeeded respects two subjects');
ok(S.buildSeeded(Q, ['nonexistent'], 5, 10).length === 0, 'unknown subject gives empty');

if (bad.length) { console.error('net checks FAILED:\n - ' + bad.join('\n - ')); process.exit(1); }
console.log('net checks passed');

/* Docket Dash multiplayer protocol (owner: Claude). Message schema, validators, rate limiter, seeded RNG.
   No dependencies. Exposed as window.DDNet and module.exports. See docs/12-multiplayer.md.
   Every message is a plain object with a string field `type`; everything received must pass validate(). */
(function (root) {
  'use strict';
  const ROOM_ALPHABET = 'BCDFGHJKLMNPQRSTVWXZ';
  const CODE_LEN = 4, MAX_PLAYERS = 4, MAX_NAME = 16, PROTO_VERSION = 1;

  /* ---- room codes ---- */
  function makeCode(rand) {
    rand = rand || Math.random;
    let s = '';
    for (let i = 0; i < CODE_LEN; i++) s += ROOM_ALPHABET[Math.min(ROOM_ALPHABET.length - 1, Math.floor(rand() * ROOM_ALPHABET.length))];
    return s;
  }
  function normalizeCode(str) {
    if (typeof str !== 'string') return null;
    const s = str.replace(/[\s-]+/g, '').toUpperCase();
    if (s.length !== CODE_LEN) return null;
    for (let i = 0; i < s.length; i++) if (ROOM_ALPHABET.indexOf(s[i]) < 0) return null;
    return s;
  }
  const peerId = code => 'ddny-' + code;

  /* ---- seeded rng (mulberry32) ---- */
  function hashSeed(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return seed >>> 0;
    const s = String(seed); let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function seededRng(seed) {
    let a = hashSeed(seed);
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seed) {
    const a = Array.prototype.slice.call(arr), r = seededRng(seed);
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---- rate limiter: max `max` messages per `windowMs` per key (peer id) ---- */
  function makeRateLimiter(max, windowMs, now) {
    max = max || 40; windowMs = windowMs || 1000; now = now || Date.now;
    const hits = new Map();
    return {
      allow(key) {
        const t = now(); let q = hits.get(key);
        if (!q) { q = []; hits.set(key, q); }
        while (q.length && t - q[0] >= windowMs) q.shift();
        if (q.length >= max) return false;
        q.push(t); return true;
      },
      forget(key) { hits.delete(key); },
      reset() { hits.clear(); }
    };
  }

  /* ---- field helpers: each returns {v} or {err} ---- */
  const isObj = o => o !== null && typeof o === 'object' && !Array.isArray(o);
  const num = (v, lo, hi, name) => (typeof v === 'number' && isFinite(v) && v >= lo && v <= hi) ? { v } : { err: name + ' out of range' };
  const int = (v, lo, hi, name) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi) ? { v } : { err: name + ' not a valid integer' };
  const bool = (v, name) => typeof v === 'boolean' ? { v } : { err: name + ' not boolean' };
  const BAD_CHARS = new RegExp('[\\u0000-\\u001F\\u007F-\\u009F\\u2028\\u2029\\u200B-\\u200F\\u202A-\\u202E\\u2066-\\u2069\\uFEFF<>&]', 'g');
  function cleanText(s) { return s.replace(BAD_CHARS, '').replace(/\s+/g, ' ').trim(); }
  function name(v, label) {
    if (typeof v !== 'string' || v.length > 64) return { err: label + ' invalid' };
    const c = cleanText(v);
    if (!c) return { err: label + ' empty' };
    if (c.length > MAX_NAME) return { err: label + ' too long' };
    return { v: c };
  }
  const ID_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
  const id = (v, label) => (typeof v === 'string' && ID_RE.test(v)) ? { v } : { err: label + ' invalid id' };
  const TAG_RE = /^[A-Za-z0-9_-]{1,24}$/;
  const tag = (v, label) => (typeof v === 'string' && TAG_RE.test(v)) ? { v } : { err: label + ' invalid' };
  /* livery / track may be a short tag or a small index */
  function tagOrIndex(v, label) {
    if (typeof v === 'number') return int(v, 0, 999, label);
    return tag(v, label);
  }

  /* run field checks; collect into out; stop on first error */
  function build(msg, spec) {
    const out = { type: msg.type };
    for (const k in spec) {
      const r = spec[k](msg[k], k);
      if (r.err) return { ok: false, why: r.err };
      out[k] = r.v;
    }
    return { ok: true, msg: out };
  }

  const T0_MAX = 1e15;
  const SPECS = {
    hello: { name: (v, k) => name(v, k), livery: tagOrIndex, v: (v, k) => int(v, 0, 999, k) },
    ready: { on: bool },
    start: {
      seed: (v, k) => int(v, 0, 4294967295, k), t0: (v, k) => num(v, 0, T0_MAX, k),
      track: tagOrIndex, laps: (v, k) => int(v, 1, 20, k), qseed: (v, k) => int(v, 0, 4294967295, k)
    },
    state: {
      t: (v, k) => num(v, 0, 1e7, k), d: (v, k) => num(v, -10000, 10000, k),
      dist: (v, k) => num(v, -1000, 1e7, k), speed: (v, k) => num(v, -1000, 5000, k),
      drift: (v, k) => (typeof v === 'boolean') ? { v } : num(v, -10, 10, k),
      item: (v, k) => (v === null || v === undefined || v === 0 || v === '') ? { v: null } : tag(v, k)
    },
    item: { kind: tag, from: id, to: id, at: (v, k) => num(v, 0, 1e15, k) },
    answer: {
      qid: (v, k) => (typeof v === 'string' && v.length >= 1 && v.length <= 64 && /^[\x21-\x7E]+$/.test(v) && !/[<>&]/.test(v)) ? { v } : { err: k + ' invalid' },
      ok: bool, ms: (v, k) => num(v, 0, 3600000, k)
    },
    finish: { t: (v, k) => num(v, 0, 1e7, k), place: (v, k) => int(v, 1, MAX_PLAYERS, k), correct: (v, k) => int(v, 0, 10000, k) },
    bye: {}
  };

  function validateLobby(msg) {
    if (!Array.isArray(msg.players)) return { ok: false, why: 'players not an array' };
    if (msg.players.length < 1 || msg.players.length > MAX_PLAYERS) return { ok: false, why: 'players count out of range' };
    const players = [];
    for (const p of msg.players) {
      if (!isObj(p)) return { ok: false, why: 'player not an object' };
      const r = build(Object.assign({ type: 'p' }, p), { id: id, name: (v, k) => name(v, k), livery: tagOrIndex, ready: bool });
      if (!r.ok) return r;
      delete r.msg.type; players.push(r.msg);
    }
    if (!Array.isArray(msg.subjects) || msg.subjects.length > 16) return { ok: false, why: 'subjects invalid' };
    const subjects = [];
    for (const s of msg.subjects) { const r = tag(s, 'subject'); if (r.err) return { ok: false, why: r.err }; subjects.push(r.v); }
    const laps = int(msg.laps, 1, 20, 'laps'); if (laps.err) return { ok: false, why: laps.err };
    const track = tagOrIndex(msg.track, 'track'); if (track.err) return { ok: false, why: track.err };
    return { ok: true, msg: { type: 'lobby', players, subjects, laps: laps.v, track: track.v } };
  }

  function validate(msg) {
    if (!isObj(msg)) return { ok: false, why: 'not an object' };
    const type = msg.type;
    if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(SPECS, type) && type !== 'lobby') return { ok: false, why: 'unknown type' };
    if (type === 'lobby') return validateLobby(msg);
    return build(msg, SPECS[type]);
  }

  const api = { ROOM_ALPHABET, CODE_LEN, MAX_PLAYERS, MAX_NAME, PROTO_VERSION, TYPES: Object.keys(SPECS).concat('lobby'),
    makeCode, normalizeCode, peerId, validate, cleanText, makeRateLimiter, seededRng, seededShuffle };
  root.DDNet = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

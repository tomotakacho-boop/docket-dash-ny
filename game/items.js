/* Docket Dash items (owner: Claude). Data-driven item definitions and rules.
   The engine (game.js, owner: Grok) calls window.DDItems; it supplies a `ctx` object for effects.
   Contract is documented in docs/6-vision-and-specs.md. Item ids are the display names, so the
   existing engine strings 'Nitro' and 'Objection' keep working unchanged. */
(() => {
'use strict';
const ICONS = {
  Nitro: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M26 4c2 8-6 11-6 19 0 2 1 4 2 5-5-1-8-6-7-11C9 21 7 27 7 31c0 8 7 14 17 14s17-6 17-14c0-11-9-14-15-27z" fill="#ff7a1a"/><path d="M24 24c1 5-4 6-4 11 0 3 2 6 5 6s6-3 6-7c0-5-5-6-7-10z" fill="#ffd166"/></svg>',
  Objection: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l5 8 9-4-1 10 10 2-7 7 7 7-10 2 1 10-9-4-5 8-5-8-9 4 1-10-10-2 7-7-7-7 10-2-1-10 9 4z" fill="#e2323d"/><rect x="21" y="12" width="6" height="15" rx="3" fill="#fff"/><circle cx="24" cy="33" r="3.4" fill="#fff"/></svg>',
  Injunction: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="30" rx="19" ry="11" fill="#14161c" stroke="#f6c433" stroke-width="2.5"/><ellipse cx="18" cy="27" rx="6" ry="2.5" fill="#3a3e48"/><path d="M12 22l24 16" stroke="#e2532d" stroke-width="4" stroke-linecap="round"/></svg>',
  Gavel: '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-35 24 24)"><rect x="8" y="8" width="26" height="12" rx="2" fill="#d9a441"/><rect x="21" y="20" width="5" height="22" rx="2" fill="#8a5a2b"/></g><rect x="6" y="40" width="30" height="4" rx="2" fill="#f3efe2"/></svg>',
  Stay: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l17 6v13c0 11-7 19-17 23C14 41 7 33 7 22V9z" fill="#19b3a6"/><path d="M24 9l11 4v9c0 8-4 14-11 18-7-4-11-10-11-18v-9z" fill="#0d6f68"/><path d="M17 24l5 5 9-10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
/* weights [front of the field, middle, back]: trailing cars get stronger items, leaders get defence */
const DEFS = [
  {id: 'Nitro',      article: 'a',  icon: ICONS.Nitro,      w: [3, 3, 4], blurb: 'A big burst of speed.'},
  {id: 'Objection',  article: 'an', icon: ICONS.Objection,  w: [2, 4, 2], blurb: 'Spins out the car ahead. Held, it blocks an objection against you.'},
  {id: 'Injunction', article: 'an', icon: ICONS.Injunction, w: [2, 3, 3], blurb: 'Drops an oil slick behind you.'},
  {id: 'Gavel',      article: 'a',  icon: ICONS.Gavel,      w: [0, 2, 4], blurb: 'Homing hit on the car ahead.'},
  {id: 'Stay',       article: 'a',  icon: ICONS.Stay,       w: [3, 2, 1], blurb: 'A short shield against hits.'}
];
const BY = {}; DEFS.forEach(d => { BY[d.id] = d; });
const MAX_HELD = 3;
const lerp = (a, b, p) => a + (b - a) * p;
const weight = (d, t) => t < .5 ? lerp(d.w[0], d.w[1], t * 2) : lerp(d.w[1], d.w[2], (t - .5) * 2);

/* Which item a right answer gives. position is 1-based, fieldSize counts every car including the player. */
/* gapSec (optional) = seconds behind the leader. Being far behind counts as being at the back even if the position number is mid-pack. */
function roll(position, fieldSize, rand, gapSec) {
  rand = rand || Math.random;
  const n = Math.max(1, fieldSize | 0), p = Math.min(Math.max(1, position | 0), n);
  let t = n > 1 ? (p - 1) / (n - 1) : 0;
  if (gapSec > 0 && p > 1) t = Math.max(t, Math.min(1, gapSec / 12));
  const ws = DEFS.map(d => weight(d, t)), total = ws.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < DEFS.length; i++) { r -= ws[i]; if (r < 0) return DEFS[i].id; }
  return DEFS[0].id;
}

/* Catch-up scale for the boost a right answer gives: 1.0 when leading or level, up to 1.6 when 20+ seconds behind. Recovery (rematch of a missed rule) adds 0.25. */
function catchUp(gapSec, recovery) {
  const g = Math.max(0, +gapSec || 0);
  return 1 + Math.min(.6, g / 20 * .6) + (recovery ? .25 : 0);
}

/* Apply an item. ctx is supplied by the engine:
   boost(seconds), shield(seconds), spinAhead(seconds) -> name of the car hit or null,
   homingHit(seconds) -> name of the car hit or null, dropHazard(kind). Returns the toast to show. */
function use(id, ctx) {
  switch (id) {
    case 'Nitro': ctx.boost(3); return {head: 'Nitro', body: ''};
    case 'Objection': { const n = ctx.spinAhead(2.6); if (n) return {head: 'Objection', body: n + ' spins out'}; ctx.boost(1.6); return {head: 'Objection', body: 'Clear road: boost'}; }
    case 'Injunction': ctx.dropHazard('injunction'); return {head: 'Injunction', body: 'Oil slick dropped behind you'};
    case 'Gavel': { const n = ctx.homingHit(2.2); if (n) return {head: 'Gavel', body: 'Direct hit on ' + n}; ctx.boost(1.2); return {head: 'Gavel', body: 'No target: boost'}; }
    case 'Stay': ctx.shield(6); return {head: 'Stay', body: 'Shield up'};
    default: return {head: String(id), body: ''};
  }
}

/* Index in the held list of an item that stops an incoming attack of this kind, or -1. */
function blocks(held, kind) {
  if (kind === 'objection') return held.indexOf('Objection');
  return -1;
}

const has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(BY, id);
window.DDItems = {
  MAX_HELD, defs: DEFS, roll, catchUp, use, blocks,
  icon: id => (has(id) ? BY[id].icon : ''),
  label: id => has(id) ? BY[id].article + ' ' + id : String(id),
  blurb: id => (has(id) ? BY[id].blurb : '')
};
})();

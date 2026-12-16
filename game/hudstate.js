/* Docket Dash HUD state (owner: Grok). window.DD.hudState(race) returns a plain object
   the engine can copy onto #hud. This file does not touch the DOM.
   Claude's HUD reads these attributes (ui/hud-drift.js, ui/hud-speedo.js, ui/hud-pos.js):
     data-drift  0..3 while sliding. Tiers match game.js mini-turbo times: >0.58, >1.25, >2.05.
     data-boost  '1' or ''. '1' when boostT > 0. A slide that has passed 0.58s also sets '1'
                 on the release sample and for the next 400ms, which is the window
                 hud-drift.js uses (now - releaseAt < 400) to flash the meter.
     data-speed  mph integer: round(speed / maxS * cc mph), same CC table as game.js.
     data-pos    finalPlace, or 1 + rivals with z > dist.
     data-lap    current lap. data-laps is the total (default 3).
   Pass a race snapshot. With no argument, the same fields are read from window.DD.
   race.now is an optional monotonic millisecond clock for the 400ms release window. */
(() => {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis;
const DD = root.DD = root.DD || {};

const CC = {50: {v: 58, mph: 60}, 100: {v: 76, mph: 80}, 150: {v: 94, mph: 100}};
const T1 = 0.58, T2 = 1.25, T3 = 2.05;
const BOOST_MS = 400;

let lastHad = false, lastSliding = false, lastDriftT = 0, releasedAt = -1e15;

function finite(v, d) {
  const n = +v;
  return Number.isFinite(n) ? n : d;
}
function hasDrift(s) {
  return !!s && (Object.prototype.hasOwnProperty.call(s, 'driftT') || Object.prototype.hasOwnProperty.call(s, 'driftDir') || Object.prototype.hasOwnProperty.call(s, 'sliding'));
}
function slidingOf(s) {
  if (s.driftDir != null) return s.driftDir !== 0 && s.driftDir !== false;
  if (s.sliding != null) return !!s.sliding;
  return finite(s.driftT, 0) > 0;
}
function tierOf(driftT, sliding) {
  if (!sliding) return 0;
  const t = finite(driftT, 0);
  if (t > T3) return 3;
  if (t > T2) return 2;
  if (t > T1) return 1;
  return 0;
}
function mphOf(s) {
  const row = CC[s.cc != null ? s.cc : s.ccNow] || null;
  const maxS = finite(s.maxS != null ? s.maxS : s.MAXS, row ? row.v : NaN);
  const scale = finite(s.ccMph != null ? s.ccMph : (s.mphScale != null ? s.mphScale : s.classMph), row ? row.mph : NaN);
  const speed = finite(s.speed, 0);
  if (!(maxS > 0) || !(scale > 0) || !(speed > 0)) return 0;
  const mph = Math.round(speed / maxS * scale);
  return Number.isFinite(mph) && mph > 0 ? mph : 0;
}
function posOf(s) {
  const fp = finite(s.finalPlace, 0);
  if (fp > 0) return Math.round(fp);
  const dist = finite(s.dist, 0);
  let ahead = 0;
  const rivals = s.rivals;
  if (rivals && typeof rivals.length === 'number') {
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const z = typeof r === 'number' ? r : r && r.z;
      if (finite(z, -Infinity) > dist) ahead++;
    }
  }
  return 1 + ahead;
}
function lapsOf(s) {
  const n = Math.round(finite(s.LAPS != null ? s.LAPS : s.laps, 3));
  return n > 0 ? n : 3;
}
function lapOf(s, total) {
  const len = finite(s.trackLen != null ? s.trackLen : (s.len != null ? s.len : (s.S && s.S.len)), 0);
  let lap = 1;
  if (len > 0) lap = Math.floor(Math.max(0, finite(s.dist, 0)) / len) + 1;
  else if (finite(s.lap, 0) > 0) lap = Math.round(finite(s.lap, 1));
  if (lap < 1) lap = 1;
  if (lap > total) lap = total;
  return lap;
}
function clockOf(s) {
  const t = s.now != null ? s.now : s.time;
  return t != null && Number.isFinite(+t) ? +t : Date.now();
}

DD.hudState = function (race) {
  const s = race == null ? DD : race;
  const now = clockOf(s);
  const sample = hasDrift(s);
  const sliding = sample && slidingOf(s);
  const driftT = finite(s.driftT, 0);
  if (sample) {
    if (lastHad && lastSliding && !sliding && Math.max(lastDriftT, driftT) > T1) releasedAt = now;
    lastHad = true;
    lastSliding = sliding;
    if (sliding) lastDriftT = driftT;
  }
  const laps = lapsOf(s);
  const boostOn = finite(s.boostT, 0) > 0 || (now - releasedAt >= 0 && now - releasedAt < BOOST_MS);
  return {
    'data-drift': tierOf(driftT, sliding),
    'data-boost': boostOn ? '1' : '',
    'data-speed': mphOf(s),
    'data-pos': posOf(s),
    'data-lap': lapOf(s, laps),
    'data-laps': laps
  };
};
})();

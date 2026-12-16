/* game/raceline.js — rival target line.
   window.DD.raceline. Pure: no scene, no THREE, no game.js.
   The engine calls sample() once per rival per frame and keeps the result.

   Curvature matches the track frame: positive k bends right. off is the same
   unit as rival.off (fraction of the road half-width, positive to the right).
   The inside of a right-hand bend is positive off.

   The line sets up on the outside, apexes late, then runs wider on the way
   out than it was on the way in. That wider exit is the drift. drift is the
   steer-into-the-corner sign (+1 right, -1 left) while the car should be
   slid, and 0 on a straight or still on the way in.

   Rubber band is by race position. Position 1 is the leader. Leaders take a
   later, narrower line and drift only long corners. The back of the field
   turns in sooner, cuts deeper, drifts milder corners, and gets a higher
   speed multiplier. Gap uses the design-doc band 0.94 to 1.06 (positive gap
   means this car is ahead of the player). Class factors are the 50/100/150 cc
   values 1.06 / 1.09 / 1.11.

   sample({
     s, len, kAt(s),            // preferred: closed-loop curvature
     k, kAhead, kBehind,        // or three samples, LOOK ahead and behind
     position, field,           // 1-based place in the whole field (player included)
     gap, cc,                   // (rivalS - playerS) / len, engine class
     slot, lane,                // 0..4 style, lane in off-units (held at 55%)
     off                        // current lateral offset, fills steer
   }) -> { off, drift, phase, rubber, pace, aggression, steer, side }

   Speed target stays the engine's job:
     MAXS * skill * line.rubber * line.pace * item * (done ? 0.6 : 1)
   Then r.off = seek(r.off, line.off, dt).
*/
(function (root) {
  'use strict';

  var RB = { 50: 1.06, 100: 1.09, 150: 1.11 };
  var GAP_MIN = 0.94, GAP_MAX = 1.06;
  var LIMIT = 0.74;
  /* Far enough to set up before a bend and to remember it while the car slides out. */
  var LOOK_AHEAD = 56, LOOK_BEHIND = 72;
  var AMP = 0.64;
  var LANE_HOLD = 0.55;
  /* slot 0 cuts, slot 2 is shy, slot 3 gives away the corner, slot 4 is loose */
  var SLOT_AGG = { 0: 1.12, 1: 1, 2: 0.78, 3: 0.88, 4: 1.06 };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function sign(v) { return v < 0 ? -1 : v > 0 ? 1 : 0; }
  function smooth(u) { return u * u * (3 - 2 * u); }
  function ramp(a, b, x) { return smooth(clamp((x - a) / (b - a), 0, 1)); }
  function wrap(s, len) { return ((s % len) + len) % len; }

  function pickSide(k, ahead, behind) {
    var ak = Math.abs(k), aa = Math.abs(ahead), ab = Math.abs(behind);
    if (ak > 1e-8 && ak >= aa * 0.55 && ak >= ab * 0.45) return sign(k);
    if (aa >= ab && aa > 1e-8) return sign(ahead);
    if (ab > 1e-8) return sign(behind);
    return 0;
  }

  /* Curvature that belongs to this corner. The other sign is the next bend. */
  function along(v, side) {
    var s = v * side;
    return s > 0 ? s : 0;
  }

  /* -0.70 outside on entry, +1 at a late apex, then a wider exit.
     Both halves are smoothsteps so the line doesn't kink at the apex. */
  function shapeAt(t, apexT, exitMag) {
    if (!(apexT > 0.05)) apexT = 0.05;
    if (t < apexT) return lerp(-0.70, 1, smooth(t / apexT));
    var span = 1 - apexT;
    if (!(span > 1e-4)) return -exitMag;
    return lerp(1, -exitMag, smooth((t - apexT) / span));
  }

  function placeOf(q) {
    var field = q.field | 0;
    if (!(field >= 1)) field = 6;
    var pos = q.position != null ? q.position : q.place;
    pos = pos | 0;
    if (pos < 1) pos = field > 1 ? Math.ceil(field / 2) : 1;
    if (pos > field) pos = field;
    return { field: field, pos: pos, t: field > 1 ? (pos - 1) / (field - 1) : 0 };
  }

  function band(q) {
    var place = placeOf(q);
    var gap = +q.gap;
    if (!isFinite(gap)) gap = 0;
    var ccKey = +q.cc;
    var cc = RB[ccKey] ? ccKey : 100;
    var gapRubber = clamp(1 - gap * 0.8, GAP_MIN, GAP_MAX);
    var posRubber = lerp(0.985, 1.025, place.t);
    var slotAgg = q.slot == null ? 1 : (SLOT_AGG[q.slot | 0] || 1);
    var placeAgg = lerp(0.88, 1.12, place.t);
    var gapAgg = clamp(1 - gap * 1.6, 0.86, 1.14);
    return {
      field: place.field,
      pos: place.pos,
      placeT: place.t,
      cc: cc,
      rubber: RB[cc] * gapRubber * posRubber,
      aggression: placeAgg * gapAgg * slotAgg,
      apexT: lerp(0.64, 0.50, place.t),
      exitMag: lerp(1.08, 1.42, place.t),
      driftNeed: lerp(0.62, 0.34, place.t),
      turnIn: lerp(0.40, 0.26, place.t)
    };
  }

  function readCurvature(q) {
    var len = +q.len || 0;
    var s = +q.s || 0;
    if (typeof q.kAt === 'function') {
      var at = function (u) {
        var x = len > 0 ? wrap(u, len) : u;
        var k = +q.kAt(x);
        return isFinite(k) ? k : 0;
      };
      var aheadD = q.lookAhead != null ? +q.lookAhead : LOOK_AHEAD;
      var behindD = q.lookBehind != null ? +q.lookBehind : LOOK_BEHIND;
      return { k: at(s), ahead: at(s + aheadD), behind: at(s - behindD) };
    }
    function num(v, fallback) {
      if (v == null) return fallback;
      var n = +v;
      return isFinite(n) ? n : fallback;
    }
    var k = num(q.k, 0);
    return { k: k, ahead: num(q.kAhead, k), behind: num(q.kBehind, k) };
  }

  function sample(q) {
    q = q || {};
    var c = readCurvature(q);
    var b = band(q);
    var side = pickSide(c.k, c.ahead, c.behind);
    var early = side ? along(c.ahead, side) : 0;
    var mid = side ? along(c.k, side) : 0;
    var late = side ? along(c.behind, side) : 0;
    var sum = early + mid + late;
    var t = sum > 1e-8 ? (mid * 0.5 + late) / sum : 0;
    var mag = Math.max(Math.abs(c.k), Math.abs(c.ahead), Math.abs(c.behind));
    var cornerW = ramp(0.0022, 0.0085, mag);

    var lane = q.lane != null && isFinite(+q.lane) ? +q.lane : 0;
    var off = lane * LANE_HOLD * (1 - cornerW * 0.65);
    if (side) off += side * shapeAt(t, b.apexT, b.exitMag) * AMP * cornerW * b.aggression;
    off = clamp(off, -LIMIT, LIMIT);

    var phase = 'straight';
    if (cornerW >= 0.18) {
      if (t < 0.36) phase = 'entry';
      else if (t < 0.72) phase = 'apex';
      else phase = 'exit';
    }

    var drift = 0;
    if (side && phase !== 'straight' && t >= b.turnIn && cornerW >= b.driftNeed) drift = side;

    var paceK = Math.max(Math.abs(c.k), Math.abs(c.ahead) * 0.65);
    var pace = 1;
    if (q.slot != null && (q.slot | 0) === 3) pace = paceK < 0.003 ? 1.02 : 0.985;

    var steer = 0;
    if (q.off != null && isFinite(+q.off)) steer = clamp((off - +q.off) * 6, -1, 1);

    return {
      off: off,
      drift: drift,
      phase: phase,
      rubber: b.rubber,
      pace: pace,
      aggression: b.aggression,
      steer: steer,
      side: side
    };
  }

  function rubber(q) {
    var b = band(q || {});
    return b.rubber;
  }

  /* Move current toward target at the same rate the old rival steer used. */
  function seek(current, target, dt, rate) {
    var delta = target - current;
    var step = (rate == null ? 0.55 : rate) * dt;
    if (!(step > 0)) return current;
    if (Math.abs(delta) <= step) return target;
    return current + (delta < 0 ? -step : step);
  }

  /* Closed polyline. ks[i] is curvature at i/n of len. One position for the whole line. */
  function build(ks, opts) {
    opts = opts || {};
    var n = ks && ks.length ? ks.length | 0 : 0;
    if (!n) {
      var empty = band(opts);
      return { off: [], drift: [], phase: [], rubber: empty.rubber, aggression: empty.aggression, pace: 1 };
    }
    var len = opts.len > 0 ? +opts.len : n;
    var ds = len / n;
    function kAt(s) {
      var f = wrap(s, len) / ds;
      var i = Math.floor(f) % n;
      var j = (i + 1) % n;
      var u = f - Math.floor(f);
      return (+ks[i] || 0) * (1 - u) + (+ks[j] || 0) * u;
    }
    var off = new Array(n), drift = new Array(n), phase = new Array(n);
    var last = null;
    for (var i = 0; i < n; i++) {
      var q = {
        s: i * ds,
        len: len,
        kAt: kAt,
        position: opts.position,
        place: opts.place,
        field: opts.field,
        gap: opts.gap,
        cc: opts.cc,
        slot: opts.slot,
        lane: opts.lane,
        lookAhead: opts.lookAhead,
        lookBehind: opts.lookBehind
      };
      last = sample(q);
      off[i] = last.off;
      drift[i] = last.drift;
      phase[i] = last.phase;
    }
    return {
      off: off,
      drift: drift,
      phase: phase,
      rubber: last.rubber,
      aggression: last.aggression,
      pace: last.pace
    };
  }

  root.DD = root.DD || {};
  root.DD.raceline = {
    RB: { 50: RB[50], 100: RB[100], 150: RB[150] },
    LIMIT: LIMIT,
    LOOK_AHEAD: LOOK_AHEAD,
    LOOK_BEHIND: LOOK_BEHIND,
    sample: sample,
    rubber: rubber,
    seek: seek,
    build: build
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

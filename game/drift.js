/* Docket Dash hop-in drift charge (owner: Grok). This file only.
   Hop in above 38% speed with the drift button (Shift/Z), or trail-brake
   (brake + steer) above 50% speed. Hold the slide to climb the mini-turbo
   ladder; release snaps the tail and pays the tier. No DOM writes.

   window.DD.drift.tier(seconds?) -> 0|1|2|3
     0 none (not sliding, or charge has not cleared 0.58s)
     1 mini-turbo      past 0.58s   +0.48s boost   cyan
     2 mini-turbo      past 1.25s   +1.05s boost   orange
     3 super mini-turbo past 2.05s  +1.45s boost   purple
   No argument returns the live tier. A number maps that charge time, so the
   integrator can light the meter without adopting step() yet:
     document.getElementById('hud').dataset.drift = window.DD.drift.tier(driftT);
   Thresholds are exclusive (charge must pass the time), matching the race.

   step(input) is one frame. input: { dt, racing, airborne, speedFrac, steer,
   drift, brake, sliding }. steer is -1 | 0 | 1. sliding is true when the car
   is on the road and the slide should keep charging. Returns { dir, hop, tier,
   charge, hopped, slipKick, released, crossed, spark }. released is set when
   the slide ends: { tier, boost, name, spark, charge, slipKick }. Apply boost
   only when released.boost > 0. crossed is the tier just entered, else 0.
   release() pays the current slide early. reset() clears a race or a quiz. */
(() => {
  'use strict';

  const MIN_SPEED = 0.38;
  const TRAIL_SPEED = 0.5;
  const HOP_TIME = 0.16;
  const HOP_SLIP = 0.22;
  const SNAP_SLIP = 0.35;
  const DECAY = 0.35;
  const SPARK_NONE = '#f3efe2';

  const LADDER = [
    { tier: 1, at: 0.58, boost: 0.48, spark: '#39e5ff', name: 'Mini-turbo' },
    { tier: 2, at: 1.25, boost: 1.05, spark: '#ff8a3d', name: 'Mini-turbo' },
    { tier: 3, at: 2.05, boost: 1.45, spark: '#c77dff', name: 'Super mini-turbo' }
  ];

  const TIERS = Object.freeze([
    Object.freeze({ tier: 0, at: 0, boost: 0, spark: SPARK_NONE, name: 'none' }),
    Object.freeze(Object.assign({}, LADDER[0])),
    Object.freeze(Object.assign({}, LADDER[1])),
    Object.freeze(Object.assign({}, LADDER[2]))
  ]);

  let dir = 0;
  let chargeT = 0;
  let hopT = 0;
  let level = 0;

  function finite(v) {
    v = +v;
    return Number.isFinite(v) ? v : 0;
  }

  function tierOf(seconds) {
    const t = finite(seconds);
    if (!(t > 0)) return 0;
    let n = 0;
    for (let i = 0; i < LADDER.length; i++) if (t > LADDER[i].at) n = LADDER[i].tier;
    return n;
  }

  function tier(seconds) {
    if (arguments.length === 0) return level;
    return tierOf(seconds);
  }

  function spec(n) {
    n = n | 0;
    return (n < 1 || n > 3) ? TIERS[0] : TIERS[n];
  }

  function sparkOf(n) {
    return spec(n).spark;
  }

  function signSteer(v) {
    v = finite(v);
    return v > 0 ? 1 : v < 0 ? -1 : 0;
  }

  function wants(inp) {
    if (!inp.racing || inp.airborne) return false;
    const sp = finite(inp.speedFrac);
    if (!(sp > MIN_SPEED)) return false;
    if (inp.drift) return true;
    return !!(inp.brake && signSteer(inp.steer) && sp > TRAIL_SPEED);
  }

  function payout(n, seconds, kick) {
    const row = spec(n);
    return {
      tier: row.tier,
      boost: row.boost,
      name: row.name,
      spark: row.spark,
      charge: seconds,
      slipKick: kick
    };
  }

  function clearSlide() {
    dir = 0;
    chargeT = 0;
    level = 0;
  }

  function release() {
    if (!dir) return null;
    const out = payout(level, chargeT, -dir * SNAP_SLIP);
    clearSlide();
    return out;
  }

  function step(inp) {
    inp = inp || {};
    const dt = Math.max(0, finite(inp.dt));
    const steer = signSteer(inp.steer);
    const before = level;
    let slipKick = 0;
    let hopped = false;
    let released = null;

    if (wants(inp)) {
      if (!dir && steer) {
        dir = steer;
        chargeT = 0;
        hopT = HOP_TIME;
        level = 0;
        slipKick = steer * HOP_SLIP;
        hopped = true;
      }
    } else if (dir) {
      released = release();
      slipKick = released.slipKick;
    }

    let crossed = 0;
    if (dir) {
      if (inp.sliding) chargeT += dt;
      else chargeT = Math.max(0, chargeT - dt * DECAY);
      level = tierOf(chargeT);
      if (level > before) crossed = level;
    }

    if (hopT > 0) hopT = Math.max(0, hopT - dt);

    return {
      dir: dir,
      hop: hopT,
      tier: level,
      charge: chargeT,
      hopped: hopped,
      slipKick: slipKick,
      released: released,
      crossed: crossed,
      spark: dir ? sparkOf(level) : null
    };
  }

  function reset() {
    clearSlide();
    hopT = 0;
  }

  function spark(seconds) {
    if (arguments.length === 0) return dir ? sparkOf(level) : null;
    return sparkOf(tierOf(seconds));
  }

  const DD = window.DD = window.DD || {};
  DD.drift = {
    tier: tier,
    step: step,
    release: release,
    reset: reset,
    dir: function () { return dir; },
    charge: function () { return chargeT; },
    hop: function () { return hopT; },
    spark: spark,
    boostFor: function (n) { return spec(n).boost; },
    TIERS: TIERS,
    HOP: HOP_TIME,
    MIN_SPEED: MIN_SPEED
  };
})();

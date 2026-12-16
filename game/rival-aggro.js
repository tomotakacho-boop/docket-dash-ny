/* Docket Dash rival personality: aggro.
   Defends the inside line, then dives to the apex late.
   Contract: window.DD.rivalAggro = { id, params, offset }.
   offset(sample) is pure: it reads the sample, returns a number, and
   changes nothing. game.js is not modified here. Load this script and
   pass curvature in; the returned offset is the same unit as rival.off.

   Curvature is frame().k: positive bends right. Offset is a fraction of
   road half-width, positive to the right, so the inside of a right-hand
   bend is positive. Sample fields:
     k       curvature under the car
     kAhead  curvature at params.lookAhead (the upcoming bend)
     lane    offset to hold on a straight, same units as the return
   A missing or non-finite field counts as 0. */
(function () {
  'use strict';

  var params = Object.freeze({
    /* Distance ahead, in track units, at which the engine should sample kAhead.
       Matches the rival look-ahead already used in game.js. */
    lookAhead: 28,
    /* Hard clamp. The current rival target in game.js stops at ±0.72. */
    limit: 0.72,
    /* |k| at or below this is a straight. Same threshold game.js uses for a corner. */
    straightK: 0.0035,
    /* |k| where the late dive starts. Below this the car only covers the inside. */
    diveK: 0.009,
    /* |k| where the dive is finished and the car is on the inside line. */
    apexK: 0.016,
    /* Inside-half hold (fraction of half-width) before the dive. Not the apex yet. */
    defend: 0.40,
    /* Inside line the dive lands on. Deep enough to own the apex, inside `limit`. */
    inside: 0.68,
    /* Share of the defend hold taken while the bend is only ahead of the car. 0..1. */
    cover: 0.85
  });

  function num(v) {
    return typeof v === 'number' && isFinite(v) ? v : 0;
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  /* 0 at the start of the band, 1 at the end, flat slope at both ends
     so the cut arrives late instead of creeping in from the first sample. */
  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function offset(sample) {
    var k = num(sample && sample.k);
    var ka = num(sample && sample.kAhead);
    var lane = clamp(num(sample && sample.lane), -params.limit, params.limit);
    var ak = k < 0 ? -k : k;
    var aka = ka < 0 ? -ka : ka;
    var inCorner = ak > params.straightK;
    var cornerAhead = aka > params.straightK;
    var dir, rise, span, seen, shallow, dive, hold, covered, cut;

    if (!inCorner && !cornerAhead) return lane;

    /* The bend under the car wins. A stronger bend ahead does not pull
       the car off the inside line it is already defending. */
    dir = inCorner ? (k < 0 ? -1 : 1) : (ka < 0 ? -1 : 1);
    rise = params.diveK - params.straightK;
    span = params.apexK - params.diveK;
    if (rise < 1e-6) rise = 1e-6;
    if (span < 1e-6) span = 1e-6;

    seen = clamp((aka - params.straightK) / rise, 0, 1);
    shallow = clamp((ak - params.straightK) / rise, 0, 1);
    dive = clamp((ak - params.diveK) / span, 0, 1);
    /* In the corner, own curvature takes the defend line, then the dive.
       Still on the straight, an upcoming bend only covers part of that line. */
    hold = inCorner ? shallow : seen * params.cover;
    covered = lane + (dir * params.defend - lane) * hold;
    cut = smooth(dive);
    return clamp(covered + (dir * params.inside - covered) * cut, -params.limit, params.limit);
  }

  var DD = window.DD || (window.DD = {});
  DD.rivalAggro = Object.freeze({
    id: 'aggro',
    params: params,
    offset: offset
  });
})();

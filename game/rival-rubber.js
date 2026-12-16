/* Docket Dash rival rubber-band (vehicle squad).
   Contract: window.DD.rivalRubber(gap) -> speed scale in [0.94, 1.06].
   gap is (rivalAlong - referenceAlong) / lapLength. Positive means this rival
   is ahead of the reference car (usually the player); negative means behind.
   Same term game.js already multiplies into target speed:
   clamp(1 - gap * 0.8, 0.94, 1.06). Full cap is 7.5% of a lap away.
   ±6% is a few units per second at race speed, so the pack closes without a
   position write. This function never moves a kart. Pure: no race state, no
   randomness. A non-finite gap returns 1. */
(function () {
  'use strict';
  var LO = 0.94, HI = 1.06, SLOPE = 0.8;
  function rivalRubber(gap) {
    var g = typeof gap === 'number' && Number.isFinite(gap) ? gap : 0;
    var scale = 1 - g * SLOPE;
    if (scale < LO) return LO;
    if (scale > HI) return HI;
    return scale;
  }
  var DD = window.DD = window.DD || {};
  DD.rivalRubber = rivalRubber;
})();

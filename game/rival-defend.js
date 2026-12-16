/* Defend rival. Holds a wide line and blocks the racing line.
   Lateral offset is a fraction of the road half-width, positive to the right
   (game.js HALF is 13; live rival targets stay inside ±0.72).
   Curvature k is positive when the road bends right. The racing line is inside
   the bend; the wide line is outside. On a straight both are the center.
   offset({k, threat}) reads that input and the fields below. It returns the wide
   line. When threat (the other car's lateral offset) is on the racing-line side
   of that hold, it returns the racing line so this rival is the car occupying it.
   A number is accepted as k alone. The same inputs and fields always return the
   same number. offset only reads its input and these fields. */
(function () {
  'use strict';
  var DD = (window.DD = window.DD || {});

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  var defend = {
    id: 'defend',
    wide: 0.62,
    race: 0.5,
    kGain: 48,
    cover: 1,
    limit: 0.72,
    straight: 0.003
  };

  /* Pick the lateral offset for this rival. */
  function offset(state) {
    var k = state, threat = null;
    if (state && typeof state === 'object') {
      k = state.k;
      threat = state.threat;
    }
    var kk = Number(k);
    if (!Number.isFinite(kk)) kk = 0;
    if (Math.abs(kk) <= defend.straight) return clamp(0, -defend.limit, defend.limit);

    var scaled = kk * defend.kGain;
    var apex = clamp(scaled, -defend.race, defend.race);
    var wideLine = -clamp(scaled, -defend.wide, defend.wide);
    var hold = wideLine;
    var t = Number(threat);
    if (threat != null && Number.isFinite(t)) {
      var door = apex - wideLine;
      var attack = t - wideLine;
      if (door !== 0 && attack * door > 0) {
        var take = clamp(defend.cover, 0, 1);
        hold = take >= 1 ? apex : wideLine + door * take;
      }
    }
    return clamp(hold, -defend.limit, defend.limit);
  }

  defend.offset = offset;
  DD.rivalDefend = defend;
})();

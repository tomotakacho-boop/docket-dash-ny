/* Docket Dash New York — numbered grip presets. Plain data only.
   Contract: window.DD.tuneGrip[1|2|3] = {n, id, peak, floor, falloff, drift, yaw, driftYaw, lift}.
   On throttle, lateral grip is max(floor, peak - falloff * speed^2) with speed in 0..1 of the class top.
   drift replaces that figure while the tail is out. yaw and driftYaw scale steering. lift is tail rotation on a closed throttle, 0..1. */
(function () {
  'use strict';
  var DD = window.DD = window.DD || {};
  DD.tuneGrip = {
    /* The rear breaks early, so you turn with the slide and catch it on throttle. */
    1: { n: 1, id: 'loose',   peak: .78, floor: .22, falloff: .62, drift: .38, yaw: .86, driftYaw: 1.24, lift: .42 },
    /* The car stays hooked and pushes wide; the tail rotates only when you force it. */
    2: { n: 2, id: 'planted', peak: .98, floor: .62, falloff: .22, drift: .72, yaw: .56, driftYaw: .82, lift: .06 },
    /* Speed washes the front, a small lift rotates the tail, and a held slide stays fast. */
    3: { n: 3, id: 'race',    peak: .90, floor: .36, falloff: .48, drift: .50, yaw: .68, driftYaw: 1.06, lift: .14 }
  };
})();

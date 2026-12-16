/* Docket Dash New York — boost tune data.
   Contract: window.DD.tuneBoost is plain data. No functions.
   strength.speed is the top-speed multiplier while that boost is active.
   strength.accel is the acceleration multiplier over the same window.
   duration is seconds added to the boost timer.
   Mini-turbo is the release ladder: the highest tier whose minCharge the slide beat.
   Numbers match the live race model (nitro addBoost(3); mini-turbo 0.48 / 1.05 / 1.45;
   boost cap 1.26× speed and 1.85× accel). The engine does not read this file yet. */
(function () {
  'use strict';
  var DD = window.DD || (window.DD = {});
  DD.tuneBoost = {
    nitro: {
      strength: { speed: 1.26, accel: 1.85 },
      duration: 3
    },
    miniTurbo: [
      { level: 1, minCharge: 0.58, strength: { speed: 1.26, accel: 1.85 }, duration: 0.48 },
      { level: 2, minCharge: 1.25, strength: { speed: 1.26, accel: 1.85 }, duration: 1.05 },
      { level: 3, minCharge: 2.05, strength: { speed: 1.26, accel: 1.85 }, duration: 1.45 }
    ]
  };
})();

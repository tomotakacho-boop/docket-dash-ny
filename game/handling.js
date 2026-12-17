/* Docket Dash New York - baseline car handling (data only).
   Contract: window.DD.handling is the one adult-arcade preset.
   The engine reads these numbers; this file does not simulate. */
(function () {
  'use strict';
  window.DD = window.DD || {};
  /* Light coupe: planted in a corner, still willing to slide on purpose. */
  window.DD.handling = {
    mass: 1280,       // kg; a light coupe, not a kart
    grip: 1.38,       // peak lateral mu; holds a line, then washes wide
    steerDelay: 0.09, // seconds for the front tires to match the wheel
    slip: 10,         // degrees of slip angle at peak grip
    topSpeed: 150     // mph on a straight, no boost
  };
})();

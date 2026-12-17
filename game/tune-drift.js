/* Docket Dash New York — mini-turbo timing presets (vehicle).
   Contract: window.DD.tuneDrift = { short, mid, long }.
   Each preset is plain data for tiers 1–3, lowest charge first.
   charge: seconds of slide the hold must pass (same test as driftT > charge).
   boost: seconds added on release of that tier.
   mid is the live ladder in game.js (0.58 / 1.25 / 2.05 s, boost 0.48 / 1.05 / 1.45 s).
   short charges sooner and pays less. long asks for a longer hold and pays more.
   This file does not change handling. game.js still uses its own literals. */
'use strict';
window.DD = window.DD || {};
window.DD.tuneDrift = {
  short: [
    { tier: 1, charge: 0.40, boost: 0.35 },
    { tier: 2, charge: 0.85, boost: 0.75 },
    { tier: 3, charge: 1.40, boost: 1.05 }
  ],
  mid: [
    { tier: 1, charge: 0.58, boost: 0.48 },
    { tier: 2, charge: 1.25, boost: 1.05 },
    { tier: 3, charge: 2.05, boost: 1.45 }
  ],
  long: [
    { tier: 1, charge: 0.80, boost: 0.60 },
    { tier: 2, charge: 1.70, boost: 1.30 },
    { tier: 3, charge: 2.80, boost: 1.80 }
  ]
};

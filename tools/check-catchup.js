global.window = {}; require('../game/items.js');
/* catch-up checks (added with the catch-up spec) */
(function () {
  const D = (global.window || {}).DDItems; if (!D || !D.catchUp) return;
  const bad = [];
  if (D.catchUp(0) !== 1) bad.push('catchUp(0) should be 1');
  if (!(D.catchUp(10) > D.catchUp(0))) bad.push('catchUp should grow with the gap');
  if (D.catchUp(500) > 1.6 + 1e-9) bad.push('catchUp should cap at 1.6');
  if (D.catchUp(10, true) <= D.catchUp(10)) bad.push('recovery should add to catchUp');
  let gav = 0; for (let i = 0; i < 3000; i++) if (D.roll(4, 6, undefined, 18) === 'Gavel') gav++;
  let gav0 = 0; for (let i = 0; i < 3000; i++) if (D.roll(4, 6, undefined, 0) === 'Gavel') gav0++;
  if (!(gav > gav0)) bad.push('big gap should make Gavel likelier than a zero gap');
  if (bad.length) { console.log('catch-up FAIL: ' + bad.join('; ')); process.exit(1); }
  console.log('catch-up checks passed');
})();

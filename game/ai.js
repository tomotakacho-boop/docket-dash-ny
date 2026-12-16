/* Docket Dash ai. Rival objections. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
if (!DD.noGl) {
DD.rivalObjection = function rivalObjection(r) {
  const cands = DD.rivals.filter(o => o !== r && !o.done && o.z - r.z > 4 && o.z - r.z < 70).map(o => ({o, gap:o.z - r.z})); const pg = DD.dist - r.z;
  if (pg > 4 && pg < 70 && DD.ccNow >= 100 && DD.attacks < 2 && DD.incomingT <= 0 && DD.spinP <= 0 && DD.dist < DD.finishS() - 250) cands.push({o:null, gap:pg});
  if (!cands.length) return; cands.sort((a, b) => a.gap - b.gap); const tg = cands[0].o;
  if (tg) { tg.slowT = 2.2; tg.spinT = 1.1; tg.boostT = 0; } else { DD.attacks++; DD.incomingT = 1.1; DD.incomingFrom = r.name; DD.banner('Objection incoming'); DD.beep(980, .09, 'square'); setTimeout(() => DD.beep(980, .09, 'square'), 180); }
}
}

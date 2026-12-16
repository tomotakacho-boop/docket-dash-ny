#!/usr/bin/env node
/* Validates game/liveries.js. Exits non-zero on any failure. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'game', 'liveries.js'), 'utf8');
const sb = { window: {} }; vm.createContext(sb); vm.runInContext(src, sb);
const L = sb.window.DDLiveries, errs = [], HEX = /^#[0-9a-f]{6}$/i;
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
if (!Array.isArray(L)) errs.push('DDLiveries is not an array');
else {
  if (L.length < 8) errs.push('need >= 8 liveries, have ' + L.length);
  const ids = new Set(), names = new Set(), combos = new Set();
  L.forEach((v, i) => {
    const t = 'livery[' + i + '] ' + (v && v.id);
    for (const k of ['id', 'name']) if (!v[k] || typeof v[k] !== 'string') errs.push(t + ': missing ' + k);
    for (const k of ['body', 'accent', 'stripe']) if (!HEX.test(v[k] || '')) errs.push(t + ': bad hex ' + k + '=' + v[k]);
    if (ids.has(v.id)) errs.push(t + ': duplicate id'); ids.add(v.id);
    if (names.has(v.name)) errs.push(t + ': duplicate name'); names.add(v.name);
    const key = [v.body, v.accent, v.stripe].join('|').toLowerCase();
    if (combos.has(key)) errs.push(t + ': duplicate colour set'); combos.add(key);
    if (HEX.test(v.body) && HEX.test(v.accent)) { const r = ratio(v.body, v.accent); if (r < 3) errs.push(t + ': body/accent contrast ' + r.toFixed(2) + ' < 3'); }
  });
  ['Obiter Owl', 'Res Ipsa Rita', 'Stare Decisis Stan', 'Voir Dire Vera', 'Habeas Hal', 'Estoppel Elle'].forEach(n => { if (!names.has(n)) errs.push('missing carried-over name ' + n); });
  if (typeof L.byId !== 'function') errs.push('byId missing');
  else { L.forEach(v => { if (L.byId(v.id) !== v) errs.push('byId failed for ' + v.id); }); }
  if (!L.defaultId || !ids.has(L.defaultId)) errs.push('defaultId missing or unknown: ' + L.defaultId);
}
if (errs.length) { console.error('check-liveries FAIL\n - ' + errs.join('\n - ')); process.exit(1); }
console.log('check-liveries OK: ' + L.length + ' liveries, default ' + L.defaultId);

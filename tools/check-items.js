// Usage (from the project root): node tools/check-items.js
// Checks game/items.js: definitions, icons, the roll rules and every item effect against a fake engine ctx.
const fs = require('fs'), vm = require('vm'), path = require('path');
global.window = {};
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'game', 'items.js'), 'utf8'));
const I = window.DDItems; let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const ids = I.defs.map(d => d.id);
if (new Set(ids).size !== ids.length) fail('duplicate ids');
['Nitro', 'Objection'].forEach(k => { if (!ids.includes(k)) fail('missing legacy item ' + k); });
I.defs.forEach(d => { if (!/^<svg[\s\S]*<\/svg>$/.test(d.icon)) fail(d.id + ' icon is not an svg'); if (!d.blurb) fail(d.id + ' no blurb'); if (d.w.length !== 3) fail(d.id + ' weights'); });
const seeded = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const tally = (pos, n) => { const c = {}, r = seeded(7); for (let i = 0; i < 20000; i++) { const id = I.roll(pos, n, r); c[id] = (c[id] || 0) + 1; } return c; };
const first = tally(1, 6), last = tally(6, 6);
if (first.Gavel) fail('leader must never roll Gavel (nobody ahead): ' + first.Gavel);
if (!last.Gavel || last.Gavel < (first.Gavel || 0)) fail('last place should roll Gavel');
if ((last.Nitro || 0) <= (first.Nitro || 0) * 0.9) fail('trailing cars should not get fewer Nitros');
if ((first.Stay || 0) <= (last.Stay || 0)) fail('leader should roll Stay more than last place');
ids.forEach(id => { if (!(first[id] || last[id] || id === 'Gavel')) fail(id + ' never rolls'); });
const calls = []; const ctx = {boost: s => calls.push(['boost', s]), shield: s => calls.push(['shield', s]), spinAhead: s => (calls.push(['spin', s]), 'Rita'), homingHit: s => (calls.push(['hit', s]), null), dropHazard: k => calls.push(['drop', k])};
ids.forEach(id => { calls.length = 0; const t = I.use(id, ctx); if (!t || !t.head) fail(id + ' returned no toast'); if (!calls.length) fail(id + ' did nothing'); });
calls.length = 0; I.use('Gavel', ctx); if (!calls.some(c => c[0] === 'boost')) fail('Gavel with no target should fall back to a boost');
if (I.blocks(['Nitro', 'Objection'], 'objection') !== 1) fail('held Objection should block an objection');
if (I.blocks(['Nitro'], 'objection') !== -1) fail('no Objection held means no block');
console.log('first place:', JSON.stringify(first)); console.log('last place: ', JSON.stringify(last));
console.log(bad ? bad + ' problem(s)' : 'All item checks passed'); process.exit(bad ? 1 : 0);

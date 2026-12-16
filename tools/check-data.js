// Usage (from the project root):  node tools/check-data.js
// Loads game/questions.js the way a browser would and validates the question bank.
const fs = require('fs'), vm = require('vm'), path = require('path');
global.window = {};
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'game', 'questions.js'), 'utf8'));
const d = window.BAR_DATA, TR = ['civpro','conlaw','contracts','crim','evidence','property','torts','ny'];
let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const ids = new Set();
d.questions.forEach(q => {
  if (ids.has(q.id)) fail('duplicate id ' + q.id); ids.add(q.id);
  if (!TR.includes(q.t)) fail(q.id + ' unknown track ' + q.t);
  if (!q.q || !q.a || !q.why || !q.src) fail(q.id + ' missing field');
  if (!Array.isArray(q.d) || q.d.length !== 3) fail(q.id + ' needs 3 wrong options');
  if (new Set([q.a, ...q.d]).size !== 4) fail(q.id + ' options not all different');
  if (!Array.isArray(q.x) || q.x.length !== 3) fail(q.id + ' needs 3 why-wrong notes');
  if (!/^https?:\/\//.test(q.url || '')) fail(q.id + ' bad url');
  if (/^http:\/\//.test(q.url || '')) console.log('WARN', q.id, 'uses a non-https source link:', q.url);
});
console.log(d.questions.length + ' questions, ' + d.questions.filter(q => q.app).length + ' fact patterns, ' + d.facts.length + ' facts');
console.log(bad ? bad + ' problem(s)' : 'All data checks passed');
process.exit(bad ? 1 : 0);

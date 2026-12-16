// Usage (from the project root):  node tools/check-data.js
// Loads the question modules in browser order and validates the assembled bank.
const fs = require('fs'), vm = require('vm'), path = require('path');
global.window = {};
const game = path.join(__dirname, '..', 'game');
const subjectFiles = ['core.js','civpro.js','evidence.js','conlaw.js','contracts.js','crim.js','property.js','torts.js','ny.js'];
for (const file of subjectFiles) {
  vm.runInThisContext(fs.readFileSync(path.join(game, 'q', file), 'utf8'), {filename: file});
}
vm.runInThisContext(fs.readFileSync(path.join(game, 'q', 'loader.js'), 'utf8'), {filename: 'loader.js'});
const d = window.BAR_DATA, TR = ['civpro','conlaw','contracts','crim','evidence','property','torts','ny'];
let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const ids = new Set();
d.questions.forEach(q => {
  if (ids.has(q.id)) fail('duplicate id ' + q.id); ids.add(q.id);
  if (!TR.includes(q.t)) fail(q.id + ' unknown track ' + q.t);
  if (!q.q || !q.a || !q.why || !q.src) fail(q.id + ' missing field');
  if (!Number.isInteger(q.lvl) || q.lvl < 1 || q.lvl > 3) fail(q.id + ' needs a difficulty level from 1 to 3');
  if (q.mnemonic !== undefined && (typeof q.mnemonic !== 'string' || !q.mnemonic.trim())) fail(q.id + ' has an empty or invalid mnemonic');
  if (!Array.isArray(q.d) || q.d.length !== 3) fail(q.id + ' needs 3 wrong options');
  if (new Set([q.a, ...q.d]).size !== 4) fail(q.id + ' options not all different');
  if (!Array.isArray(q.x) || q.x.length !== 3) fail(q.id + ' needs 3 why-wrong notes');
  if (!/^https?:\/\//.test(q.url || '')) fail(q.id + ' bad url');
  if (/^http:\/\//.test(q.url || '')) console.log('WARN', q.id, 'uses a non-https source link:', q.url);
});
if (d.questions.length !== 179) fail('expected 179 questions, got ' + d.questions.length);
if (d.questions.filter(q => q.app).length !== 70) fail('expected 70 fact patterns');
if (d.facts.length !== 8) fail('expected 8 exam facts');
for (const subject of ['conlaw', 'crim']) {
  const count = d.questions.filter(q => q.t === subject).length;
  if (count !== 24) fail('expected 24 ' + subject + ' questions, got ' + count);
}
console.log(d.questions.length + ' questions, ' + d.questions.filter(q => q.app).length + ' fact patterns, ' + d.facts.length + ' facts');
console.log(bad ? bad + ' problem(s)' : 'All data checks passed');
process.exit(bad ? 1 : 0);

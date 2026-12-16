// Usage (from the project root): node tools/check-links.js
// Checks source links in the question modules and exam facts without making network requests.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

global.window = {};
const game = path.join(__dirname, '..', 'game');
const subjectFiles = ['core.js', 'civpro.js', 'evidence.js', 'conlaw.js', 'contracts.js', 'crim.js', 'property.js', 'torts.js', 'ny.js'];
for (const file of subjectFiles) {
  vm.runInThisContext(fs.readFileSync(path.join(game, 'q', file), 'utf8'), {filename: file});
}
vm.runInThisContext(fs.readFileSync(path.join(game, 'q', 'loader.js'), 'utf8'), {filename: 'loader.js'});

const bank = window.BAR_DATA;
const records = [
  ...bank.questions.map(q => ({id: q.id, src: q.src, url: q.url})),
  ...bank.facts.map(f => ({id: 'fact: ' + f.k, src: f.src, url: f.url}))
];
const errors = [];
for (const row of records) {
  const label = row.id || '(unknown source)';
  if (typeof row.src !== 'string' || !row.src.trim()) errors.push(label + ': missing source label');
  if (typeof row.url !== 'string' || !row.url.trim()) {
    errors.push(label + ': missing source URL');
    continue;
  }
  if (row.url !== row.url.trim()) errors.push(label + ': URL has surrounding whitespace');
  if (!row.url.startsWith('https://')) errors.push(label + ': URL must use https://');
  if (/%(?![0-9a-f]{2})/i.test(row.url)) errors.push(label + ': URL has malformed percent encoding');
  try {
    const parsed = new URL(row.url);
    if (parsed.protocol !== 'https:' || !parsed.hostname) errors.push(label + ': URL needs an HTTPS protocol and hostname');
    if (parsed.username || parsed.password) errors.push(label + ': URL must not contain embedded credentials');
  } catch {
    errors.push(label + ': malformed URL');
  }
}

if (errors.length) {
  for (const error of errors) console.error('FAIL', error);
  console.error(errors.length + ' source-link problem(s)');
  process.exit(1);
}
console.log('All ' + records.length + ' source links are well-formed HTTPS URLs (' + bank.questions.length + ' questions, ' + bank.facts.length + ' exam facts).');

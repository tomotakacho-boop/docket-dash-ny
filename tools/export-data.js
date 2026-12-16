// Usage (from the project root): node tools/export-data.js
// Regenerates both data exports from the modular question source files.
const fs = require('fs');
const path = require('path');

global.window = {};
require('../game/questions.js');
const bank = window.BAR_DATA;
const root = path.join(__dirname, '..');
const subjects = [
  ['civpro', 'Civil Procedure'], ['conlaw', 'Constitutional Law'],
  ['contracts', 'Contracts'], ['crim', 'Criminal Law'], ['evidence', 'Evidence'],
  ['property', 'Real Property'], ['torts', 'Torts'], ['ny', 'New York']
];
const appCount = bank.questions.filter(q => q.app).length;
const md = [
  '# Question bank, full dump (generated from game/q modules, final form)',
  '',
  'Read-only reference. The source of truth is the subject modules in game/q/. Each entry includes its keyed answer, wrong-option explanations, rule, and source.',
  '',
  `Total: ${bank.questions.length} questions (${bank.questions.length - appCount} rule-recall, ${appCount} fact-pattern).`,
  ''
];
for (const [id, name] of subjects) {
  const rows = bank.questions.filter(q => q.t === id);
  md.push(`## ${name} (${rows.length})`, '');
  for (const q of rows) {
    md.push(`### ${q.id} | ${q.topic}`, '', `**Q:** ${q.q}`, '', `- RIGHT: ${q.a}`);
    q.d.forEach((option, i) => md.push(`- wrong: ${option}${q.x && q.x[i] ? `  (why wrong: ${q.x[i]})` : ''}`));
    md.push('', `**Rule:** ${q.why}`, '', `**Source:** [${q.src}](${q.url})`, '', `**Difficulty:** ${q.lvl}/3`);
    if (q.mnemonic) md.push('', `**Mnemonic:** ${q.mnemonic}`);
    md.push('');
  }
}
if (bank.facts && bank.facts.length) {
  md.push(`## Exam facts (${bank.facts.length})`, '');
  for (const fact of bank.facts) md.push(`### ${fact.k}`, '', fact.v, '', `**Source:** [${fact.src}](${fact.url})`, '');
}
fs.writeFileSync(path.join(root, 'data', 'question-bank.json'), JSON.stringify(bank, null, 1) + '\n');
fs.writeFileSync(path.join(root, 'data', 'question-bank.md'), md.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n');
console.log(`Exported ${bank.questions.length} questions and ${(bank.facts || []).length} exam facts.`);

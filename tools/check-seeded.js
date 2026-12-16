#!/usr/bin/env node
/* Shared seeded question lists must be stable, order-independent, and subject-safe. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), game = path.join(root, 'game');
const window = global.window = {};
const S = require('../game/srs.js');

const barFiles = ['core.js','civpro.js','evidence.js','conlaw.js','contracts.js','crim.js','property.js','torts.js','ny.js'];
for (const f of barFiles) vm.runInThisContext(fs.readFileSync(path.join(game, 'q', f), 'utf8'), { filename: f });
vm.runInThisContext(fs.readFileSync(path.join(game, 'q', 'loader.js'), 'utf8'), { filename: 'loader.js' });

global.DDPackQuestionBank = Object.create(null);
for (const [id, files] of Object.entries({
  lsat: ['q-lsat.js'], gre: ['q-gre.js'], mcat: ['q-mcat.js'],
  'bar-ca': ['q-bar-ca-core.js', 'q-bar-ca-state.js', 'q-bar-ca-specialty.js', 'q-bar-ca-business.js']
})) for (const file of files) require(path.join(game, 'packs', id, file));
const banks = { 'bar-ny': window.BAR_DATA.questions, ...global.DDPackQuestionBank };
const errors = [];
for (const [packId, questions] of Object.entries(banks)) {
  const ids = questions.map(q => q.id);
  if (new Set(ids).size !== ids.length) errors.push(packId + ': duplicate question IDs');
  const before = JSON.stringify(ids);
  const one = S.buildSeeded(questions, [], 'shared-race-2026-12-16', 12);
  const two = S.buildSeeded(questions.slice().reverse(), [], 'shared-race-2026-12-16', 12);
  if (JSON.stringify(one) !== JSON.stringify(two)) errors.push(packId + ': seed depends on input order');
  if (one.length !== Math.min(12, questions.length) || new Set(one).size !== one.length) errors.push(packId + ': seeded result is not 12 unique IDs');
  if (JSON.stringify(ids) !== before) errors.push(packId + ': builder mutated the question order');
  for (const subject of [...new Set(questions.map(q => q.t))]) {
    const eligible = new Set(questions.filter(q => q.t === subject).map(q => q.id));
    const selected = S.buildSeeded(questions, [subject], 'subject-filter-check', 12);
    if (!selected.length || selected.some(id => !eligible.has(id))) errors.push(packId + '/' + subject + ': subject filter leaked or returned no questions');
    if (JSON.stringify(selected) !== JSON.stringify(S.buildSeeded(questions.slice().reverse(), [subject], 'subject-filter-check', 12))) errors.push(packId + '/' + subject + ': filtered seed depends on input order');
  }
}
if (errors.length) { console.error('check-seeded FAIL\n' + errors.map(e => '- ' + e).join('\n')); process.exit(1); }
console.log('check-seeded ok: stable 12-item lists, unique IDs, and subject filtering across all packs');

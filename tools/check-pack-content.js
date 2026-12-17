#!/usr/bin/env node
/* Validate the original LSAT/GRE/MCAT question packs before they ship. */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const ids = ['lsat', 'gre', 'mcat', 'bar-ca'];
const errors = [];
const note = (pack, qid, msg) => errors.push(pack + (qid ? '/' + qid : '') + ': ' + msg);

delete global.DDPacks;
delete global.DDPackQuestionBank;
require('../game/packs.js');
global.DDPackQuestionBank = Object.create(null);
const seenIds = new Set(), allStems = new Map();

for (const id of ids) {
  const dir = path.join(root, 'game', 'packs', id);
  const pFile = path.join(dir, 'pack.js');
  if (!fs.existsSync(pFile)) { note(id, '', 'missing pack.js'); continue; }

  try { require(pFile); } catch (e) { note(id, '', 'pack registration failed: ' + e.message); continue; }
  const meta = global.DDPacks.get(id);
  if (!meta) { note(id, '', 'DDPacks did not register this pack'); continue; }
  if (meta.status !== 'beta') note(id, '', 'pack status must be beta');
  if (!Array.isArray(meta.questionFiles) || !meta.questionFiles.length) { note(id, '', 'questionFiles must list one or more modules'); continue; }
  const exported = [];
  for (const name of meta.questionFiles) {
    const qFile = path.join(dir, name);
    if (!fs.existsSync(qFile)) { note(id, '', 'missing ' + path.relative(root, qFile)); continue; }
    try {
      const rows = require(qFile);
      if (Array.isArray(rows)) exported.push(...rows);
      else note(id, '', name + ' must export an array');
    } catch (e) { note(id, '', 'question module ' + name + ' failed: ' + e.message); }
  }
  const questions = Array.isArray(global.DDPackQuestionBank[id]) ? global.DDPackQuestionBank[id] : exported;
  if (!Array.isArray(questions)) { note(id, '', 'question module must export/register an array'); continue; }
  if (questions.length < 40) note(id, '', 'needs at least 40 questions; found ' + questions.length);

  const subjects = new Set(meta.subjects.map(s => s.id));
  const subjectCounts = Object.create(null);
  for (const q of questions) {
    const qid = q && q.id;
    if (!q || typeof q !== 'object') { note(id, '', 'question must be an object'); continue; }
    if (typeof qid !== 'string' || !qid.startsWith(id + '-')) note(id, qid || '', 'id must start with ' + id + '-');
    if (typeof qid === 'string') {
      if (seenIds.has(qid)) note(id, qid, 'duplicate question id');
      seenIds.add(qid);
    }
    if (!subjects.has(q.t)) note(id, qid, 'subject id is not registered: ' + q.t);
    else subjectCounts[q.t] = (subjectCounts[q.t] || 0) + 1;
    if (!q.topic || !q.q || !q.a || !q.why) note(id, qid, 'topic, q, a, and why are required');
    if (!Array.isArray(q.d) || q.d.length !== 3) note(id, qid, 'd must contain exactly three distractors');
    if (!Array.isArray(q.x) || q.x.length !== 3 || q.x.some(x => typeof x !== 'string' || !x.trim())) note(id, qid, 'x must explain all three distractors');
    if (Array.isArray(q.x) && q.x.some(x => /^(This choice (does not|\()|This choice does not match)/i.test(String(x)))) note(id, qid, 'x must give a specific reason for each distractor');
    if (!Number.isInteger(q.lvl) || q.lvl < 1 || q.lvl > 3) note(id, qid, 'lvl must be an integer from 1 to 3');
    if (typeof q.src !== 'string' || !q.src.trim() || typeof q.url !== 'string') note(id, qid, 'src and url are required');
    else {
      try { if (new URL(q.url).protocol !== 'https:') note(id, qid, 'source URL must use HTTPS'); }
      catch (_) { note(id, qid, 'source URL is malformed'); }
    }
    if (/unverified/i.test(JSON.stringify(q))) note(id, qid, 'source must be verified; UNVERIFIED tag is not allowed');
    if (Array.isArray(q.d)) {
      const options = [q.a].concat(q.d).map(v => String(v).trim().toLowerCase());
      if (new Set(options).size !== 4) note(id, qid, 'correct answer and distractors must be unique');
    }
    const stem = String(q.q || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (stem) {
      if (allStems.has(stem)) note(id, qid, 'duplicate stem with ' + allStems.get(stem));
      else allStems.set(stem, id + '/' + qid);
    }
  }
  for (const s of meta.subjects) if (!subjectCounts[s.id]) note(id, '', 'no questions for subject ' + s.id);
}

if (errors.length) {
  console.error('pack content FAIL\n' + errors.map(e => '- ' + e).join('\n'));
  process.exit(1);
}
console.log('pack content ok: all beta exam packs have 40+ sourced original questions each');

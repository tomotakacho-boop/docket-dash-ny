#!/usr/bin/env node
/* Keep the achievement copy export aligned with the local progression system. */
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'data', 'achievements.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
assert.strictEqual(data.version, 1, 'achievement copy schema version');
assert.strictEqual(data.storage, 'local browser only', 'profile privacy copy');
assert.ok(Array.isArray(data.achievements) && data.achievements.length === 8, 'exactly eight achievements');
const ids = new Set();
for (const a of data.achievements) {
  assert.ok(a && typeof a.id === 'string' && a.id, 'achievement ID is required');
  assert.ok(!ids.has(a.id), 'duplicate achievement ID: ' + a.id); ids.add(a.id);
  assert.ok(typeof a.name === 'string' && a.name.trim(), a.id + ' name is required');
  assert.ok(typeof a.description === 'string' && a.description.trim() && !/[\r\n]/.test(a.description), a.id + ' needs one-line description');
}
const filePath = path.join(__dirname, '..', 'game', 'progression.js');
global.window = global;
delete require.cache[filePath];
const progress = require(filePath);
const shown = progress.achievements();
assert.deepStrictEqual(data.achievements.map(a => a.id), shown.map(a => a.id), 'copy IDs and order match game');
for (let i = 0; i < shown.length; i++) {
  assert.strictEqual(data.achievements[i].name, shown[i].name, shown[i].id + ' display name matches');
  assert.strictEqual(data.achievements[i].description, shown[i].desc, shown[i].id + ' display description matches');
}
console.log('check-achievements ok: eight local achievements match game copy');

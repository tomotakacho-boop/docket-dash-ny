#!/usr/bin/env node
/* Validate authored subject layouts and ensure each route has sustained cornering. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), game = path.join(root, 'game');
global.window = {};
for (const f of ['core.js','civpro.js','evidence.js','conlaw.js','contracts.js','crim.js','property.js','torts.js','ny.js']) {
  vm.runInThisContext(fs.readFileSync(path.join(game, 'q', f), 'utf8'), { filename: f });
}
vm.runInThisContext(fs.readFileSync(path.join(game, 'q', 'loader.js'), 'utf8'), { filename: 'loader.js' });
require('../game/tracks.js');
const layouts = global.window.DDTracks, subjects = [...new Set(global.window.BAR_DATA.questions.map(q => q.t))], errors = [];
const fail = (id, msg) => errors.push(id + ': ' + msg);
const courses = ['city', 'jungle', 'manhattan', 'desert', 'beach', 'mountain'];
for (const id of [...subjects, ...courses]) {
  const l = layouts[id];
  if (!l) { fail(id, 'missing subject track'); continue; }
  if (!Array.isArray(l.pts) || l.pts.length < 12) { fail(id, 'needs at least 12 route control points'); continue; }
  if (l.pts.some(p => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))) fail(id, 'route points must be finite [x,z] pairs');
  const uniq = new Set(l.pts.map(p => p.join(',')));
  if (uniq.size < 8) fail(id, 'route points do not define a substantial loop');
  let bends = 0;
  for (let i = 0; i < l.pts.length; i++) {
    const a = l.pts[(i + l.pts.length - 1) % l.pts.length], b = l.pts[i], c = l.pts[(i + 1) % l.pts.length];
    const ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1];
    const den = Math.hypot(ux, uz) * Math.hypot(vx, vz);
    if (den && Math.abs(Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz)) > Math.PI / 12) bends++;
  }
  if (bends < 5) fail(id, 'needs sustained, driftable cornering (at least five broad direction changes)');
  if (!Array.isArray(l.hills) || l.hills.some(h => !Array.isArray(h) || h.length !== 3 || !h.every(Number.isFinite) || h[0] < 0 || h[0] > 1 || h[1] <= 0 || h[1] > .5)) fail(id, 'hill markers must be valid lap fractions');
  if (!Array.isArray(l.jumps) || l.jumps.some(f => !Number.isFinite(f) || f < 0 || f >= 1)) fail(id, 'jump markers must be valid lap fractions');
  if (l.tunnel !== null && (!Array.isArray(l.tunnel) || l.tunnel.length !== 2 || !l.tunnel.every(Number.isFinite) || l.tunnel[0] < 0 || l.tunnel[1] > 1 || l.tunnel[0] >= l.tunnel[1])) fail(id, 'tunnel must be null or an increasing lap-fraction interval');
}
if (new Set(courses.map(id => JSON.stringify(layouts[id] && layouts[id].pts))).size !== courses.length) fail('campaign', 'courses must have distinct geometry');
if (errors.length) { console.error('check-tracks FAIL\n' + errors.map(e => '- ' + e).join('\n')); process.exit(1); }
console.log('check-tracks ok: ' + subjects.length + ' bar subjects and ' + courses.length + ' campaign courses');

#!/usr/bin/env node
/* One command for every gate (lead-owned): node tools/check-all.js
   Syntax-checks every JS file in game/ and tools/, then runs each check-*.js / test-*.js. Prints one line per failure and a summary. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'); let bad = 0, n = 0;
function walk(d, out) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p); if (st.isDirectory()) { if (f !== 'node_modules' && f !== '.git') walk(p, out); } else if (f.endsWith('.js')) out.push(p); } return out; }
for (const f of [...walk(path.join(root, 'game'), []), ...walk(path.join(root, 'tools'), [])]) {
  n++; const r = cp.spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) { bad++; console.log('SYNTAX FAIL', path.relative(root, f), (r.stderr || '').split('\n').slice(0, 2).join(' ')); }
}
const skip = new Set(['check-all.js', 'check-links.js']);   /* links check is slow/network-free but long; run it with: node tools/check-links.js */
for (const f of fs.readdirSync(__dirname).filter(f => /^(check|test)-.*\.js$/.test(f) && !skip.has(f)).sort()) {
  n++; const r = cp.spawnSync(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8', timeout: 90000 });
  const last = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').pop();
  if (r.status !== 0) { bad++; console.log('FAIL', f, last); } else console.log('ok  ', f, '-', last.slice(0, 70));
}
console.log(bad ? bad + ' of ' + n + ' gates FAILED' : 'ALL ' + n + ' GATES PASS');
process.exit(bad ? 1 : 0);

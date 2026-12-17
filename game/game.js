/* Docket Dash game. Input and boot. Loads last. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
if (!DD.noGl) {
DD.MAP = {ArrowLeft:'left', a:'left', A:'left', ArrowRight:'right', d:'right', D:'right', ArrowDown:'brake', s:'brake', S:'brake', Shift:'drift', z:'drift', Z:'drift'};
window.addEventListener('keydown', e => {
  if ((e.key === 'r' || e.key === 'R') && (DD.state === 'finish' || DD.state === 'results') && typeof DD.restart === 'function') { e.preventDefault(); DD.restart(); return; }
  if (DD.state === 'menu' || DD.state === 'results') return;
  if (DD.state === 'intro') { e.preventDefault(); DD.beginCount(); return; }
  if (DD.reviewList && e.key === 'Escape') { DD.endReview(); return; }
  if (DD.state === 'count' && (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && !DD.startPress) DD.startPress = DD.countT;
  if (DD.state === 'quiz') { const k = e.key, i = '1234'.indexOf(k); if (k.length === 1 && i >= 0) { DD.answer(i); e.preventDefault(); } return; }
  if (DD.state === 'quizdone') { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); DD.resume(); } return; }
  if (DD.MAP[e.key]) { DD.keys[DD.MAP[e.key]] = true; e.preventDefault(); }
  else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) DD.useItem(); }
  else if (e.key === 'm' || e.key === 'M') DD.toggleSound();
});
window.addEventListener('keyup', e => { if (DD.MAP[e.key]) DD.keys[DD.MAP[e.key]] = false; });
window.addEventListener('blur', () => { DD.keys.left = DD.keys.right = DD.keys.brake = DD.keys.drift = false; });
DD.ansBtns.forEach((b, i) => b.addEventListener('click', () => DD.answer(i)));
document.querySelectorAll('#touch button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 'item') DD.useItem(); else DD.keys[k] = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => { if (k !== 'item') DD.keys[k] = false; }));
});
DD.$('#quizgo').addEventListener('click', DD.resume);
DD.$('#quit').addEventListener('click', DD.toMenu);
DD.$('#snd').addEventListener('click', DD.toggleSound);
DD.$('#again').addEventListener('click', () => DD.startRace(DD.track, DD.raceDaily));
DD.$('#quizexit').addEventListener('click', DD.endReview);
DD.$('#intro').addEventListener('click', DD.beginCount);
DD.$('#back').addEventListener('click', DD.toMenu);
DD.resize();
DD.buildWorld(DD.TRACKS[8]);
DD.toMenu();
DD.last = performance.now();
DD.menuStill = { done: false, color: new DD.T.Color(), alpha: 1 };
DD.loop = function loop(now) {
  const dt = Math.min(.05, (now - DD.last) / 1000); DD.last = now;
  if (DD.state === 'menu') {
    if (!DD.menuStill.done && DD.renderer) {
      DD.renderer.getClearColor(DD.menuStill.color);
      DD.menuStill.alpha = DD.renderer.getClearAlpha();
      DD.renderer.setClearColor('#10141c', 1);
      DD.renderer.clear();
      DD.renderer.setClearColor(DD.menuStill.color, DD.menuStill.alpha);
      DD.menuStill.done = true;
    }
    requestAnimationFrame(loop);
    return;
  }
  DD.menuStill.done = false;
  if (DD.state === 'city' && DD.cityFrame) DD.cityFrame(dt);
  else { DD.update(dt); DD.ambient(dt); DD.placeAll(dt); }
  if (DD.composer) DD.composer.render(); else DD.renderer.render(DD.scene, DD.camera);
  if (DD.state !== 'city') DD.overlay();
  requestAnimationFrame(loop);
}
requestAnimationFrame(DD.loop);
window.__dd = {startRace: DD.startRace, TRACKS: DD.TRACKS, setCC: DD.setCC, S: DD.S,
  info() { const i = DD.renderer.info; return {calls:i.render.calls, tris:i.render.triangles, geos:i.memory.geometries, tex:i.memory.textures}; },
  askNow(id) { DD.qPtr = Math.min(DD.qPtr, DD.queue.length - 1); if (id) DD.queue[DD.qPtr] = {q:DD.byId[id], rematch:false}; DD.askQuestion(); },
  answerWrong() { if (DD.state === 'quiz') DD.answer(DD.cur.opts.findIndex(o => !o.ok)); }, back() { DD.$('#quizgo').click(); },
  answerRight() { if (DD.state === 'quiz') DD.answer(DD.cur.opts.findIndex(o => o.ok)); },
  warp(f) { DD.show('#intro', false); DD.show('#hud', true); DD.show('#fx', true); DD.state = 'race'; DD.countT = 0; DD.dist = f * DD.S.len; DD.speed = DD.MAXS; DD.gateIdx = 99; DD.jumpIdx = DD.S.jumps.filter(j => j - 4 <= DD.dist).length; DD.padIdx = 99; DD.rivals.forEach((r, i) => { r.z = DD.dist + 14 + i * 9; r.next = 99; }); DD.$('#count').classList.add('hidden'); },
  stats() { let mk = 0, sep = 1e9, cross = 0; for (let i = 0; i < DD.NS; i++) mk = Math.max(mk, Math.abs(DD.S.K[i])); for (let i = 0; i < DD.NS; i += 4) for (let j = i + 60; j < DD.NS; j += 4) { if (DD.NS - j + i < 60) continue; const a = DD.S.P[i], b = DD.S.P[j], dd = Math.hypot(a.x - b.x, a.z - b.z); if (dd < sep) sep = dd; } return {len:Math.round(DD.S.len), minRadius:Math.round(1 / mk), minSep:Math.round(sep), jumps:DD.S.jumps.map(j => +(j / DD.S.len).toFixed(3)), gates:DD.live.boxes.map(b => +(b.s / DD.S.len).toFixed(3))}; }, get state() { return DD.state; },
  /* test hook: run the rules n steps with a perfect steerer that answers right with probability pOk */
  sim(n, pOk) { for (let i = 0; i < n && DD.state !== 'finish' && DD.state !== 'results'; i++) { if (DD.state === 'quiz') { const ok = DD.cur.opts.findIndex(o => o.ok); DD.answer(Math.random() < pOk ? ok : (ok + 1) % 4); } if (DD.state === 'quizdone') DD.resume(); if (DD.state === 'race' && DD.items.length && Math.random() < .01) DD.useItem(); DD.d = 0; DD.slip = 0; DD.update(1 / 60); } return {state: DD.state, place:1 + DD.rivals.filter(r => r.done).length, t:Math.round(DD.raceT), first:DD.log.filter(l => l.ok && !l.rematch).length, asked:DD.log.length}; },
  hold(k, on) { DD.keys[k] = on; },
  /* a keyboard driver with human-like reaction time, for play testing */
  RB: DD.RB,
  bot(n, pOk, react, noDrift) { let wall = 0, f = 0, drifts = 0, air = 0; const lim = (DD.WALL - 1.5) / DD.HALF - .001; react = react || 7;
    for (let i = 0; i < n && DD.state !== 'finish' && DD.state !== 'results'; i++) {
      if (DD.state === 'quiz') { const ok = DD.cur.opts.findIndex(o => o.ok); DD.answer(Math.random() < pOk ? ok : (ok + 1) % 4); } if (DD.state === 'quizdone') DD.resume();
      if (DD.state === 'race') { if (DD.items.length && Math.random() < .01) DD.useItem();
        if (f++ % react === 0) { let ka = 0; for (let j = 0; j < 6; j++) { DD.frame(DD.dist + DD.speed * (.1 + j * .1), DD.F2); ka += DD.F2.k; } ka /= 6; DD.frame(DD.dist, DD.F2);
          const pull = DD.F2.k * DD.speed * DD.speed * DD.GFORCE, target = DD.clamp(ka * 48, -.5, .5), pred = DD.d + DD.slip * .3, err = target - pred + (Math.random() - .5) * .05;
          DD.keys.right = err > .06; DD.keys.left = err < -.06; const need = Math.abs(pull) > .28 || Math.abs(ka) > .006; if (need && !DD.keys.drift) drifts++; DD.keys.drift = need && !noDrift; DD.keys.brake = need && DD.speed / DD.MAXS > .72 && Math.abs(ka) > .006; }
        if (Math.abs(DD.d) >= lim) wall++; if (DD.airT >= 0) air++; }
      DD.update(1 / 60); }
    DD.keys.left = DD.keys.right = DD.keys.drift = DD.keys.brake = false;
    return {state: DD.state, place:DD.finalPlace || 1 + DD.rivals.filter(r => r.done).length, t:Math.round(DD.raceT), wallSec:+(wall / 60).toFixed(1), drifts, airSec:+(air / 60).toFixed(1)}; }};
}

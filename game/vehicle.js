/* Docket Dash vehicle. On-rails model by default. ?physics=v2 steps window.DD.vehicleV2 for the player. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
if (!DD.noGl) {
DD.tmpP = new DD.T.Vector3();
/* Closest distance along the built spline. Used only while vehicleV2 is driving. */
function closestOnTrack(x, z) {
  const P = DD.S.P, NS = DD.NS, ds = DD.S.ds;
  let best = 0, bestD = Infinity;
  for (let i = 0; i < NS; i += 8) {
    const p = P[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
    if (d < bestD) { bestD = d; best = i; }
  }
  for (let k = best - 8; k <= best + 8; k++) {
    const i = (k % NS + NS) % NS, p = P[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
    if (d < bestD) { bestD = d; best = i; }
  }
  let bestS = best * ds, bestAlong = bestD;
  for (const i0 of [best, (best + NS - 1) % NS]) {
    const j = (i0 + 1) % NS, a = P[i0], b = P[j];
    const abx = b.x - a.x, abz = b.z - a.z, ab2 = abx * abx + abz * abz || 1;
    let t = ((x - a.x) * abx + (z - a.z) * abz) / ab2;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    const cx = a.x + abx * t, cz = a.z + abz * t, d = (cx - x) * (cx - x) + (cz - z) * (cz - z);
    if (d < bestAlong) { bestAlong = d; bestS = (i0 + t) * ds; }
  }
  if (bestS >= DD.S.len) bestS -= DD.S.len;
  return bestS;
}
function unwrapDist(prev, s) {
  const len = DD.S.len, base = prev - ((prev % len) + len) % len;
  let cand = base + s;
  if (cand - prev > len * 0.5) cand -= len;
  if (prev - cand > len * 0.5) cand += len;
  return cand;
}
/* Arrow keys through vehicleV2. Shift/Z charges DD.drift, and that charge is what makes the v2 car slide. Neither call runs unless vehicleV2 is present. */
function driveV2(dt, racing) {
  const v2 = DD.vehicleV2;
  if (!DD.v2body) {
    DD.frame(DD.dist, DD.F0);
    const lat = DD.d * DD.HALF, heading = Math.atan2(DD.F0.t.x, DD.F0.t.z);
    DD.v2body = v2.create({
      x: DD.F0.p.x + DD.F0.r.x * lat, y: DD.F0.p.y, z: DD.F0.p.z + DD.F0.r.z * lat,
      heading: heading, speed: DD.speed, cc: DD.ccNow
    });
    DD.v2ground = DD.F0.p.y;
    DD.v2yaw = 0;
    if (DD.drift) DD.drift.reset();
  }
  let steer = racing ? (DD.keys.right ? 1 : 0) - (DD.keys.left ? 1 : 0) : 0;
  const brake = !!(racing && DD.keys.brake);
  const itemBoost = !!(DD.itemfx && DD.itemfx.boostT > 0);
  const itemSlow = !!(DD.itemfx && DD.itemfx.slowT > 0);
  let slidingCharge = false;
  if (DD.drift) {
    const mph = v2.PHYS.topMph[DD.v2body.cc] || v2.PHYS.topMph[100];
    const top = mph / v2.PHYS.mphPerUnit;
    const speedFrac = top > 0 ? v2.speed(DD.v2body) / top : 0;
    DD.frame(DD.dist, DD.F0);
    const dirNow = DD.drift.dir();
    const onRoad = Math.abs(DD.d) < (DD.WALL - 1.6) / DD.HALF;
    const sliding = onRoad && (Math.abs(DD.F0.k) > 0.0035 || steer === dirNow || (steer && steer !== dirNow));
    const slide = DD.drift.step({
      dt: dt, racing: !!racing, airborne: !!DD.v2body.airborne, speedFrac: speedFrac,
      steer: steer, drift: !!(racing && DD.keys.drift), brake: brake, sliding: sliding
    });
    slidingCharge = slide.dir !== 0;
    DD.driftDir = slide.dir;
    DD.driftT = slide.charge;
    DD.hop = slide.hop;
    if (slidingCharge && Math.abs(steer) < 0.12) steer = slide.dir;
    if (DD.tutorial && DD.tutorial.on) {
      if (slide.hopped) DD.tutorial.noteDrift();
      if (slide.released && slide.released.tier) DD.tutorial.noteMini(slide.released.tier);
    }
  }
  v2.step(DD.v2body, {steer: steer, brake: brake, throttle: brake || itemSlow ? 0 : (racing ? 1 : 0), drift: slidingCharge, boost: itemBoost, groundY: DD.v2ground}, dt);
  DD.dist = unwrapDist(DD.dist, closestOnTrack(DD.v2body.x, DD.v2body.z));
  DD.frame(DD.dist, DD.F0);
  if (DD.walls) {
    const bounced = DD.walls.resolve(DD.v2body, {x: DD.F0.p.x, z: DD.F0.p.z, rx: DD.F0.r.x, rz: DD.F0.r.z, half: DD.WALL}, dt);
    DD.v2body.x = bounced.x; DD.v2body.z = bounced.z; DD.v2body.vx = bounced.vx; DD.v2body.vz = bounced.vz;
    if (typeof bounced.heading === 'number') DD.v2body.heading = bounced.heading;
    DD.dist = unwrapDist(DD.dist, closestOnTrack(DD.v2body.x, DD.v2body.z));
    DD.frame(DD.dist, DD.F0);
  }
  const rx = DD.v2body.x - DD.F0.p.x, rz = DD.v2body.z - DD.F0.p.z;
  DD.d = (rx * DD.F0.r.x + rz * DD.F0.r.z) / DD.HALF;
  DD.v2body.y = DD.F0.p.y;
  DD.v2ground = DD.F0.p.y;
  DD.speed = v2.speed(DD.v2body);
  DD.steerV = steer;
  let yaw = Math.atan2(DD.F0.t.x, DD.F0.t.z) - DD.v2body.heading;
  const pi = Math.PI;
  if (yaw > pi) yaw -= pi * 2;
  if (yaw < -pi) yaw += pi * 2;
  DD.v2yaw = yaw;
  if (DD.itemfx) {
    const position = DD.finalPlace || 1 + DD.rivals.filter(r => r.z > DD.dist).length;
    DD.itemfx.tick(dt, {dist: DD.dist, d: DD.d, speed: DD.speed, position: position, rivals: DD.rivals});
  }
}
DD.update = function update(dt) {
  DD.clock += dt; if (!DD.world) return;
  if (DD.state === 'quiz') { DD.quizT += dt; DD.$('#quizbar i').style.transform = 'scaleX(' + Math.max(0, 1 - DD.quizT / DD.cur.quick) + ')'; if (DD.quizT > DD.cur.quick) DD.show('#quizbonus', false); return; }
  if (DD.state === 'menu' || DD.state === 'results' || DD.state === 'quizdone') { if (DD.vehicleV2 && DD.state !== 'quizdone') { DD.v2body = null; if (DD.drift) DD.drift.reset(); if (DD.itemfx) DD.itemfx.reset(); } return; }
  if (DD.state === 'intro') { if (DD.vehicleV2) { DD.v2body = null; if (DD.drift) DD.drift.reset(); if (DD.itemfx) DD.itemfx.reset(); } DD.introT += dt; if (DD.introT >= 3.3) DD.beginCount(); return; }
  if (DD.state === 'count') {
    if (DD.keys.drift && !DD.startPress) DD.startPress = DD.countT;
    const before = Math.ceil(DD.countT); DD.countT -= dt; const now = Math.ceil(DD.countT);
    if (now !== before && now > 0 && now <= 3) DD.beep(440, .08);
    DD.$('#count').textContent = DD.countT > 3 ? '' : Math.max(1, now);
    DD.live.lights.forEach((l, i) => l.material.color.set(DD.countT <= 3 - i ? '#ff3b3b' : '#33363f'));
    if (DD.countT <= 0) { DD.state = 'race'; DD.show('#count', false); DD.beep(880, .25); DD.live.lights.forEach(l => l.material.color.set('#3ddc8f')); if (DD.startPress && DD.startPress <= .5) { DD.addBoost(1.3); DD.banner('Rocket start'); setTimeout(() => DD.beep(1180, .2), 120); } else DD.banner('Go'); }
    return;
  }
  const racing = DD.state === 'race';
  if (racing) DD.raceT += dt; else DD.finT += dt;
  const prev = DD.dist;
  if (DD.vehicleV2) driveV2(dt, racing);
  else {
  DD.frame(DD.dist, DD.F0); const sp = DD.speed / DD.MAXS, steer = racing ? (DD.keys.right ? 1 : 0) - (DD.keys.left ? 1 : 0) : 0;
  /* drift: hop in (Shift/Z or trail-brake), hold a slide to charge mini-turbo, release to snap out. Boost is earned, not given. */
  const wantDrift = racing && DD.airT < 0 && sp > .38 && (DD.keys.drift || (DD.keys.brake && steer && sp > .5));
  if (wantDrift) { if (!DD.driftDir && steer) { DD.driftDir = steer; DD.driftT = 0; DD.hop = DD.HOP; DD.slip += steer * .22; if (DD.tutorial && DD.tutorial.on) DD.tutorial.noteDrift(); } }
  else if (DD.driftDir) {
    const driftTier = DD.driftT > 2.05 ? 3 : DD.driftT > 1.25 ? 2 : DD.driftT > .58 ? 1 : 0;
    if (driftTier && DD.tutorial && DD.tutorial.on) DD.tutorial.noteMini(driftTier);
    if (DD.driftT > 2.05) { DD.addBoost(1.45); DD.beep(1080, .14); DD.toast('Super mini-turbo', ''); }
    else if (DD.driftT > 1.25) { DD.addBoost(1.05); DD.beep(900, .12); }
    else if (DD.driftT > .58) { DD.addBoost(.48); DD.beep(760, .1); }
    DD.slip -= DD.driftDir * .35; DD.driftDir = 0; DD.driftT = 0;
  }
  if (DD.driftDir) {
    const was = DD.driftT, sliding = Math.abs(DD.d) < (DD.WALL - 1.6) / DD.HALF && (Math.abs(DD.F0.k) > .0035 || steer === DD.driftDir || (steer && steer !== DD.driftDir));
    if (sliding) DD.driftT += dt; else DD.driftT = Math.max(0, DD.driftT - dt * .35);
    if (was <= .58 && DD.driftT > .58) DD.beep(1040, .05, 'square');
    if (was <= 1.25 && DD.driftT > 1.25) DD.beep(1400, .07, 'square');
    if (was <= 2.05 && DD.driftT > 2.05) DD.beep(1680, .09, 'square');
  }
  const eff = (DD.driftDir ? DD.driftDir * .52 + steer * .62 : steer) * (DD.airT >= 0 ? .32 : 1);
  if (DD.airT >= 0) {
    DD.airT += dt;
    if (DD.keys.drift && !DD.trick && DD.airT < DD.AIR - .1) { DD.trick = true; DD.beep(1250, .07, 'square'); setTimeout(() => DD.beep(1560, .09, 'square'), 70); }
    if (DD.airT >= DD.AIR) {
      DD.airT = -1;
      if (racing) {
        if (DD.trick) { DD.addBoost(1.15); DD.toast('Trick landing', ''); DD.beep(520, .08, 'square'); for (let i = 0; i < 14; i++) { DD.worldPos(DD.dist - 1, DD.d + (Math.random() - .5) * .25, .3, DD.tmpP); DD.emit(DD.tmpP, (Math.random() - .5) * 9, 2 + Math.random() * 4, (Math.random() - .5) * 9, '#f3efe2', .6, .45, 8); } }
        else { DD.speed *= .97; DD.beep(400, .05); }
      }
    }
  }
  /* weight: steering bites slowly, unwinds faster; high speed understeers unless you drift */
  const bite = DD.driftDir ? 7.2 : (Math.abs(eff) < Math.abs(DD.steerV) ? 8.5 : 4.2);
  DD.steerV = DD.lerp(DD.steerV, eff, 1 - Math.exp(-dt * bite));
  const grip = DD.driftDir ? .52 : Math.max(.34, .9 - .42 * sp * sp);
  const yaw = DD.steerV * (DD.driftDir ? 1.08 : .68) * grip;
  const gOut = DD.F0.k * DD.speed * DD.speed * DD.GFORCE;
  const wantSlip = yaw * 1.15 - gOut + (DD.driftDir ? DD.driftDir * (.18 + .22 * Math.min(sp, 1)) : 0);
  const slipK = DD.airT >= 0 ? 1.6 : (DD.driftDir ? 3.4 : (DD.keys.brake ? 5.5 : 7.8));
  DD.slip = DD.lerp(DD.slip, wantSlip, 1 - Math.exp(-dt * slipK));
  if (DD.airT >= 0) DD.slip *= Math.exp(-dt * .8);
  DD.d += DD.slip * dt;
  const lim = (DD.WALL - 1.5) / DD.HALF;
  if (Math.abs(DD.d) > lim) {
    DD.d = Math.sign(DD.d) * lim; DD.slip *= .15;
    if (DD.speed > DD.MAXS * .4) {
      DD.speed -= DD.MAXS * (1.35 + .9 * sp) * dt;
      if (Math.random() < dt * 48) { DD.worldPos(DD.dist, DD.d + Math.sign(DD.d) * .1, .6, DD.tmpP); DD.emit(DD.tmpP, (Math.random() - .5) * 6, 3 + Math.random() * 4, (Math.random() - .5) * 6, '#ffd166', .5, .4, 14); }
    }
  }
  DD.stunT = Math.max(0, DD.stunT - dt); DD.boostT = Math.max(0, DD.boostT - dt); DD.hop = Math.max(0, DD.hop - dt);
  const cap = DD.MAXS * (DD.boostT > 0 ? 1.26 : 1);
  if (!racing) DD.speed = Math.max(DD.MAXS * .25, DD.speed - DD.MAXS * .4 * dt);
  else if (DD.keys.brake && DD.airT < 0) { DD.speed = Math.max(0, DD.speed - DD.MAXS * (1.55 + .35 * sp) * dt); DD.slip += steer * dt * 1.1; }
  else if (DD.speed > cap) DD.speed = Math.max(cap, DD.speed - DD.ACCEL * 1.35 * dt);
  else if (DD.stunT <= 0 && DD.airT < 0) {
    const load = 1 - Math.pow(Math.min(DD.speed / Math.max(cap, 1), 1), 2.15);
    DD.speed = Math.min(cap, DD.speed + DD.ACCEL * (DD.boostT > 0 ? 1.85 : 1) * (.38 + .62 * load) * dt);
    if (DD.driftDir) DD.speed -= DD.MAXS * .12 * dt;
  } else if (DD.airT >= 0) DD.speed = Math.max(DD.speed * (1 - dt * .08), DD.speed - DD.ACCEL * .15 * dt);
  DD.dist += DD.speed * dt;
  }

  DD.rivals.forEach(r => {
    if (DD.mpRace && r.netId) {
      const g = window.DDMP && window.DDMP.ghosts && window.DDMP.ghosts()[r.netId];
      if (g) { r.z = g.dist; r.off = g.d; r.speed = g.speed; }
      if (!r.done && r.z >= DD.finishS()) r.done = DD.raceT || 0.001;
      return;
    }
    r.boostT = Math.max(0, r.boostT - dt); r.slowT = Math.max(0, r.slowT - dt); r.spinT = Math.max(0, r.spinT - dt);
    const gap = (r.z - DD.dist) / DD.S.len, rubber = DD.clamp(1 - gap * .8, .94, 1.06);
    const straight = r.slot === 3 ? (Math.abs(r.kA || 0) < .003 ? 1.02 : .985) : 1, pace = r.tutPace ? DD.MAXS * r.tutPace : DD.MAXS * r.k * DD.RB[DD.ccNow] * rubber * straight, target = pace * (r.slowT > 0 ? .5 : r.boostT > 0 ? 1.24 : 1) * (r.done ? .6 : 1);
    r.speed += Math.sign(target - r.speed) * Math.min(Math.abs(target - r.speed), DD.ACCEL * 1.1 * dt);
    r.z += r.speed * dt;
    { DD.frame(r.z + 28, DD.F2); r.kA = DD.F2.k; const style = r.slot; let tgt = DD.LANES[r.lane] * .55 + DD.clamp(DD.F2.k * (style === 0 ? 70 : style === 2 ? 30 : 48), -.5, .5);
      if (style === 1 && DD.live.pads.length) { const pd = DD.live.pads.find(p => { const ds = ((p.s - r.z) % DD.S.len + DD.S.len) % DD.S.len; return ds < 70; }); if (pd) tgt = pd.d; }
      if (Math.abs(r.z - DD.dist) < 9 && Math.abs(r.off - DD.d) * DD.HALF < 3.4) tgt += (r.off >= DD.d ? 1 : -1) * .35;
      tgt = DD.clamp(tgt, -.72, .72); r.off += Math.sign(tgt - r.off) * Math.min(Math.abs(tgt - r.off), dt * .55); r.steer = DD.lerp(r.steer || 0, DD.clamp((tgt - r.off) * 6, -1, 1), 1 - Math.exp(-dt * 6)); }
    if (r.next < DD.GPL * DD.LAPS && r.z >= DD.gateS(r.next)) { if (Math.random() < r.acc) { r.boostT = 2.2 + (r.slot === 4 && Math.random() < .3 ? 1.2 : 0); if (racing && Math.random() < .3) DD.rivalObjection(r); } else r.slowT = .6; r.next++; r.lane = Math.floor(Math.random() * 3); }
    if (!r.done && r.z >= DD.finishS()) r.done = DD.raceT || .001;
    if (racing && Math.abs(r.z - DD.dist) < 3.8 && Math.abs(r.off - DD.d) * DD.HALF < 2.5) { const bump = (DD.d < r.off ? -1 : 1); DD.d += bump * dt * .9; DD.slip += bump * .85; if (r.z > DD.dist && DD.speed > r.speed) DD.speed = r.speed * .96; }
  });
  if (DD.vehicleV2 && DD.v2body && DD.contact) {
    DD.frame(DD.dist, DD.F0);
    const along = DD.v2body.vx * DD.F0.t.x + DD.v2body.vz * DD.F0.t.z;
    const lat = DD.v2body.vx * DD.F0.r.x + DD.v2body.vz * DD.F0.r.z;
    const player = {dist: DD.dist, d: DD.d, speed: along, slip: lat / DD.HALF, heading: -DD.v2yaw};
    DD.contact.race(player, DD.rivals, {half: DD.HALF, loop: DD.S.len});
    DD.v2body.vx = DD.F0.t.x * player.speed + DD.F0.r.x * player.slip * DD.HALF;
    DD.v2body.vz = DD.F0.t.z * player.speed + DD.F0.r.z * player.slip * DD.HALF;
    DD.speed = DD.vehicleV2.speed(DD.v2body);
    DD.rivals.forEach(r => { if (r.vl) r.off += r.vl / DD.HALF * dt; });
  }

  if (DD.incomingT > 0) { DD.incomingT -= dt; if (DD.incomingT <= 0 && racing) { const i = DD.items.indexOf('Objection'); if (i >= 0) { DD.items.splice(i, 1); DD.toast('Overruled', 'Your Objection blocked ' + DD.incomingFrom); DD.beep(880, .12); DD.hud(true); } else { DD.spinP = .9; DD.speed *= .55; DD.boostT = 0; DD.toast('Sustained', DD.incomingFrom + ' spun you out'); DD.beep(200, .25, 'sawtooth'); } } }
  DD.spinP = Math.max(0, DD.spinP - dt);
  if (racing) {
    const lead = DD.rivals.find(r => r.z - DD.dist > 5 && r.z - DD.dist < 22 && Math.abs(r.off - DD.d) * DD.HALF < 2.4); DD.slipT = lead && DD.boostT <= 0 ? DD.slipT + dt : Math.max(0, DD.slipT - dt * 2);
    if (DD.slipT > 1.45) { DD.slipT = 0; DD.addBoost(.85); DD.toast('Slipstream', ''); DD.beep(700, .08); }
    if (DD.tutorial && DD.tutorial.on) { if (DD.tutorial.tryBox) DD.tutorial.tryBox(prev); }
    else if (DD.gateIdx < DD.GPL * DD.LAPS && DD.dist >= DD.gateS(DD.gateIdx)) {
      const row = DD.live.boxes[DD.gateIdx % DD.GPL]; let hit = 0; DD.LANES.forEach((l, i) => { if (Math.abs(l - DD.d) < Math.abs(DD.LANES[hit] - DD.d)) hit = i; }); DD.gateIdx++;
      { row.hideT = 2.5; const p = row.m[hit].position; for (let i = 0; i < 46; i++) DD.emit(p, (Math.random() - .5) * 16, Math.random() * 14, (Math.random() - .5) * 16, Math.random() < .6 ? '#f6c433' : '#ffffff', .6 + Math.random() * .5, .9, 20); DD.askQuestion(); }
    }
    for (const b of DD.live.bagels) { const ds = ((DD.dist - b.s) % DD.S.len + DD.S.len) % DD.S.len; if (b.gone) { if (ds > 120 && ds < DD.S.len - 60) b.gone = false; } else if (((b.s - prev) % DD.S.len + DD.S.len) % DD.S.len <= DD.dist - prev + 3.2 && Math.abs(b.d - DD.d) * DD.HALF < 4) { b.gone = true; DD.bagels++; DD.beep(880 + DD.bagels * 90, .07, 'square'); for (let i = 0; i < 8; i++) DD.emit(b.m.position, (Math.random() - .5) * 8, 3 + Math.random() * 5, (Math.random() - .5) * 8, '#ffe2a0', .45, .5, 14); if (DD.bagels >= 5) { DD.bagels = 0; DD.addBoost(1.2); DD.banner('Bagel boost'); } } }
    if (DD.dist >= DD.jumpS(DD.jumpIdx)) { DD.jumpIdx++; if (DD.speed > DD.MAXS * .45) { DD.airT = 0; DD.trick = false; DD.keys.drift = false; DD.beep(640, .12); setTimeout(() => DD.beep(960, .16), 90); } }
    if (DD.dist >= DD.padS(DD.padIdx)) { const p = DD.live.pads[DD.padIdx % DD.live.pads.length]; DD.padIdx++; if (Math.abs(p.d - DD.d) * DD.HALF < 3.6) { DD.addBoost(1.0); DD.beep(820, .1); } }
    const lap = Math.min(DD.LAPS, Math.floor(Math.max(0, DD.dist) / DD.S.len) + 1);
    if (DD.tutorial && DD.tutorial.on) { if (DD.tutorial.tick) DD.tutorial.tick(dt); if (DD.tutorial.noteProgress) DD.tutorial.noteProgress(prev); }
    else {
    if (lap !== DD.lastLap) { DD.lastLap = lap; DD.banner(lap === DD.LAPS ? 'Final lap' : 'Lap ' + lap); DD.beep(700, .12); if (lap === DD.LAPS) DD.Music.faster(); }
    if (DD.state === 'race' && DD.dist >= DD.finishS()) DD.finish();
    }
  } else if (Math.random() < dt * 60) { DD.worldPos(DD.dist + 10, (Math.random() - .5) * 2, 12 + Math.random() * 6, DD.tmpP); DD.emit(DD.tmpP, (Math.random() - .5) * 8, -2, (Math.random() - .5) * 8, ['#f6c433', '#e2532d', '#3ddc8f', '#3d8bfd', '#ffffff'][Math.random() * 5 | 0], .7, 3, 6); }

  /* trail effects */
  if (DD.driftDir) for (const s of [-1, 1]) if (Math.random() < dt * 50) { DD.worldPos(DD.dist - 1.6, DD.d + s * 1.2 / DD.HALF, .3, DD.tmpP); DD.emit(DD.tmpP, (Math.random() - .5) * 4, 2 + Math.random() * 3, (Math.random() - .5) * 4, DD.driftT > 2.05 ? '#c77dff' : DD.driftT > 1.25 ? '#ff8a3d' : DD.driftT > .58 ? '#39e5ff' : '#f3efe2', DD.driftT > .58 ? .7 : .4, .35, 9); }
  if (DD.boostT > 0 && Math.random() < dt * 40) { DD.worldPos(DD.dist - 3.2, DD.d, .9, DD.tmpP); const trail = DD.live.player && DD.live.player.trail; DD.emit(DD.tmpP, (Math.random() - .5) * 2, Math.random() * 2, (Math.random() - .5) * 2, trail || (Math.random() < .5 ? '#ffd166' : '#ff7a1a'), 1, .35, 0, -2); }
  DD.Music.engine(Math.min(1.3, DD.speed / DD.MAXS), racing && DD.state === 'race');
  DD.hud(false);
}
DD.worldPos = function worldPos(s, dd, h, out) { DD.frame(s, DD.F2); return out.copy(DD.F2.p).addScaledVector(DD.F2.r, dd * DD.HALF).setY(DD.F2.p.y + h); }
DD.camP = new DD.T.Vector3(), DD.camL = new DD.T.Vector3(), DD.wantP = new DD.T.Vector3(), DD.wantL = new DD.T.Vector3();
DD.fov = 62, DD.camLat = 0, DD.camOrb = 0, DD.camBack = 8.6;
DD.placeAll = function placeAll(dt) {
  const base = DD.camera.aspect < 1 ? 78 : 62;
  if (DD.state === 'intro') {
    const seg = Math.min(2, Math.floor(DD.introT / 1.1)), spots = [DD.S.jumps[0] - 90, DD.S.tunnel ? DD.S.tunnel[0] - 80 : DD.S.len * .5, DD.S.jumps[DD.S.jumps.length - 1] - 150], s = spots[seg] + (DD.introT - seg * 1.1) * 75;
    DD.frame(s, DD.F1); DD.camP.copy(DD.F1.p).addScaledVector(DD.F1.r, seg % 2 ? -19 : 19).setY(DD.F1.p.y + 11 + seg * 3); DD.frame(s + 70, DD.F1); DD.camL.copy(DD.F1.p).setY(DD.F1.p.y + 3);
    DD.live.player.g.visible = false; DD.live.karts.forEach(k => k.g.visible = false); DD.camInit = true; DD.fov = base + 6;
  } else if (DD.state === 'menu' || DD.state === 'results') {
    const s = DD.clock * 26; DD.frame(s, DD.F1); DD.wantP.copy(DD.F1.p).addScaledVector(DD.F1.r, 26).setY(DD.F1.p.y + 24 + Math.sin(DD.clock * .2) * 6); DD.frame(s + 70, DD.F1); DD.wantL.copy(DD.F1.p).setY(DD.F1.p.y + 6);
    DD.live.player.g.visible = false; DD.live.karts.forEach(k => k.g.visible = false);
    DD.camP.lerp(DD.wantP, DD.camInit ? 1 - Math.exp(-dt * 2) : 1); DD.camL.lerp(DD.wantL, DD.camInit ? 1 - Math.exp(-dt * 2) : 1); DD.camInit = true; DD.fov = DD.lerp(DD.fov, base, .05);
  } else {
    const sp = DD.speed / DD.MAXS, pk = DD.live.player; pk.g.visible = true;
    const air = DD.airT >= 0 ? DD.airT / DD.AIR : 0, yaw = DD.vehicleV2 && DD.v2body ? DD.v2yaw : DD.steerV * .16 + DD.driftDir * .38 + DD.clamp(DD.slip, -1.4, 1.4) * .26 + (air ? air * air * (3 - 2 * air) * Math.PI * (DD.trick ? 4 : 2) : 0) + (DD.spinP > 0 ? (1 - DD.spinP / .9) * Math.PI * 4 : 0), lift = (DD.hop > 0 ? Math.sin((1 - DD.hop / DD.HOP) * Math.PI) * .35 : 0) + (air ? Math.sin(air * Math.PI) * 4.6 : 0);
    const blink = DD.stunT > 0 && Math.floor(DD.clock * 14) % 2; pk.body.visible = !blink;
    DD.placeKart(pk, DD.dist, DD.d, yaw, -DD.steerV * .05 - DD.driftDir * .08 - DD.clamp(DD.slip, -1.2, 1.2) * .11, lift + (DD.speed > 1 ? Math.sin(DD.clock * 38) * .015 : 0) + (DD.state === 'finish' && DD.finalPlace <= 3 ? Math.abs(Math.sin(DD.finT * 7)) * .9 : 0));
    pk.wheels.forEach(w => w.g.rotation.x += DD.speed * dt / w.r); pk.pivots.forEach(p => p.rotation.y = -DD.steerV * .4); pk.head.rotation.y = -DD.steerV * .45; pk.head.rotation.z = DD.steerV * .12; if (pk.g.userData.tassel) pk.g.userData.tassel.rotation.z = Math.sin(DD.clock * 9) * .25 * sp + DD.steerV * .5; if (pk.g.userData.scarf) { pk.g.userData.scarf.rotation.x = -.15 - Math.min(1.2, sp) * .28 + Math.sin(DD.clock * 16) * .06 * sp; pk.g.userData.scarf.rotation.y = DD.steerV * .4; }
    pk.flames.forEach(f => { f.visible = DD.boostT > 0; f.scale.set(1, .7 + Math.random() * .7, 1); });
    if (DD.ghost && DD.ghost.tick) DD.ghost.tick(dt);
    if (DD.live.ghost) { const gp = DD.ghost && DD.ghost.pose && DD.ghost.pose(); if (gp && DD.state === 'race') { DD.live.ghost.g.visible = true; DD.placeKart(DD.live.ghost, gp.dist, gp.d, 0, 0, 0); } else DD.live.ghost.g.visible = false; }
    DD.rivals.forEach(r => { const k = r.kart; k.g.visible = true; DD.placeKart(k, r.z, r.off, r.spinT > 0 ? (1.1 - r.spinT) / 1.1 * Math.PI * 4 : 0, 0, (r.spinT > 0 ? Math.sin(r.spinT * 3) * .4 + .3 : 0) + DD.jumpLift(r.z)); k.wheels.forEach(w => w.g.rotation.x += r.speed * dt / w.r); k.head.rotation.y = -(r.steer || 0) * .5 + Math.sin(DD.clock * 1.3 + r.k * 40) * .12; k.pivots.forEach(pv => pv.rotation.y = -(r.steer || 0) * .4); k.body.rotation.z = -(r.steer || 0) * .06; k.flames.forEach(f => { f.visible = r.boostT > 0; f.scale.set(1, .7 + Math.random() * .7, 1); }); k.shout.visible = r.spinT > 0; k.tag.visible = false; }); { const near = DD.rivals.filter(r => r.z - DD.dist > 10 && r.z - DD.dist < 60 && r.spinT <= 0).sort((a, b) => a.z - b.z)[0]; if (near && DD.state === 'race') near.kart.tag.visible = true; }
    const kp = pk.g.position;
    if (DD.state === 'count') { const p = DD.clamp((4.2 - DD.countT) / 3.6, 0, 1), e = p * p * (3 - 2 * p), ang = DD.lerp(2.6, 0, e), rad = DD.lerp(15, DD.camera.aspect < 1 ? 12.5 : 10.4, e); DD.frame(DD.dist, DD.F1); DD.wantP.copy(kp).addScaledVector(DD.F1.t, -Math.cos(ang) * rad).addScaledVector(DD.F1.r, Math.sin(ang) * rad).setY(kp.y + DD.lerp(2.2, 4.4, e)); DD.wantL.copy(kp).addScaledVector(DD.F1.t, DD.lerp(0, 12, e)).setY(kp.y + DD.lerp(1.4, 1.8, e)); DD.camP.copy(DD.wantP); DD.camL.copy(DD.wantL); DD.camInit = true; DD.camLat = DD.d * DD.HALF * .9; DD.camOrb = 0; DD.camBack = DD.camera.aspect < 1 ? 12.5 : 10.4; DD.fov = base; }
    else if (DD.state === 'finish') { const ang = Math.PI + DD.finT * .9, rad = DD.lerp(DD.camBack, 13, Math.min(1, DD.finT)); DD.frame(DD.dist, DD.F1); DD.wantP.copy(kp).addScaledVector(DD.F1.t, Math.cos(ang) * rad).addScaledVector(DD.F1.r, Math.sin(ang) * rad).setY(kp.y + 4.2); DD.wantL.copy(kp).setY(kp.y + 1.5); DD.camP.copy(DD.wantP); DD.camL.copy(DD.wantL); DD.fov = DD.lerp(DD.fov, base - 6, .05); }
    else {
      const back = (DD.camera.aspect < 1 ? 12.5 : 10.4) + (DD.boostT > 0 ? .8 : 0), orbit = 0;
      DD.camLat = DD.lerp(DD.camLat, DD.d * DD.HALF * .9 - DD.driftDir * 1.2 - DD.clamp(DD.slip, -1, 1) * 1.4, 1 - Math.exp(-dt * 3.4)); DD.camOrb = DD.lerp(DD.camOrb, orbit, 1 - Math.exp(-dt * 3)); DD.camBack = DD.lerp(DD.camBack, back, 1 - Math.exp(-dt * 4));
      DD.frame(DD.dist - DD.camBack, DD.F1); DD.camP.copy(DD.F1.p).addScaledVector(DD.F1.r, DD.camLat + DD.camOrb * 9).setY(DD.F1.p.y + 4.5 + DD.camOrb * DD.camOrb * 3);
      DD.frame(DD.dist + 16 + (DD.ccNow - 50) * .05, DD.F1); DD.camL.copy(DD.F1.p).addScaledVector(DD.F1.r, DD.lerp(DD.camLat, DD.d * DD.HALF, .5)).setY(DD.F1.p.y + 1.9); DD.camInit = true;
      DD.fov = DD.lerp(DD.fov, base + Math.min(sp, 1) * (5 + DD.ccNow * .035) + (DD.boostT > 0 ? 6 : 0), 1 - Math.exp(-dt * 4));
    }
  }
  DD.camera.position.copy(DD.camP); if (DD.boostT > 0 && DD.state === 'race' && !DD.REDUCE) { DD.camera.position.x += (Math.random() - .5) * .04; DD.camera.position.y += (Math.random() - .5) * .04; }
  DD.camera.up.set(0, 1, 0); DD.camera.lookAt(DD.camL); if (DD.state === 'race') DD.camera.rotateZ(-DD.steerV * .01 - DD.driftDir * .018 - DD.clamp(DD.slip, -1.2, 1.2) * .02);
  if (Math.abs(DD.camera.fov - DD.fov) > .05) { DD.camera.fov = DD.fov; DD.camera.updateProjectionMatrix(); }
  DD.live.sky.position.copy(DD.camP); if (DD.live.stars) DD.live.stars.position.copy(DD.camP);
  DD.live.sun.target.position.copy(DD.camL); DD.live.sun.position.copy(DD.camL).addScaledVector(DD.live.sunDir, 220);
  DD.live.fill.position.copy(DD.camP); DD.live.fill.target.position.copy(DD.camL);
  if (DD.live.head) { const kp = DD.live.player.g.position; DD.frame(DD.dist + 2, DD.F1); DD.live.head.position.copy(kp).setY(kp.y + 1.6); DD.frame(DD.dist + 30, DD.F1); DD.live.head.target.position.copy(DD.F1.p).addScaledVector(DD.F1.r, DD.d * DD.HALF); DD.live.head.visible = DD.live.player.g.visible; }
  DD.pMat.uniforms.scale.value = DD.H * DD.renderer.getPixelRatio() * .9;
}
DD.overlay = function overlay() {
  const w = DD.fx.width, h = DD.fx.height, k = w / DD.W; DD.fxc.clearRect(0, 0, w, h);
  if (DD.state === 'menu' || DD.state === 'results') return;
  if (DD.boostT > 0 && DD.state === 'race' && !DD.REDUCE) { DD.fxc.strokeStyle = 'rgba(255,255,255,.4)'; DD.fxc.lineWidth = 2 * k; for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, r1 = Math.min(w, h) * (.36 + Math.random() * .2), r2 = r1 + 90 * k; DD.fxc.beginPath(); DD.fxc.moveTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1 * .8); DD.fxc.lineTo(w / 2 + Math.cos(a) * r2, h / 2 + Math.sin(a) * r2 * .8); DD.fxc.stroke(); } }
  const size = (DD.COARSE ? 92 : 150) * k, pad = 14 * k, ox = DD.COARSE ? pad : w - size - pad, oy = DD.COARSE ? 96 * k : h - size - pad - (DD.COARSE ? 0 : 46 * k);
  const sc = size / Math.max(DD.S.maxX - DD.S.minX, DD.S.maxZ - DD.S.minZ), mx = p => ox + size / 2 + (p.x - (DD.S.minX + DD.S.maxX) / 2) * sc, my = p => oy + size / 2 + (p.z - (DD.S.minZ + DD.S.maxZ) / 2) * sc;
  DD.fxc.lineJoin = 'round'; DD.fxc.beginPath(); for (let i = 0; i <= DD.NS; i += 10) { const p = DD.S.P[i % DD.NS]; i ? DD.fxc.lineTo(mx(p), my(p)) : DD.fxc.moveTo(mx(p), my(p)); } DD.fxc.closePath();
  DD.fxc.strokeStyle = 'rgba(23,25,30,.85)'; DD.fxc.lineWidth = 9 * k; DD.fxc.stroke(); DD.fxc.strokeStyle = '#f3efe2'; DD.fxc.lineWidth = 3.5 * k; DD.fxc.stroke();
  DD.live.boxes.forEach(b => { DD.frame(b.s, DD.F2); DD.fxc.fillStyle = '#f6c433'; DD.fxc.fillRect(mx(DD.F2.p) - 3 * k, my(DD.F2.p) - 3 * k, 6 * k, 6 * k); });
  DD.rivals.forEach(r => { DD.frame(r.z, DD.F2); DD.fxc.fillStyle = r.color; DD.fxc.beginPath(); DD.fxc.arc(mx(DD.F2.p), my(DD.F2.p), 4 * k, 0, 7); DD.fxc.fill(); });
  DD.frame(DD.dist, DD.F2); DD.fxc.fillStyle = '#f6c433'; DD.fxc.strokeStyle = '#17191e'; DD.fxc.lineWidth = 2 * k; DD.fxc.beginPath(); DD.fxc.arc(mx(DD.F2.p), my(DD.F2.p), 6 * k, 0, 7); DD.fxc.fill(); DD.fxc.stroke();
}
}

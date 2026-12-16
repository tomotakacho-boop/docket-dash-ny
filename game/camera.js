/* Docket Dash chase camera and race FX (owner: vehicle/camera).
   Contract: window.DD.camera. three.js r128, plain script, no bundler.
   The engine keeps its PerspectiveCamera, UnrealBloomPass, and #fx canvas.
   This module does not patch game.js. Wire it like this:

     DD.camera.attach({camera, bloom, reduced: REDUCE});
     DD.camera.reset();                                    // race start
     DD.camera.bloomBase(strength, radius, threshold);     // track theme
     DD.camera.hit(amount, side);                          // wall or rival hit
     DD.camera.update(dt, {state, speed, maxSpeed, cc, boost, drift, slip,
       steer, dist, lateral, half, sample});               // sample(s, out) fills out.p, out.t, out.r
     DD.camera.speedLines(ctx, width, height, scale);      // after clearRect, before the minimap

   update() places the camera only in race, quiz, and quizdone (or when chase:true).
   Other states leave a cinematic camera alone and let boost glow fall off.
   prefers-reduced-motion skips hit shake, boost jitter, and speed lines. */
(function () {
  'use strict';

  /* Tunables. Distances match the chase rig already used in the race loop. */
  var CAM = {
    fovPortrait: 78,
    fovLandscape: 62,
    fovSpeed: 5,
    fovPerCc: 0.035,
    fovBoost: 6,
    fovOver: 8,
    fovEase: 4,
    fovEaseReduced: 1.6,
    backLandscape: 10.4,
    backPortrait: 12.5,
    backBoost: 0.8,
    backEase: 4,
    latEase: 3.4,
    orbEase: 3,
    eye: 4.5,
    lookAhead: 16,
    lookAheadPerCc: 0.05,
    lookY: 1.9,
    chaseEase: 12,
    chaseSpeedLag: 0.35,
    lookEase: 1.6,
    latDrift: 1.2,
    latSlip: 1.4,
    rollSteer: 0.01,
    rollDrift: 0.018,
    rollSlip: 0.02,
    shakeDecay: 7.5,
    shakeKickDecay: 6,
    shakePos: 0.55,
    shakeCap: 1.8,
    boostJitter: 0.04,
    glowAdd: 0.38,
    glowPulse: 0.06,
    glowRadius: 0.18,
    glowEaseIn: 6,
    glowEaseOut: 3,
    lineMinSp: 0.42,
    lineMax: 36
  };

  var CHASE = { race: 1, quiz: 1, quizdone: 1 };

  var camera = null;
  var bloom = null;
  var reduced = false;
  var baseBloom = { strength: 0.5, radius: 0.6, threshold: 0.8 };
  var inited = false;
  var fov = 62;
  var lat = 0;
  var back = CAM.backLandscape;
  var orb = 0;
  var shake = 0;
  var shakeX = 0;
  var shakeY = 0;
  var shakeZ = 0;
  var glow = 0;
  var time = 0;
  var spawnAcc = 0;
  var lines = [];
  var pace = { sp: 0, boost: 0 };
  var camP = null;
  var camL = null;
  var idealP = null;
  var idealL = null;
  var frA = null;
  var frB = null;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function damp(cur, goal, k, dt) { return cur + (goal - cur) * (1 - Math.exp(-k * dt)); }
  function dampVec(cur, goal, k, dt) {
    var a = 1 - Math.exp(-k * dt);
    cur.x += (goal.x - cur.x) * a;
    cur.y += (goal.y - cur.y) * a;
    cur.z += (goal.z - cur.z) * a;
  }
  function num(v, fallback) {
    v = +v;
    return v === v ? v : fallback;
  }
  function stepDt(dt) {
    dt = +dt;
    if (!(dt > 0)) return 0;
    return dt > 0.05 ? 0.05 : dt;
  }
  function mediaReduced() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }
  function three() {
    return window.THREE || null;
  }
  function ensureVecs() {
    var lib = three();
    if (!lib || !lib.Vector3) return false;
    if (camP) return true;
    var V = lib.Vector3;
    camP = new V();
    camL = new V();
    idealP = new V();
    idealL = new V();
    frA = { p: new V(), t: new V(), r: new V(), k: 0 };
    frB = { p: new V(), t: new V(), r: new V(), k: 0 };
    return true;
  }

  function attach(opts) {
    opts = opts || {};
    if (opts.camera) camera = opts.camera;
    if (opts.bloom !== undefined) bloom = opts.bloom || null;
    if (opts.reduced != null) reduced = !!opts.reduced;
    else reduced = mediaReduced();
    if (bloom) {
      if (bloom.strength != null) baseBloom.strength = bloom.strength;
      if (bloom.radius != null) baseBloom.radius = bloom.radius;
      if (bloom.threshold != null) baseBloom.threshold = bloom.threshold;
    }
    if (camera) fov = camera.fov;
    ensureVecs();
    return api;
  }

  function bloomBase(strength, radius, threshold) {
    if (strength != null && strength === strength) baseBloom.strength = +strength;
    if (radius != null && radius === radius) baseBloom.radius = +radius;
    if (threshold != null && threshold === threshold) baseBloom.threshold = +threshold;
    return api;
  }

  function reset() {
    inited = false;
    shake = 0;
    shakeX = 0;
    shakeY = 0;
    shakeZ = 0;
    glow = 0;
    spawnAcc = 0;
    lines.length = 0;
    pace.sp = 0;
    pace.boost = 0;
    lat = 0;
    orb = 0;
    back = CAM.backLandscape;
    if (camera) fov = camera.fov;
    applyBloom();
    return api;
  }

  function setReduced(on) {
    reduced = !!on;
    if (reduced) {
      shake = 0;
      shakeX = 0;
      shakeY = 0;
      shakeZ = 0;
      lines.length = 0;
      spawnAcc = 0;
    }
    return api;
  }

  /* amount is 0..2. dir is a lateral sign, or {x,y,z} world kick. */
  function hit(amount, dir) {
    if (reduced) return api;
    amount = clamp(num(amount, 1), 0, 2);
    if (!(amount > 0)) return api;
    shake = Math.min(CAM.shakeCap, shake + amount);
    if (typeof dir === 'number' && dir === dir) {
      shakeX += dir * amount;
      shakeY += amount * 0.25;
    } else if (dir && typeof dir === 'object') {
      shakeX += num(dir.x, 0) * amount;
      shakeY += num(dir.y, 0) * amount;
      shakeZ += num(dir.z, 0) * amount;
    } else {
      shakeY += amount * 0.35;
    }
    return api;
  }

  function applyBloom() {
    if (!bloom) return;
    var add = 0;
    if (glow > 0) {
      if (reduced) add = glow * 0.12;
      else add = glow * (CAM.glowAdd + CAM.glowPulse * Math.sin(time * 16));
    }
    bloom.strength = baseBloom.strength + add;
    bloom.radius = baseBloom.radius + (reduced ? 0 : glow * CAM.glowRadius);
  }

  function tickLines(dt, sp, boosting) {
    var i, L;
    for (i = lines.length - 1; i >= 0; i--) {
      L = lines[i];
      L.life += dt;
      L.u += L.v * dt;
      if (L.life >= L.max || L.u > 0.96) lines.splice(i, 1);
    }
    if (reduced || !(sp > CAM.lineMinSp)) {
      spawnAcc = 0;
      return;
    }
    var density = clamp((sp - CAM.lineMinSp) / (1 - CAM.lineMinSp), 0, 1);
    if (sp > 1) density = Math.min(1.35, density + (sp - 1) * 0.8);
    if (boosting) density = Math.min(1.6, density + 0.5);
    spawnAcc += density * 48 * dt;
    while (spawnAcc >= 1 && lines.length < CAM.lineMax) {
      spawnAcc -= 1;
      lines.push({
        a: Math.random() * 6.283185307179586,
        u: 0.2 + Math.random() * 0.16,
        len: 0.06 + Math.random() * 0.1 + density * 0.08,
        v: 0.4 + Math.random() * 0.55 + density * 0.5,
        life: 0,
        max: 0.22 + Math.random() * 0.22,
        warm: boosting ? 0.65 + Math.random() * 0.35 : Math.random() * 0.18
      });
    }
    if (lines.length >= CAM.lineMax) spawnAcc = Math.min(spawnAcc, 2);
  }

  function place(dt, s, sp, boosting, portrait) {
    var half = num(s.half, 13);
    if (!(half > 0)) half = 13;
    var lateral = num(s.lateral, 0);
    var drift = num(s.drift, 0);
    var slip = num(s.slip, 0);
    var steer = num(s.steer, 0);
    var dist = num(s.dist, 0);
    var cc = num(s.cc, 100);
    var heavy = 1 + Math.min(1.2, Math.abs(slip));
    var backTarget = (portrait ? CAM.backPortrait : CAM.backLandscape) + (boosting ? CAM.backBoost : 0);
    var latTarget = lateral * half * 0.9 - drift * CAM.latDrift - clamp(slip, -1, 1) * CAM.latSlip;
    var orbTarget = num(s.orbit, 0);
    var snap = !!s.snap || !inited;

    if (snap) {
      back = backTarget;
      lat = latTarget;
      orb = orbTarget;
    } else {
      back = damp(back, backTarget, CAM.backEase, dt);
      lat = damp(lat, latTarget, CAM.latEase / heavy, dt);
      orb = damp(orb, orbTarget, CAM.orbEase, dt);
    }

    s.sample(dist - back, frA);
    idealP.copy(frA.p).addScaledVector(frA.r, lat + orb * 9);
    idealP.y = frA.p.y + CAM.eye + orb * orb * 3;

    var ahead = CAM.lookAhead + (cc - 50) * CAM.lookAheadPerCc;
    s.sample(dist + ahead, frB);
    var lookLat = lat + (lateral * half - lat) * 0.5;
    idealL.copy(frB.p).addScaledVector(frB.r, lookLat);
    idealL.y = frB.p.y + CAM.lookY;

    var kChase = CAM.chaseEase / (1 + Math.min(1, sp) * CAM.chaseSpeedLag);
    if (snap) {
      camP.copy(idealP);
      camL.copy(idealL);
      inited = true;
    } else {
      dampVec(camP, idealP, kChase, dt);
      dampVec(camL, idealL, kChase * CAM.lookEase, dt);
    }

    camera.position.copy(camP);
    if (!reduced && boosting && shake < 0.15) {
      camera.position.x += (Math.random() - 0.5) * CAM.boostJitter;
      camera.position.y += (Math.random() - 0.5) * CAM.boostJitter;
    }
    if (!reduced && shake > 0.004) {
      var mag = shake * CAM.shakePos;
      camera.position.x += (Math.random() - 0.5) * mag + shakeX * 0.12;
      camera.position.y += (Math.random() - 0.5) * mag * 0.65 + shakeY * 0.08;
      camera.position.z += (Math.random() - 0.5) * mag + shakeZ * 0.12;
    }

    var roll = -steer * CAM.rollSteer - drift * CAM.rollDrift - clamp(slip, -1.2, 1.2) * CAM.rollSlip;
    if (!reduced && shake > 0.004) roll += (Math.random() - 0.5) * shake * 0.03;
    camera.up.set(0, 1, 0);
    camera.lookAt(camL);
    camera.rotateZ(roll);
  }

  function update(dt, s) {
    s = s || {};
    dt = stepDt(dt);
    time += dt;
    var out = { placed: false, fov: fov, shake: shake, glow: glow, lines: lines.length };
    if (!camera || !ensureVecs()) return out;

    var state = s.state || 'race';
    var chasing = s.chase === true || (s.chase !== false && !!CHASE[state]);
    var speed = num(s.speed, 0);
    var maxSpeed = num(s.maxSpeed, 76);
    if (!(maxSpeed > 0)) maxSpeed = 76;
    var sp = clamp(speed / maxSpeed, 0, 1.5);
    var boosting = s.boost === true || num(s.boost, 0) > 0;
    var useSp = chasing ? sp : 0;
    var useBoost = chasing && boosting;
    pace.sp = useSp;
    pace.boost = useBoost ? 1 : 0;

    shake *= Math.exp(-dt * CAM.shakeDecay);
    var kick = Math.exp(-dt * CAM.shakeKickDecay);
    shakeX *= kick;
    shakeY *= kick;
    shakeZ *= kick;
    if (shake < 0.0008) shake = 0;

    glow = damp(glow, useBoost ? 1 : 0, useBoost ? CAM.glowEaseIn : CAM.glowEaseOut, dt);
    if (glow < 0.001) glow = 0;
    applyBloom();
    tickLines(dt, useSp, useBoost);

    if (chasing && typeof s.sample === 'function') {
      var portrait = camera.aspect < 1;
      var base = portrait ? CAM.fovPortrait : CAM.fovLandscape;
      var target = base + Math.min(sp, 1) * (CAM.fovSpeed + num(s.cc, 100) * CAM.fovPerCc) + (useBoost ? CAM.fovBoost : 0);
      if (sp > 1) target += (sp - 1) * CAM.fovOver;
      var snap = !!s.snap || !inited;
      fov = snap ? target : damp(fov, target, reduced ? CAM.fovEaseReduced : CAM.fovEase, dt);
      place(dt, s, sp, useBoost, portrait);
      if (Math.abs(camera.fov - fov) > 0.05) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      out.placed = true;
    }

    out.fov = fov;
    out.shake = shake;
    out.glow = glow;
    out.lines = lines.length;
    return out;
  }

  /* Paint boost wash and speed streaks. Does not clear the canvas. */
  function speedLines(ctx, w, h, k) {
    if (!ctx || !(w > 0) || !(h > 0)) return 0;
    k = k > 0 ? k : 1;
    var drawn = 0;
    if (!reduced && glow > 0.03) {
      var cx = w * 0.5;
      var cy = h * 0.58;
      var inner = Math.min(w, h) * 0.04;
      var outer = Math.min(w, h) * 0.62;
      var g = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
      var a0 = (0.18 * glow).toFixed(3);
      var a1 = (0.07 * glow).toFixed(3);
      g.addColorStop(0, 'rgba(255,209,102,' + a0 + ')');
      g.addColorStop(0.5, 'rgba(255,122,26,' + a1 + ')');
      g.addColorStop(1, 'rgba(255,122,26,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      drawn++;
    }
    if (reduced || !lines.length) return drawn;
    var ox = w * 0.5;
    var oy = h * 0.5;
    var rad = Math.min(w, h);
    ctx.lineWidth = 2 * k;
    ctx.lineCap = 'round';
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      var fade = 1 - L.life / L.max;
      if (!(fade > 0)) continue;
      var alpha = (0.16 + 0.42 * fade) * (0.4 + pace.sp * 0.6);
      var r1 = rad * L.u;
      var r2 = rad * Math.min(0.98, L.u + L.len);
      var c = Math.cos(L.a);
      var sn = Math.sin(L.a);
      if (L.warm > 0.4) ctx.strokeStyle = 'rgba(255,214,120,' + alpha.toFixed(3) + ')';
      else ctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(ox + c * r1, oy + sn * r1 * 0.8);
      ctx.lineTo(ox + c * r2, oy + sn * r2 * 0.8);
      ctx.stroke();
      drawn++;
    }
    return drawn;
  }

  var api = {
    CAM: CAM,
    attach: attach,
    bloomBase: bloomBase,
    reset: reset,
    setReduced: setReduced,
    update: update,
    hit: hit,
    speedLines: speedLines
  };
  Object.defineProperty(api, 'fov', { get: function () { return fov; }, enumerable: true });
  Object.defineProperty(api, 'shake', { get: function () { return shake; }, enumerable: true });
  Object.defineProperty(api, 'glow', { get: function () { return glow; }, enumerable: true });

  var root = window.DD = window.DD || {};
  root.camera = api;
})();

/* Docket Dash free-body kart (v2).
   Inert unless the page URL has ?physics=v2: no window.DD, no DOM, no loop, no hooks.
   With that flag, the model is window.DD.vehicleV2. The on-rails kart in game.js is untouched.
   Heading 0 faces +Z; positive heading yaws the nose toward +X.
   slip is radians, positive when the velocity vector sits to the right of the nose.
   step sets body.turbo on the frame a drift is released (0..3); the next step clears it.
   wall() expects a normal that points out of the wall into the drivable side. */
(function (root) {
  'use strict';
  function pageSearch(scope) {
    try {
      if (scope && scope.location && typeof scope.location.search === 'string') return scope.location.search;
    } catch (e) { /* location can throw in a locked document */ }
    return '';
  }
  function physicsV2(search) {
    if (!search) return false;
    try {
      if (typeof URLSearchParams === 'function') return new URLSearchParams(search).get('physics') === 'v2';
      var parts = search.charAt(0) === '?' ? search.slice(1).split('&') : search.split('&');
      var i, pair, key, val;
      for (i = 0; i < parts.length; i++) {
        pair = parts[i].split('=');
        key = decodeURIComponent(pair[0] || '').replace(/\+/g, ' ');
        if (key !== 'physics') continue;
        val = decodeURIComponent(pair.slice(1).join('=') || '').replace(/\+/g, ' ');
        return val === 'v2';
      }
    } catch (e) { return false; }
    return false;
  }
  if (!root || !physicsV2(pageSearch(root))) return;

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var wrap = function (a) {
    var t = Math.PI * 2;
    a = a % t;
    if (a > Math.PI) a -= t;
    if (a < -Math.PI) a += t;
    return a;
  };
  var num = function (v, d) { return typeof v === 'number' && isFinite(v) ? v : d; };

  /* Every tunable lives here. Speeds are world units per second, the same space as the track.
     100 cc tops out at 150 mph (142.5 units/s at the on-rails 80 mph = 76 units/s scale). */
  var PHYS = {
    mass: 180,
    gripPeak: 0.90,
    gripFall: 0.42,
    gripMin: 0.34,
    driftGrip: 0.52,
    g: 46,
    drive: 34,
    taperExp: 2.15,
    torqueFloor: 0,
    brake: 72,
    drag: 0.00008,
    coast: 8,
    driftDrive: 0.62,
    yawSteer: 3.1,
    yawInertia: 1.2,
    yawDamp: 3.4,
    align: 5.4,
    liftOff: 0.7,
    liftGrip: 0.75,
    liftAlign: 0.62,
    maxYawRate: 2.35,
    latRate: 11,
    driftMin: 0.40,
    driftAngle: 35 * Math.PI / 180,
    driftAngleMax: 45 * Math.PI / 180,
    driftKick: 1.55,
    driftYaw: 3.6,
    driftYawRate: 7,
    driftSlipRate: 3.2,
    driftScrub: 0.10,
    driftScrubRate: 0.55,
    snapTime: 0.22,
    snapLat: 16,
    snapYaw: 14,
    boostCap: 1.26,
    boostDrive: 1.85,
    airGrip: 0.18,
    airSteer: 0.32,
    airGravity: 18,
    wallGlanceKeep: 0.94,
    wallHeadKeep: 0.22,
    wallGlanceRest: 0.18,
    wallHeadRest: 0.05,
    mphPerUnit: 80 / 76,
    topMph: {50: 112.5, 100: 150, 150: 187.5},
    driftT1: 0.58,
    driftT2: 1.25,
    driftT3: 2.05
  };

  function massOf(body) {
    return body.mass > 0 ? body.mass : PHYS.mass;
  }
  function topSpeed(body) {
    var mph = PHYS.topMph[body.cc] || PHYS.topMph[100];
    return mph / PHYS.mphPerUnit;
  }
  function capOf(body, boostOn) {
    return topSpeed(body) * (boostOn ? PHYS.boostCap : 1);
  }
  /* Drive falls off as speed approaches the cap. 1 at rest, torqueFloor at the cap. */
  function taperOf(speed, cap) {
    var u = clamp(Math.abs(num(speed, 0)) / Math.max(num(cap, 1), 1e-6), 0, 1);
    var curve = 1 - Math.pow(u, PHYS.taperExp);
    return PHYS.torqueFloor + (1 - PHYS.torqueFloor) * curve;
  }
  /* High speed understeers: grip falls with (speed/cap)^2 unless the kart is sliding. */
  function gripAt(speed, cap, drifting) {
    if (drifting) return PHYS.driftGrip;
    var sp = Math.abs(num(speed, 0)) / Math.max(num(cap, 1), 1e-6);
    return Math.max(PHYS.gripMin, PHYS.gripPeak - PHYS.gripFall * sp * sp);
  }
  function basis(heading) {
    var fx = Math.sin(heading), fz = Math.cos(heading);
    return {fx: fx, fz: fz, rx: fz, rz: -fx};
  }
  function blank(body) {
    body.slip = 0;
    body.grip = PHYS.gripPeak;
    body.yawRate = 0;
    body.driftT = 0;
    body.driftDir = 0;
    body.driftLevel = 0;
    body.driftSpeed = 0;
    body.turbo = 0;
    body.snapT = 0;
    body.boostT = 0;
    body.airborne = false;
    body.vx = 0;
    body.vy = 0;
    body.vz = 0;
  }
  function create(opts) {
    opts = opts || {};
    var cc = PHYS.topMph[opts.cc] ? +opts.cc : 100;
    var heading = num(opts.heading, 0);
    var body = {
      x: num(opts.x, 0),
      y: num(opts.y, 0),
      z: num(opts.z, 0),
      heading: heading,
      vx: num(opts.vx, 0),
      vy: num(opts.vy, 0),
      vz: num(opts.vz, 0),
      yawRate: num(opts.yawRate, 0),
      mass: opts.mass > 0 && isFinite(opts.mass) ? opts.mass : PHYS.mass,
      grip: PHYS.gripPeak,
      slip: 0,
      driftT: 0,
      driftDir: 0,
      driftLevel: 0,
      driftSpeed: 0,
      turbo: 0,
      snapT: 0,
      boostT: 0,
      airborne: false,
      cc: cc
    };
    if (opts.speed) {
      body.vx = Math.sin(heading) * opts.speed;
      body.vz = Math.cos(heading) * opts.speed;
    }
    return body;
  }
  function reset(body, pose) {
    if (!body) return body;
    pose = pose || {};
    body.x = num(pose.x, 0);
    body.y = num(pose.y, 0);
    body.z = num(pose.z, 0);
    body.heading = num(pose.heading, 0);
    blank(body);
    if (pose.mass) body.mass = num(pose.mass, body.mass);
    if (PHYS.topMph[pose.cc]) body.cc = +pose.cc;
    if (pose.speed) {
      body.vx = Math.sin(body.heading) * pose.speed;
      body.vz = Math.cos(body.heading) * pose.speed;
    } else {
      body.vx = num(pose.vx, 0);
      body.vy = num(pose.vy, 0);
      body.vz = num(pose.vz, 0);
      body.yawRate = num(pose.yawRate, 0);
    }
    return body;
  }
  function boost(body, seconds) {
    if (!body) return body;
    body.boostT = Math.max(body.boostT || 0, num(seconds, 0));
    return body;
  }

  function step(body, input, dt) {
    if (!body) return body;
    input = input || {};
    dt = num(dt, 0);
    if (!(dt > 0)) return body;
    if (dt > 0.05) dt = 0.05;

    var steer = clamp(num(input.steer, 0), -1, 1);
    var brake = input.brake === true ? 1 : clamp(num(input.brake, 0), 0, 1);
    var throttle = brake > 0 ? 0 : clamp(num(input.throttle, 0), 0, 1);
    var air = !!input.air;
    var boostOn = !!(input.boost || body.boostT > 0);
    if (body.boostT > 0) body.boostT = Math.max(0, body.boostT - dt);

    var b = basis(body.heading);
    var vLong = body.vx * b.fx + body.vz * b.fz;
    var vLat = body.vx * b.rx + body.vz * b.rz;
    var speed = Math.hypot(vLong, vLat);
    var base = topSpeed(body);
    var cap = capOf(body, boostOn);
    var denom = Math.abs(vLong) < 0.75 && Math.abs(vLat) < 0.75 ? 0.75 : vLong;
    body.slip = Math.atan2(vLat, denom);

    var wantDrift = !air && !!input.drift && speed > base * PHYS.driftMin && Math.abs(steer) > 0.12;
    if (wantDrift) {
      if (!body.driftDir) {
        body.driftDir = steer > 0 ? 1 : -1;
        body.driftT = 0;
        body.driftSpeed = speed;
        body.yawRate += body.driftDir * PHYS.driftKick;
      }
      body.driftT += dt;
      body.driftLevel = body.driftT >= PHYS.driftT3 ? 3 : body.driftT >= PHYS.driftT2 ? 2 : body.driftT >= PHYS.driftT1 ? 1 : 0;
      body.turbo = 0;
    } else if (body.driftDir) {
      var held = body.driftT;
      body.turbo = held >= PHYS.driftT3 ? 3 : held >= PHYS.driftT2 ? 2 : held >= PHYS.driftT1 ? 1 : 0;
      body.driftDir = 0;
      body.driftT = 0;
      body.driftLevel = 0;
      body.driftSpeed = 0;
      body.snapT = PHYS.snapTime;
    } else {
      body.turbo = 0;
      body.driftLevel = 0;
    }
    if (body.snapT > 0) body.snapT = Math.max(0, body.snapT - dt);
    var drifting = body.driftDir !== 0;

    var grip = gripAt(speed, base, drifting);
    if (air) grip *= PHYS.airGrip;
    if (body.snapT > 0) grip = PHYS.gripPeak;
    body.grip = grip;

    var mass = massOf(body);
    var aLong = 0;
    var vLongBefore = vLong;
    if (brake > 0) {
      var spb = clamp(speed / Math.max(cap, 1), 0, 1);
      aLong -= Math.sign(vLong) * brake * PHYS.brake * (0.7 + 0.3 * spb);
    } else if (!air) {
      var tap = taperOf(vLong, cap);
      aLong += throttle * (PHYS.mass / mass) * PHYS.drive * (boostOn ? PHYS.boostDrive : 1) * tap * (drifting ? PHYS.driftDrive : 1);
    }
    aLong -= PHYS.drag * vLong * Math.abs(vLong);
    if (!drifting && throttle <= 0 && brake <= 0 && !air && Math.abs(vLong) > 0.2) {
      aLong -= Math.sign(vLong) * PHYS.coast * clamp(Math.abs(vLong) / 28, 0, 1);
    }
    vLong += aLong * dt;
    if (brake > 0 && vLongBefore * vLong < 0) vLong = 0;
    if (vLong > cap) vLong -= Math.min(vLong - cap, PHYS.drive * 1.35 * dt);
    if (vLong < -cap * 0.22) vLong = -cap * 0.22;

    if (drifting && throttle > 0) {
      var world = Math.hypot(vLong, vLat);
      body.driftSpeed = Math.max(body.driftSpeed || 0, world);
      var floor = body.driftSpeed * (1 - PHYS.driftScrub);
      if (world > floor) {
        var cut = Math.min(world - floor, world * PHYS.driftScrubRate * dt);
        var scale = (world - cut) / world;
        vLong *= scale;
        vLat *= scale;
      }
    }

    if (drifting) {
      var along = steer * body.driftDir;
      var aim = clamp(0.5 + 0.5 * along, 0, 1);
      var targetSlip = -body.driftDir * (PHYS.driftAngle + (PHYS.driftAngleMax - PHYS.driftAngle) * aim);
      var spd = Math.hypot(vLong, vLat);
      var blend = 1 - Math.exp(-dt * PHYS.driftSlipRate);
      vLat += (Math.sin(targetSlip) * spd - vLat) * blend;
      vLong += (Math.cos(targetSlip) * spd - vLong) * blend;
      var wantYaw = clamp((body.slip - targetSlip) * PHYS.driftYaw, -PHYS.maxYawRate, PHYS.maxYawRate);
      body.yawRate += (wantYaw - body.yawRate) * (1 - Math.exp(-dt * PHYS.driftYawRate));
    } else if (body.snapT > 0) {
      vLat *= Math.exp(-dt * PHYS.snapLat);
      body.yawRate *= Math.exp(-dt * PHYS.snapYaw);
    } else {
      var lifting = !air && throttle < 0.12 && brake < 0.15 && speed > base * 0.28 && (Math.abs(steer) > 0.2 || Math.abs(body.slip) > 0.05);
      var muA = grip * PHYS.g * (lifting ? PHYS.liftGrip : 1);
      var latBudget = Math.sqrt(Math.max(0, muA * muA - Math.min(Math.abs(aLong), muA) * Math.min(Math.abs(aLong), muA)));
      var rate = PHYS.latRate * (grip / PHYS.gripPeak) * (lifting ? PHYS.liftGrip : 1);
      var dv = vLat * (Math.exp(-dt * rate) - 1);
      var maxDv = latBudget * dt;
      vLat += clamp(dv, -maxDv, maxDv);

      var steerAuth = air ? PHYS.airSteer : grip;
      var yawAcc = steer * PHYS.yawSteer * steerAuth;
      var alignK = PHYS.align * (lifting ? PHYS.liftAlign : 1);
      yawAcc += body.slip * alignK;
      if (lifting) {
        var liftSign = Math.abs(steer) > 0.2 ? Math.sign(steer) : -Math.sign(body.slip);
        yawAcc += liftSign * PHYS.liftOff * clamp(speed / base, 0, 1);
      }
      yawAcc -= body.yawRate * PHYS.yawDamp;
      body.yawRate += yawAcc * (PHYS.mass / mass) / PHYS.yawInertia * dt;
    }
    body.yawRate = clamp(body.yawRate, -PHYS.maxYawRate, PHYS.maxYawRate);
    body.heading = wrap(body.heading + body.yawRate * dt);

    body.vx = vLong * b.fx + vLat * b.rx;
    body.vz = vLong * b.fz + vLat * b.rz;
    if (air) {
      body.vy -= PHYS.airGravity * dt;
      body.airborne = true;
    } else {
      body.airborne = false;
      body.vy = 0;
      if (typeof input.groundY === 'number' && isFinite(input.groundY)) body.y = input.groundY;
    }
    body.x += body.vx * dt;
    body.y += body.vy * dt;
    body.z += body.vz * dt;
    return body;
  }

  /* Glance keeps tangential speed and deflects. Head-on scrubs. The result never points back into the wall. */
  function wall(body, nx, nz, pen) {
    if (!body) return body;
    var nlen = Math.hypot(num(nx, 0), num(nz, 0));
    if (!(nlen > 0)) return body;
    nx = num(nx, 0) / nlen;
    nz = num(nz, 0) / nlen;
    pen = num(pen, 0);
    if (pen > 0) { body.x += nx * pen; body.z += nz * pen; }
    var vn = body.vx * nx + body.vz * nz;
    if (vn >= 0) return body;
    var tx = -nz, tz = nx;
    var vt = body.vx * tx + body.vz * tz;
    var speed = Math.hypot(body.vx, body.vz) || 1;
    var head = clamp(-vn / speed, 0, 1);
    var rest = head >= 0.72 ? PHYS.wallHeadRest : PHYS.wallGlanceRest + (PHYS.wallHeadRest - PHYS.wallGlanceRest) * (head / 0.72);
    var keep = PHYS.wallGlanceKeep + (PHYS.wallHeadKeep - PHYS.wallGlanceKeep) * head;
    var vnOut = -vn * rest;
    var vtOut = vt * keep;
    body.vx = vnOut * nx + vtOut * tx;
    body.vz = vnOut * nz + vtOut * tz;
    body.yawRate *= 1 - 0.55 * head;
    body.slip *= 1 - head;
    return body;
  }

  function speed(body) { return body ? Math.hypot(body.vx, body.vz) : 0; }
  function mph(body) { return speed(body) * PHYS.mphPerUnit; }
  function velocity(body) { return {x: body.vx, y: body.vy, z: body.vz}; }
  function position(body) { return {x: body.x, y: body.y, z: body.z}; }
  function forward(body) {
    var b = basis(body.heading);
    return {x: b.fx, y: 0, z: b.fz};
  }

  var DD = root.DD || (root.DD = {});
  DD.vehicleV2 = {
    PHYS: PHYS,
    enabled: true,
    create: create,
    reset: reset,
    step: step,
    wall: wall,
    boost: boost,
    taper: taperOf,
    gripAt: gripAt,
    speed: speed,
    mph: mph,
    velocity: velocity,
    position: position,
    forward: forward
  };
})(typeof window !== 'undefined' ? window : this);

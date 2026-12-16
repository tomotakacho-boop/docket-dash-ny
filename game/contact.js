/* Docket Dash car-to-car contact.
   Contract: window.DD.contact. The engine calls this after integrating both
   cars; this file never touches game.js.

   A hit exchanges momentum along the contact normal (and a little along the
   tangent). Pose is not corrected: x, y, heading, s, dist, d, z, and off stay
   exactly as the caller left them, so a car never pops out of another car.
   Overlap eases apart because the velocities now point out of the contact.
   Call again next frame after the caller has moved the cars.

   Plane body (resolve / pair):
     { x, y, vx, vy, heading?, yawRate?, mass?, length?, width?, alt?, fixed? }
     heading is radians CCW from +x. yawRate is CCW rad/s.
     alt is height; |alt| gap above PHYS.clearance means the cars miss
     (a jump can pass over). fixed, or mass 0, is an immovable car.

   Rail adapter (race):
     player { s|dist, d, speed, slip, heading?, yawRate?, alt?, mass? }
     rival  { z|s, off|d, speed, vl?, slip?, heading?, yawRate?, alt?, mass? }
     opts.half  meters in one lane fraction (the road half-width; default 13)
     opts.loop  track length, so arc-length x/s takes the short way around.
                Omit loop in world space.
     Writes speed, slip, yawRate, and rival.vl (lateral meters/sec).
     Never writes s, dist, d, z, or off.
     Lane hook for a rival that has no lateral integrator yet:
       r.off += r.vl / half * dt

   opts on any call may override restitution, friction, slop, recover,
   maxSeparate, iterations, clearance, loop, half, length, width, mass.
   Editing DD.contact.PHYS changes later calls that do not pass an override.
*/
(function (root) {
  'use strict';

  var PHYS = {
    length: 4.6,
    width: 2.9,
    mass: 1,
    restitution: 0.32,
    friction: 0.2,
    slop: 0.04,
    recover: 0.16,
    maxSeparate: 12,
    iterations: 3,
    clearance: 1.2
  };

  function finite(v, fallback) {
    return typeof v === 'number' && isFinite(v) ? v : fallback;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function config(opts) {
    var o = opts || {};
    var iterations = o.iterations > 0 ? (o.iterations | 0) : PHYS.iterations;
    return {
      restitution: clamp(finite(o.restitution, PHYS.restitution), 0, 1),
      friction: Math.max(0, finite(o.friction, PHYS.friction)),
      slop: Math.max(0, finite(o.slop, PHYS.slop)),
      recover: Math.max(1e-3, finite(o.recover, PHYS.recover)),
      maxSeparate: Math.max(0, finite(o.maxSeparate, PHYS.maxSeparate)),
      iterations: clamp(iterations, 1, 16),
      clearance: Math.max(0, finite(o.clearance, PHYS.clearance)),
      loop: o.loop > 0 ? o.loop : 0,
      half: o.half > 0 ? o.half : 13,
      length: o.length > 0 ? o.length : PHYS.length,
      width: o.width > 0 ? o.width : PHYS.width,
      mass: o.mass > 0 ? o.mass : PHYS.mass
    };
  }

  var POSE = ['x', 'y', 'heading', 's', 'dist', 'd', 'z', 'off', 'alt'];

  function snapshotPose(b) {
    var snap = {};
    for (var i = 0; i < POSE.length; i++) {
      var k = POSE[i];
      if (k in b) snap[k] = b[k];
    }
    return snap;
  }

  function restorePose(b, snap) {
    for (var k in snap) b[k] = snap[k];
  }

  /* Working copy. The source pose is never assigned from here. */
  function viewOf(b, cfg) {
    var mass = b.mass > 0 ? b.mass : cfg.mass;
    var length = b.length > 0 ? b.length : cfg.length;
    var width = b.width > 0 ? b.width : cfg.width;
    var fixed = b.fixed === true || b.mass === 0;
    var hx = length * 0.5;
    var hy = width * 0.5;
    var inertia = mass * (hx * hx + hy * hy) / 3;
    var h = finite(b.heading, 0);
    var c = Math.cos(h);
    var s = Math.sin(h);
    return {
      x: finite(b.x, 0),
      y: finite(b.y, 0),
      vx: finite(b.vx, 0),
      vy: finite(b.vy, 0),
      yawRate: finite(b.yawRate, 0),
      alt: finite(b.alt, 0),
      hx: hx,
      hy: hy,
      invMass: fixed ? 0 : 1 / mass,
      invI: fixed || !(inertia > 0) ? 0 : 1 / inertia,
      fx: c,
      fy: s,
      lx: -s,
      ly: c
    };
  }

  function writeVel(b, v) {
    b.vx = v.vx;
    b.vy = v.vy;
    if (v.yawRate !== 0 || 'yawRate' in b) b.yawRate = v.yawRate;
  }

  function shortest(dx, loop) {
    if (!(loop > 0)) return dx;
    return dx - loop * Math.round(dx / loop);
  }

  /* Half-extent of an oriented box on a unit axis. */
  function support(v, ax, ay) {
    return Math.abs(ax * v.fx + ay * v.fy) * v.hx + Math.abs(ax * v.lx + ay * v.ly) * v.hy;
  }

  /* Point on the reference face, as an offset from that car's center. */
  function faceOffset(ref, ox, oy, nx, ny) {
    var along = nx * ref.fx + ny * ref.fy;
    var side = nx * ref.lx + ny * ref.ly;
    var localX;
    var localY;
    if (Math.abs(along) >= Math.abs(side)) {
      localX = (along >= 0 ? 1 : -1) * ref.hx;
      localY = clamp(ox * ref.lx + oy * ref.ly, -ref.hy, ref.hy);
    } else {
      localY = (side >= 0 ? 1 : -1) * ref.hy;
      localX = clamp(ox * ref.fx + oy * ref.fy, -ref.hx, ref.hx);
    }
    return {
      x: ref.fx * localX + ref.lx * localY,
      y: ref.fy * localX + ref.ly * localY
    };
  }

  function overlap(a, b, cfg) {
    if (Math.abs(a.alt - b.alt) > cfg.clearance) return null;
    var dx = shortest(b.x - a.x, cfg.loop);
    var dy = b.y - a.y;
    var axes = [
      [a.fx, a.fy, 'a'],
      [a.lx, a.ly, 'a'],
      [b.fx, b.fy, 'b'],
      [b.lx, b.ly, 'b']
    ];
    var best = null;
    for (var i = 0; i < 4; i++) {
      var ax = axes[i][0];
      var ay = axes[i][1];
      var len = Math.hypot(ax, ay);
      if (!(len > 1e-8)) continue;
      ax /= len;
      ay /= len;
      var dist = dx * ax + dy * ay;
      var pen = support(a, ax, ay) + support(b, ax, ay) - Math.abs(dist);
      if (pen <= 0) return null;
      var sign = dist < 0 ? -1 : dist > 0 ? 1 : 0;
      if (!best || pen < best.pen) {
        best = {
          pen: pen,
          nx: sign === 0 ? ax : ax * sign,
          ny: sign === 0 ? ay : ay * sign,
          ref: axes[i][2],
          sign: sign,
          dx: dx,
          dy: dy
        };
      }
    }
    if (!best) return null;
    /* Stacked centers have no unique face. Split them sideways, not down the track. */
    if (best.sign === 0) {
      best.nx = a.lx;
      best.ny = a.ly;
      best.ref = 'a';
    }
    return best;
  }

  function levers(a, b, hit) {
    var rA;
    var rB;
    if (hit.ref === 'a') {
      rA = faceOffset(a, hit.dx, hit.dy, hit.nx, hit.ny);
      rB = { x: rA.x - hit.dx, y: rA.y - hit.dy };
    } else {
      rB = faceOffset(b, -hit.dx, -hit.dy, -hit.nx, -hit.ny);
      rA = { x: rB.x + hit.dx, y: rB.y + hit.dy };
    }
    return [rA, rB];
  }

  function invEff(v, r, nx, ny) {
    var cross = r.x * ny - r.y * nx;
    return v.invMass + cross * cross * v.invI;
  }

  function relAt(a, b, nx, ny, rA, rB) {
    var vax = a.vx - a.yawRate * rA.y;
    var vay = a.vy + a.yawRate * rA.x;
    var vbx = b.vx - b.yawRate * rB.y;
    var vby = b.vy + b.yawRate * rB.x;
    var rx = vbx - vax;
    var ry = vby - vay;
    return { x: rx, y: ry, n: rx * nx + ry * ny };
  }

  function apply(v, jx, jy, r) {
    v.vx += jx * v.invMass;
    v.vy += jy * v.invMass;
    v.yawRate += (r.x * jy - r.y * jx) * v.invI;
  }

  /* Equal-and-opposite impulse. Linear momentum stays put.
     biasWant == null: colliding pair, restitution e, approaching only.
     biasWant is a number: overlapping pair that is not yet separating at
     that speed. This is a velocity, not a position correction. */
  function exchange(a, b, hit, e, mu, biasWant) {
    var arms = levers(a, b, hit);
    var rA = arms[0];
    var rB = arms[1];
    var invN = invEff(a, rA, hit.nx, hit.ny) + invEff(b, rB, hit.nx, hit.ny);
    if (!(invN > 0)) return null;
    var rel = relAt(a, b, hit.nx, hit.ny, rA, rB);
    var Jn;
    if (biasWant == null) {
      if (rel.n >= 0) return null;
      Jn = -(1 + e) * rel.n / invN;
    } else {
      if (rel.n >= biasWant) return null;
      Jn = (biasWant - rel.n) / invN;
    }
    if (!(Jn > 0)) return null;
    apply(a, -Jn * hit.nx, -Jn * hit.ny, rA);
    apply(b, Jn * hit.nx, Jn * hit.ny, rB);
    var Jt = 0;
    if (biasWant == null && mu > 0) {
      rel = relAt(a, b, hit.nx, hit.ny, rA, rB);
      var tx = rel.x - rel.n * hit.nx;
      var ty = rel.y - rel.n * hit.ny;
      var tmag = Math.hypot(tx, ty);
      if (tmag > 1e-6) {
        tx /= tmag;
        ty /= tmag;
        var invT = invEff(a, rA, tx, ty) + invEff(b, rB, tx, ty);
        if (invT > 0) {
          Jt = Math.min(mu * Jn, tmag / invT);
          apply(a, Jt * tx, Jt * ty, rA);
          apply(b, -Jt * tx, -Jt * ty, rB);
        }
      }
    }
    return { Jn: Jn, Jt: Jt };
  }

  function solve(views, cfg) {
    var n = views.length;
    var pairs = [];
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) pairs.push([i, j]);
    }
    var acc = {};
    function bucket(i, j) {
      var k = i + ':' + j;
      if (!acc[k]) acc[k] = { i: i, j: j, impulse: 0, friction: 0, bias: 0 };
      return acc[k];
    }
    var iter;
    var p;
    for (iter = 0; iter < cfg.iterations; iter++) {
      for (p = 0; p < pairs.length; p++) {
        var idx = (iter % 2 === 0) ? p : pairs.length - 1 - p;
        var ij = pairs[idx];
        var hit = overlap(views[ij[0]], views[ij[1]], cfg);
        if (!hit) continue;
        var got = exchange(views[ij[0]], views[ij[1]], hit, cfg.restitution, cfg.friction, null);
        if (!got) continue;
        var row = bucket(ij[0], ij[1]);
        row.impulse += got.Jn;
        row.friction += got.Jt;
        row.nx = hit.nx;
        row.ny = hit.ny;
        row.penetration = hit.pen;
      }
    }
    var hits = [];
    for (p = 0; p < pairs.length; p++) {
      var pair = pairs[p];
      var touch = overlap(views[pair[0]], views[pair[1]], cfg);
      if (!touch) continue;
      var rec = bucket(pair[0], pair[1]);
      rec.nx = touch.nx;
      rec.ny = touch.ny;
      rec.penetration = touch.pen;
      if (touch.pen > cfg.slop && cfg.maxSeparate > 0) {
        var want = Math.min((touch.pen - cfg.slop) / cfg.recover, cfg.maxSeparate);
        var bias = exchange(views[pair[0]], views[pair[1]], touch, 0, 0, want);
        if (bias) rec.bias += bias.Jn;
      }
      hits.push(rec);
    }
    return hits;
  }

  function resolve(bodies, opts) {
    if (!bodies || bodies.length < 2) return [];
    var snaps = [];
    var i;
    for (i = 0; i < bodies.length; i++) {
      if (!bodies[i] || typeof bodies[i] !== 'object') throw new TypeError('DD.contact expected a car body');
      snaps.push(snapshotPose(bodies[i]));
    }
    try {
      var cfg = config(opts);
      var views = [];
      for (i = 0; i < bodies.length; i++) views.push(viewOf(bodies[i], cfg));
      var hits = solve(views, cfg);
      for (i = 0; i < bodies.length; i++) writeVel(bodies[i], views[i]);
      return hits;
    } finally {
      for (i = 0; i < bodies.length; i++) restorePose(bodies[i], snaps[i]);
    }
  }

  function pair(a, b, opts) {
    var hits = resolve([a, b], opts);
    return hits.length ? hits[0] : null;
  }

  function alongOf(src) {
    if (src.s != null) return src.s;
    if (src.dist != null) return src.dist;
    if (src.z != null) return src.z;
    return finite(src.x, 0);
  }

  function laneOf(src) {
    if (src.d != null) return src.d;
    if (src.off != null) return src.off;
    return 0;
  }

  function lateralOf(src, half) {
    if (src.slip != null) return src.slip * half;
    if (src.vl != null) return src.vl;
    return src.vy || 0;
  }

  function bodyFromRace(src, half) {
    return {
      x: alongOf(src),
      y: laneOf(src) * half,
      vx: src.speed != null ? src.speed : finite(src.vx, 0),
      vy: lateralOf(src, half),
      heading: finite(src.heading, 0),
      yawRate: finite(src.yawRate, 0),
      mass: src.mass,
      length: src.length,
      width: src.width,
      alt: finite(src.alt, 0),
      fixed: src.fixed
    };
  }

  function fromRace(player, rivals, opts) {
    var cfg = config(opts);
    var list = rivals || [];
    var bodies = [bodyFromRace(player, cfg.half)];
    for (var i = 0; i < list.length; i++) bodies.push(bodyFromRace(list[i], cfg.half));
    return bodies;
  }

  function toRace(bodies, player, rivals, opts) {
    var half = config(opts).half;
    var p = bodies[0];
    player.speed = p.vx;
    player.slip = p.vy / half;
    if (p.yawRate !== 0 || 'yawRate' in player) player.yawRate = p.yawRate;
    var list = rivals || [];
    for (var i = 0; i < list.length; i++) {
      var b = bodies[i + 1];
      var r = list[i];
      r.speed = b.vx;
      r.vl = b.vy;
      if ('slip' in r) r.slip = b.vy / half;
      if (b.yawRate !== 0 || 'yawRate' in r) r.yawRate = b.yawRate;
    }
  }

  function race(player, rivals, opts) {
    if (!player || typeof player !== 'object') throw new TypeError('DD.contact.race expected a player');
    var list = rivals || [];
    var watched = [player].concat(list);
    var snaps = [];
    var i;
    for (i = 0; i < watched.length; i++) snaps.push(snapshotPose(watched[i]));
    try {
      var bodies = fromRace(player, list, opts);
      var hits = resolve(bodies, opts);
      toRace(bodies, player, list, opts);
      return hits;
    } finally {
      for (i = 0; i < watched.length; i++) restorePose(watched[i], snaps[i]);
    }
  }

  function momentum(bodies) {
    var px = 0;
    var py = 0;
    for (var i = 0; i < bodies.length; i++) {
      var m = bodies[i].mass > 0 ? bodies[i].mass : 1;
      px += m * bodies[i].vx;
      py += m * bodies[i].vy;
    }
    return { x: px, y: py };
  }

  function selfCheck() {
    function fail(msg) { throw new Error('DD.contact selfCheck: ' + msg); }
    function near(v, exp, eps, msg) {
      if (Math.abs(v - exp) > eps) fail(msg + ' (got ' + v + ', expected ' + exp + ')');
    }

    var back = { x: 0, y: 0, vx: 10, vy: 0, heading: 0 };
    var lead = { x: 4, y: 0, vx: -10, vy: 0, heading: 0 };
    resolve([back, lead], { restitution: 1, friction: 0 });
    near(back.vx, -10, 1e-6, 'equal-mass elastic hit should swap the trailer');
    near(lead.vx, 10, 1e-6, 'equal-mass elastic hit should swap the leader');
    near(back.x, 0, 0, 'elastic hit moved the trailer');
    near(lead.x, 4, 0, 'elastic hit moved the leader');
    if (back.y !== 0 || lead.y !== 0 || back.heading !== 0 || lead.heading !== 0) fail('pose changed on an elastic hit');

    back = { x: 0, y: 0, vx: 40, vy: 0, mass: 1 };
    lead = { x: 4, y: 0, vx: 20, vy: 0, mass: 3 };
    var before = momentum([back, lead]);
    resolve([back, lead], { restitution: 0, friction: 0 });
    var after = momentum([back, lead]);
    near(after.x, before.x, 1e-6, 'inelastic momentum not conserved');
    near(after.y, before.y, 1e-6, 'inelastic lateral momentum appeared');
    if (!(lead.vx > 20 && back.vx < 40)) fail('rear-end did not push the leader and slow the trailer');
    if (!(back.x === 0 && lead.x === 4)) fail('rear-end popped a car');

    var coast = { x: 0, y: 0, vx: 5, vy: 0 };
    var away = { x: 4, y: 0, vx: 25, vy: 0 };
    resolve([coast, away], { restitution: 1, friction: 0.5 });
    near(coast.vx, 5, 1e-9, 'separating pair should keep its velocity');
    near(away.vx, 25, 1e-9, 'separating leader should keep its velocity');

    var missA = { x: 0, y: 0, vx: 10, vy: 0 };
    var missB = { x: 30, y: 0, vx: 0, vy: 0 };
    resolve([missA, missB]);
    near(missA.vx, 10, 0, 'a miss changed velocity');

    var nestA = { x: 0, y: 0, vx: 0, vy: 0, heading: 0 };
    var nestB = { x: 0, y: 0, vx: 0, vy: 0, heading: 0 };
    resolve([nestA, nestB]);
    if (nestA.x !== 0 || nestB.x !== 0 || nestA.y !== 0 || nestB.y !== 0) fail('stacked cars popped apart');
    var relSide = nestB.vy - nestA.vy;
    if (!(Math.abs(relSide) > 0.5 && Math.abs(relSide) <= 12 + 1e-6)) fail('stacked cars did not ease apart within the cap');
    near(nestA.vy + nestB.vy, 0, 1e-6, 'unstick bias broke momentum');
    var held = nestA.vy;
    resolve([nestA, nestB]);
    near(nestA.vy, held, 1e-6, 'bias stacked a second shove on the same overlap');

    var side = { x: 0, y: 0, vx: 30, vy: 8, heading: 0.4, yawRate: 0, mass: 1.2 };
    var other = { x: 1.2, y: 1.4, vx: 12, vy: -3, heading: -0.2, yawRate: 0.4, mass: 0.8 };
    var lin = momentum([side, other]);
    var px = side.x, py = side.y, ox = other.x, oy = other.y, sh = side.heading, oh = other.heading;
    var hits = resolve([side, other]);
    if (!hits.length) fail('offset overlap was not a contact');
    near(momentum([side, other]).x, lin.x, 1e-6, 'offset hit broke longitudinal momentum');
    near(momentum([side, other]).y, lin.y, 1e-6, 'offset hit broke lateral momentum');
    if (side.x !== px || side.y !== py || other.x !== ox || other.y !== oy) fail('offset hit moved a car');
    if (side.heading !== sh || other.heading !== oh) fail('offset hit yawed by writing heading');
    if (!(side.yawRate !== 0 || other.yawRate !== 0.4)) fail('an offset hit produced no yaw');

    var nose = { x: 0, y: 0, vx: 0, vy: 15, heading: Math.PI / 2 };
    var noseB = { x: 0, y: 4, vx: 0, vy: 0, heading: Math.PI / 2 };
    var turned = pair(nose, noseB, { restitution: 1, friction: 0 });
    if (!turned) fail('heading was ignored; nose-to-nose cars missed');
    near(nose.vy, 0, 1e-6, 'turned elastic hit should stop the chaser');
    near(noseB.vy, 15, 1e-6, 'turned elastic hit should hand the speed over');
    if (nose.heading !== Math.PI / 2 || noseB.y !== 4) fail('turned hit changed pose');

    var wrapA = { x: 2, y: 0, vx: 20, vy: 0 };
    var wrapB = { x: 998, y: 0, vx: 40, vy: 0 };
    var wrapHit = pair(wrapA, wrapB, { loop: 1000, restitution: 0, friction: 0 });
    if (!wrapHit) fail('cars across the start line did not meet');
    if (!(wrapB.vx < 40 && wrapA.vx > 20)) fail('wrap-around contact did not exchange speed');
    if (wrapA.x !== 2 || wrapB.x !== 998) fail('wrap-around contact moved a car along the lap');

    var air = { x: 0, y: 0, vx: 30, vy: 0, alt: 5 };
    var ground = { x: 3, y: 0, vx: 10, vy: 0, alt: 0 };
    if (pair(air, ground) !== null) fail('a jumped car should miss a car on the road');
    near(air.vx, 30, 0, 'a miss in the air changed speed');

    var player = { dist: 10, d: 0.1, speed: 50, slip: 0.2, heading: 0 };
    var rival = { z: 13.2, off: 0.1, speed: 28 };
    var pd = player.d, pz = rival.z, po = rival.off;
    race(player, [rival], { half: 13, loop: 800, restitution: 0, friction: 0 });
    if (player.dist !== 10 || player.d !== pd || rival.z !== pz || rival.off !== po) fail('race() wrote a position');
    if (!(rival.speed > 28 && player.speed < 50)) fail('race() did not hand momentum to the rival');
    near(player.speed + rival.speed, 78, 1e-6, 'race() did not conserve speed for equal mass');
    if (typeof rival.vl !== 'number') fail('race() left the rival with nowhere to put lateral speed');

    return { ok: true };
  }

  var api = {
    PHYS: PHYS,
    pair: pair,
    resolve: resolve,
    race: race,
    fromRace: fromRace,
    toRace: toRace,
    selfCheck: selfCheck
  };

  root.DD = root.DD || {};
  root.DD.contact = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Docket Dash wall collision (vehicle/walls).
   Plain JS, no THREE. The engine calls window.DD.walls; this file never touches game.js.
   Feel: a heavy kart. A shallow hit keeps most of its speed and slides along the barrier.
   A square hit scrubs hard and does not rebound. Riding the wall grinds speed down;
   it does not glue the car in place, and steering back onto the road is free.

   Call once per car per step, after integrating position:
     var r = DD.walls.resolve(car, road, dt);
     car.x = r.x; car.z = r.z; car.vx = r.vx; car.vz = r.vz;
   road = { x, z, rx, rz, half? } nearest centerline point and its unit right vector.
   half defaults to PHYS.wallHalf (game.js WALL = 14.6).

   Or build the contact and call respond:
     DD.walls.respond(car, { nx, nz, pen }, dt)
   nx, nz point out of the wall into open road (they are normalized here).
   pen is how far the center has crossed the contact skin, in world units (0 = just touching).

   car = { x, z, vx, vz, heading?, yawRate? }
   heading is world yaw in radians, 0 facing +z, positive toward +x. Omit it if the
   car has no yaw state; respond will not invent one. A hit turns the nose a little
   toward the slide, once, and leaves yawRate alone so the car does not keep spinning.

   One contact per call. If several walls overlap, pass deepest(contacts).
*/
(function () {
  'use strict';

  /* Every tunable lives here. Distances match game.js world units (HALF = 13). */
  var PHYS = {
    radius: 1.5,         /* center stops this far inside the barrier face */
    wallHalf: 14.6,      /* HALF + 1.6, the visual wall in game.js */
    slop: 0.02,          /* overlap left alone so the skin does not buzz */
    impactMin: 2.4,      /* inward speed that is a hit; slower is just pressure */
    keepGlance: 0.93,    /* along-wall speed kept on a shallow scrape */
    keepHead: 0.58,      /* along-wall speed kept when the hit is square */
    headPower: 1.55,     /* loss stays small until the nose is actually into the wall */
    releaseGlance: 0,    /* a slide stays on the barrier */
    releaseHead: 0.28,   /* a dead stop peels off this fast, so it does not weld */
    maxRestitution: 0.045, /* hard cap: outward speed <= this fraction of the inbound speed */
    pressDead: 0.2,      /* inward speed ignored so contact jitter does not tax you */
    slideDrag: 0.12,     /* 1/s grind while you hold a slide on purpose */
    slideDragPush: 0.5,  /* extra 1/s at a full press or a deep bury */
    pushDepth: 0.4,      /* penetration past the skin that counts as buried */
    rideBand: 0.06,      /* overlap past slop that is still just the skin */
    yawGlance: 0.22,     /* rad the nose may turn toward a slide on a scrape */
    yawHead: 0.04,       /* a square hit barely yaws */
    maxDt: 0.05          /* a long frame cannot grind the car to a stop */
  };

  function finite(v, fallback) {
    return Number.isFinite(v) ? v : fallback;
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function wrapPi(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  function unit(x, z) {
    var L = Math.hypot(x, z);
    if (!(L > 1e-8)) return null;
    return { x: x / L, z: z / L };
  }

  function outcome(body, o) {
    var speed = Math.hypot(o.vx, o.vz);
    var prev = Math.hypot(finite(body.vx, 0), finite(body.vz, 0));
    var out = {
      x: o.x, z: o.z, vx: o.vx, vz: o.vz,
      speed: speed,
      prevSpeed: prev,
      kept: prev > 1e-6 ? speed / prev : 1,
      headOn: o.headOn || 0,
      scrape: o.scrape || 0,
      hit: !!o.hit,
      slide: !!o.slide,
      stuck: false,
      nx: o.nx || 0,
      nz: o.nz || 0
    };
    if (typeof o.heading === 'number') out.heading = o.heading;
    else if (typeof body.heading === 'number' && Number.isFinite(body.heading)) out.heading = body.heading;
    if (typeof body.yawRate === 'number' && Number.isFinite(body.yawRate)) out.yawRate = body.yawRate;
    return out;
  }

  function untouched(body) {
    return outcome(body, {
      x: finite(body.x, 0), z: finite(body.z, 0),
      vx: finite(body.vx, 0), vz: finite(body.vz, 0)
    });
  }

  /* Split v into normal (scalar, + is free-road side) and tangent vector. */
  function split(vx, vz, n) {
    var vn = vx * n.x + vz * n.z;
    return { vn: vn, tx: vx - vn * n.x, tz: vz - vn * n.z };
  }

  function respond(body, contact, dt) {
    if (!body) return untouched({});
    if (!contact) return untouched(body);

    var n = unit(finite(contact.nx, 0), finite(contact.nz, 0));
    if (!n) return untouched(body);

    var x = finite(body.x, 0), z = finite(body.z, 0);
    var vx = finite(body.vx, 0), vz = finite(body.vz, 0);
    var pen = finite(contact.pen, 0);
    var step = clamp(finite(dt, 1 / 60), 0, PHYS.maxDt);
    var parts = split(vx, vz, n);
    var vn = parts.vn, tx = parts.tx, tz = parts.tz;
    var overlapping = pen > PHYS.slop;
    var striking = vn < -PHYS.impactMin;

    if (!overlapping && !striking) return untouched(body);

    /* Positional shove only. Adding speed here is what launches a car off a wall. */
    if (overlapping) {
      var push = pen - PHYS.slop;
      x += n.x * push;
      z += n.z * push;
    }

    var speed = Math.hypot(vx, vz);
    var into = vn < 0 ? -vn : 0;
    var headOn = speed > 1e-6 ? Math.pow(clamp(into / speed, 0, 1), PHYS.headPower) : (striking ? 1 : 0);
    var hit = false, slide = false, scrape = 0, heading;

    if (striking) {
      /* One impulse. Doing this again every frame of a wall ride is the glue bug. */
      hit = true;
      var keep = PHYS.keepGlance + (PHYS.keepHead - PHYS.keepGlance) * headOn;
      tx *= keep;
      tz *= keep;
      var release = PHYS.releaseGlance + (PHYS.releaseHead - PHYS.releaseGlance) * headOn;
      release = Math.min(release, into * PHYS.maxRestitution);
      vn = release;
      scrape = clamp((1 - keep) * (speed / 30), 0, 1);
      if (typeof body.heading === 'number' && Number.isFinite(body.heading) && Math.hypot(tx, tz) > 1.5) {
        var err = wrapPi(Math.atan2(tx, tz) - body.heading);
        var room = PHYS.yawHead + (PHYS.yawGlance - PHYS.yawHead) * (1 - headOn);
        heading = body.heading + clamp(err * 0.45, -room, room);
      }
    } else if (overlapping && vn < 0) {
      /* Pressed into the wall, not a fresh hit. Kill the sink. Grind only a real press. */
      var intoSoft = -vn;
      var press = clamp((intoSoft - PHYS.pressDead) / (PHYS.impactMin - PHYS.pressDead), 0, 1);
      var bury = clamp((pen - PHYS.slop - PHYS.rideBand) / PHYS.pushDepth, 0, 1);
      var load = press > bury ? press : bury;
      vn = 0;
      if (load > 0) {
        slide = true;
        var drag = PHYS.slideDrag + PHYS.slideDragPush * load;
        var factor = Math.exp(-drag * step);
        tx *= factor;
        tz *= factor;
        scrape = clamp((1 - factor) * (Math.hypot(tx, tz) / 18), 0, 1);
      }
    }
    /* vn > 0 while still overlapping: already leaving. Position was corrected; speed stays. */
    return outcome(body, {
      x: x, z: z,
      vx: tx + vn * n.x,
      vz: tz + vn * n.z,
      headOn: headOn,
      scrape: scrape,
      hit: hit,
      slide: slide,
      nx: n.x,
      nz: n.z,
      heading: heading
    });
  }

  function contactRoad(body, road) {
    if (!body || !road) return null;
    var right = unit(finite(road.rx, 0), finite(road.rz, 0));
    if (!right) return null;
    var lat = (finite(body.x, 0) - finite(road.x, 0)) * right.x + (finite(body.z, 0) - finite(road.z, 0)) * right.z;
    var half = road.half == null ? PHYS.wallHalf : finite(road.half, PHYS.wallHalf);
    var limit = half - PHYS.radius;
    var rightPen = lat - limit;
    var leftPen = -limit - lat;
    if (rightPen <= 0 && leftPen <= 0) return null;
    if (rightPen >= leftPen) return { nx: -right.x, nz: -right.z, pen: rightPen };
    return { nx: right.x, nz: right.z, pen: leftPen };
  }

  /* Barrier segment. Corners are not included (t at the endpoint belongs to one wall).
     seg = { ax, az, bx, bz, nx, nz } with the normal pointing onto the road. */
  function contactSegment(body, seg) {
    if (!body || !seg) return null;
    var n = unit(finite(seg.nx, 0), finite(seg.nz, 0));
    if (!n) return null;
    var abx = finite(seg.bx, 0) - finite(seg.ax, 0);
    var abz = finite(seg.bz, 0) - finite(seg.az, 0);
    var ab2 = abx * abx + abz * abz;
    if (!(ab2 > 1e-8)) return null;
    var apx = finite(body.x, 0) - finite(seg.ax, 0);
    var apz = finite(body.z, 0) - finite(seg.az, 0);
    var t = (apx * abx + apz * abz) / ab2;
    if (t <= 0 || t >= 1) return null;
    var dist = (finite(body.x, 0) - (finite(seg.ax, 0) + abx * t)) * n.x + (finite(body.z, 0) - (finite(seg.az, 0) + abz * t)) * n.z;
    var pen = PHYS.radius - dist;
    if (pen <= 0) return null;
    return { nx: n.x, nz: n.z, pen: pen };
  }

  /* Infinite face. Signed distance is nx*x + nz*z - d, positive on the road side. */
  function contactPlane(body, plane) {
    if (!body || !plane) return null;
    var n = unit(finite(plane.nx, 0), finite(plane.nz, 0));
    if (!n) return null;
    var dist = finite(body.x, 0) * n.x + finite(body.z, 0) * n.z - finite(plane.d, 0);
    var pen = PHYS.radius - dist;
    if (pen <= 0) return null;
    return { nx: n.x, nz: n.z, pen: pen };
  }

  function deepest(list) {
    var best = null;
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c && c.pen > 0 && (!best || c.pen > best.pen)) best = c;
    }
    return best;
  }

  function resolve(body, road, dt) {
    return respond(body, contactRoad(body, road), dt);
  }

  var DD = window.DD = window.DD || {};
  DD.walls = {
    PHYS: PHYS,
    respond: respond,
    resolve: resolve,
    contactRoad: contactRoad,
    contactSegment: contactSegment,
    contactPlane: contactPlane,
    deepest: deepest
  };
})();

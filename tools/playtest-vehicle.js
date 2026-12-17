#!/usr/bin/env node
/* Headless vehicle step check. No browser, no game.js.
   Usage (from the project root):  node tools/playtest-vehicle.js
   Or pass your own step:  require('./tools/playtest-vehicle.js').playtest(step, opts)
   step(car, input, dt) may mutate car or return the next car.
   car: { x, z, speed, heading }  (y optional)
   input: { throttle, steer } each in [-1, 1]
   After every frame the car must have finite x/z, |speed| <= speedCap,
   and heading wrapped into [0, 2π) or [-π, π]. */
'use strict';
const FRAMES = 600;
const DT = 1 / 60;
const SPEED_CAP = 76;
const TAU = Math.PI * 2;

function wrapHeading(h) {
  if (!Number.isFinite(h)) return h;
  h %= TAU;
  if (h < 0) h += TAU;
  // A remainder just under 0 can round onto 2π when added back.
  if (h >= TAU) h = 0;
  return h;
}

function headingWrapped(h) {
  if (!Number.isFinite(h)) return false;
  const unit = h >= 0 && h < TAU;
  const signed = h >= -Math.PI && h <= Math.PI;
  return unit || signed;
}

function stubStep(car, input, dt) {
  const throttle = Math.max(-1, Math.min(1, +input.throttle || 0));
  const steer = Math.max(-1, Math.min(1, +input.steer || 0));
  car.speed += throttle * 48 * dt;
  if (car.speed > SPEED_CAP) car.speed = SPEED_CAP;
  if (car.speed < -SPEED_CAP * 0.4) car.speed = -SPEED_CAP * 0.4;
  car.heading = wrapHeading(car.heading + steer * 2.4 * dt);
  car.x += Math.sin(car.heading) * car.speed * dt;
  car.z += Math.cos(car.heading) * car.speed * dt;
  return car;
}

function inputFor(frame) {
  if (frame < 180) return { throttle: 1, steer: 1 };
  if (frame < 360) return { throttle: 1, steer: -1 };
  if (frame < 480) return { throttle: -1, steer: 0.5 };
  return { throttle: 1, steer: Math.sin(frame * 0.17) };
}

function playtest(step, opts) {
  const fn = typeof step === 'function' ? step : stubStep;
  const speedCap = opts && opts.speedCap > 0 ? opts.speedCap : SPEED_CAP;
  const frames = opts && opts.frames > 0 ? opts.frames : FRAMES;
  const dt = opts && opts.dt > 0 ? opts.dt : DT;
  const car = { x: 0, z: 0, y: 0, speed: 0, heading: 0 };
  const failures = [];
  let peak = 0;
  let headingMin = Infinity;
  let headingMax = -Infinity;
  const fail = (m) => { failures.push(m); };

  for (let i = 0; i < frames; i++) {
    let next;
    try {
      next = fn(car, inputFor(i), dt);
    } catch (e) {
      fail('frame ' + i + ' step threw: ' + (e && e.message ? e.message : e));
      break;
    }
    if (next && next !== car && typeof next === 'object') {
      car.x = next.x; car.z = next.z; car.y = next.y; car.speed = next.speed; car.heading = next.heading;
    }
    if (!Number.isFinite(car.x) || !Number.isFinite(car.z) || (car.y != null && !Number.isFinite(car.y))) {
      fail('frame ' + i + ' non-finite position x=' + car.x + ' y=' + car.y + ' z=' + car.z);
      break;
    }
    if (!Number.isFinite(car.speed) || Math.abs(car.speed) > speedCap + 1e-6) {
      fail('frame ' + i + ' speed ' + car.speed + ' exceeds cap ' + speedCap);
    }
    if (!headingWrapped(car.heading)) {
      fail('frame ' + i + ' heading not wrapped: ' + car.heading);
    }
    if (failures.length) break;
    peak = Math.max(peak, Math.abs(car.speed));
    if (car.heading < headingMin) headingMin = car.heading;
    if (car.heading > headingMax) headingMax = car.heading;
  }

  if (opts && opts.expectCapContact && peak < speedCap - 1e-3) {
    fail('speed never reached the cap (peak ' + peak + ', cap ' + speedCap + ')');
  }

  return {
    ok: failures.length === 0,
    frames,
    dt,
    speedCap,
    peakSpeed: peak,
    headingMin: Number.isFinite(headingMin) ? headingMin : null,
    headingMax: Number.isFinite(headingMax) ? headingMax : null,
    end: { x: car.x, z: car.z, speed: car.speed, heading: car.heading },
    failures
  };
}

function report(result) {
  const lines = [];
  lines.push('frames ' + result.frames + '  dt ' + result.dt + '  speed cap ' + result.speedCap);
  lines.push('peak |speed| ' + result.peakSpeed + (result.peakSpeed <= result.speedCap + 1e-6 ? '  (capped)' : '  (OVER CAP)'));
  lines.push('heading range [' + result.headingMin + ', ' + result.headingMax + ']  (wrapped to [0, 2π) or [-π, π])');
  const e = result.end;
  lines.push('end x=' + e.x + ' z=' + e.z + ' speed=' + e.speed + ' heading=' + e.heading);
  lines.push(result.ok ? 'All vehicle playtest checks passed' : result.failures.length + ' problem(s)\n' + result.failures.join('\n'));
  return lines.join('\n');
}

if (require.main === module) {
  const result = playtest(stubStep, { expectCapContact: true });
  console.log(report(result));
  process.exit(result.ok ? 0 : 1);
}

module.exports = { playtest, stubStep, wrapHeading, headingWrapped, report, FRAMES, DT, SPEED_CAP };

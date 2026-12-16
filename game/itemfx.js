/* Docket Dash item effects. window.DD.itemfx is the ctx DDItems.use calls:
   boost(seconds), shield(seconds), spinAhead(seconds) -> name|null,
   homingHit(seconds) -> name|null, dropHazard(kind).
   notify(heldArray) / used() forward to DDUI.items.set / DDUI.items.use when those exist.
   bind(world) aims the effects at the live race. tick(dt) runs timers and oil slicks.
   world = {dist, d, speed, position, rivals:[{name,z,off,done,slowT,spinT,boostT,shieldT}], player?}. */
(function () {
  'use strict';

  var BOOST_CAP = 5, SHIELD_CAP = 8, SPIN_RANGE = 70, MIN_GAP = 4, SPIN_VIS = 1.1, HIT_VIS = 0.55, MAX_HAZARDS = 6;
  var KINDS = {
    injunction: {life: 8, len: 18, radius: 0.32, slow: 1.8, spin: 0.7, behind: 7}
  };
  var GENERIC = {life: 6, len: 14, radius: 0.28, slow: 1.2, spin: 0.45, behind: 7};

  var boostT = 0, shieldT = 0, slowT = 0, spinT = 0;
  var hazards = [];
  var view = {dist: 0, d: 0, speed: 0, position: 1, rivals: [], player: null};

  function num(v, fallback) { return typeof v === 'number' && isFinite(v) ? v : fallback; }

  function syncPlayer() {
    var p = view.player;
    if (!p) return;
    p.boostT = boostT;
    p.shieldT = shieldT;
    p.slowT = slowT;
    p.spinT = spinT;
  }

  function bind(world) {
    if (!world) return api;
    if (typeof world.dist === 'number') view.dist = world.dist;
    if (typeof world.d === 'number') view.d = world.d;
    if (typeof world.speed === 'number') view.speed = world.speed;
    if (typeof world.position === 'number') view.position = world.position;
    if (Array.isArray(world.rivals)) view.rivals = world.rivals;
    if (world.player && typeof world.player === 'object') view.player = world.player;
    return api;
  }

  function boost(seconds) {
    var t = num(seconds, 0);
    if (t <= 0) return;
    boostT = Math.min(BOOST_CAP, boostT + t);
    syncPlayer();
  }

  function shield(seconds) {
    var t = num(seconds, 0);
    if (t <= 0) return;
    shieldT = Math.min(SHIELD_CAP, Math.max(shieldT, t));
    syncPlayer();
  }

  function nearest(maxGap) {
    var best = null, bestGap = maxGap, list = view.rivals, i, r, gap;
    for (i = 0; i < list.length; i++) {
      r = list[i];
      if (!r || r.done || r.shieldT > 0 || !r.name || typeof r.z !== 'number') continue;
      gap = r.z - view.dist;
      if (gap <= MIN_GAP || gap >= bestGap) continue;
      best = r;
      bestGap = gap;
    }
    return best;
  }

  function strike(car, slow, vis) {
    car.slowT = Math.max(num(car.slowT, 0), slow);
    car.spinT = Math.max(num(car.spinT, 0), vis);
    car.boostT = 0;
    return car.name;
  }

  function spinAhead(seconds) {
    var slow = num(seconds, 0), car = nearest(SPIN_RANGE);
    if (!car || slow <= 0) return null;
    return strike(car, slow, Math.min(SPIN_VIS, slow));
  }

  function homingHit(seconds) {
    var slow = num(seconds, 0), car = nearest(Infinity);
    if (!car || slow <= 0) return null;
    return strike(car, slow, Math.min(HIT_VIS, slow));
  }

  function specFor(kind) {
    return KINDS[kind] || GENERIC;
  }

  function overlap(z, lateral, h) {
    return lateral <= h.radius && z >= h.s && z <= h.s + h.len;
  }

  function touch(h) {
    var list = view.rivals, i, r, inside;
    for (i = 0; i < list.length; i++) {
      r = list[i];
      if (!r || r.done || typeof r.z !== 'number') continue;
      inside = overlap(r.z, Math.abs(num(r.off, 0) - h.d), h);
      if (!inside || r.shieldT > 0) { h.on.delete(r); continue; }
      r.slowT = Math.max(num(r.slowT, 0), h.slow);
      r.boostT = 0;
      if (!h.on.has(r)) { h.on.add(r); r.spinT = Math.max(num(r.spinT, 0), h.spin); }
    }
    if (shieldT > 0 || !overlap(view.dist, Math.abs(view.d - h.d), h)) { h.player = false; return; }
    slowT = Math.max(slowT, h.slow);
    boostT = 0;
    if (!h.player) { h.player = true; spinT = Math.max(spinT, h.spin); }
  }

  function dropHazard(kind) {
    var spec = specFor(kind || 'injunction');
    var h = {
      kind: kind || 'injunction',
      s: view.dist - spec.behind - spec.len,
      d: view.d,
      life: spec.life,
      len: spec.len,
      radius: spec.radius,
      slow: spec.slow,
      spin: spec.spin,
      age: 0,
      on: new Set(),
      player: false
    };
    hazards.push(h);
    if (hazards.length > MAX_HAZARDS) hazards.shift();
    touch(h);
    syncPlayer();
  }

  function tick(dt, world) {
    var i;
    if (world) bind(world);
    dt = num(dt, 0);
    if (dt < 0) dt = 0;
    boostT = Math.max(0, boostT - dt);
    shieldT = Math.max(0, shieldT - dt);
    slowT = Math.max(0, slowT - dt);
    spinT = Math.max(0, spinT - dt);
    for (i = hazards.length - 1; i >= 0; i--) {
      hazards[i].age += dt;
      if (hazards[i].age >= hazards[i].life) hazards.splice(i, 1);
    }
    for (i = 0; i < hazards.length; i++) touch(hazards[i]);
    syncPlayer();
  }

  function reset() {
    boostT = 0;
    shieldT = 0;
    slowT = 0;
    spinT = 0;
    hazards.length = 0;
    syncPlayer();
    return api;
  }

  function listHazards() {
    return hazards.map(function (h) {
      return {kind: h.kind, s: h.s, d: h.d, len: h.len, radius: h.radius, age: h.age, life: h.life};
    });
  }

  function hudItems() {
    var ui = window.DDUI, items = ui && ui.items;
    return items || null;
  }

  function notify(heldArray) {
    var items = hudItems();
    if (items && typeof items.set === 'function') items.set(heldArray);
  }

  function used() {
    var items = hudItems();
    if (items && typeof items.use === 'function') items.use();
  }

  function use(id) {
    var Items = window.DDItems;
    if (!Items || typeof Items.use !== 'function') return {head: String(id), body: ''};
    return Items.use(id, api);
  }

  var api = {
    bind: bind,
    tick: tick,
    reset: reset,
    use: use,
    boost: boost,
    shield: shield,
    spinAhead: spinAhead,
    homingHit: homingHit,
    dropHazard: dropHazard,
    hazards: listHazards,
    notify: notify,
    used: used
  };
  Object.defineProperties(api, {
    boostT: {get: function () { return boostT; }},
    shieldT: {get: function () { return shieldT; }},
    slowT: {get: function () { return slowT; }},
    spinT: {get: function () { return spinT; }},
    position: {get: function () { return view.position; }},
    speed: {get: function () { return view.speed; }}
  });

  var DD = window.DD = window.DD || {};
  DD.itemfx = api;
})();

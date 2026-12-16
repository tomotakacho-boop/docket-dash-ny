/* Local time-trial ghost (owner: Grok, T-086).
   One best lap per pack and track, stored in the browser. Not a multiplayer car. */
(function (root) {
  'use strict';
  var DD = root.DD = root.DD || {};
  var lap = [], best = null, t0 = 0, lastLap = 0, pose = null, loaded = '';

  function key() {
    var id = (DD.track && DD.track.id) || 'mixed';
    var pack = typeof DD.packId === 'function' ? DD.packId() : 'bar-ny';
    return 'docketdash.ghost.' + pack + '.' + id;
  }

  function load() {
    var k = key();
    if (loaded === k) return;
    loaded = k;
    best = null;
    try {
      var raw = root.localStorage ? root.localStorage.getItem(k) : null;
      if (raw) best = JSON.parse(raw);
    } catch (e) { best = null; }
    if (!best || !Array.isArray(best.s) || best.s.length < 2 || typeof best.t !== 'number') best = null;
  }

  function save(samples, time) {
    best = { v: 1, t: Math.round(time * 1000) / 1000, s: samples.slice() };
    loaded = key();
    try { if (root.localStorage) root.localStorage.setItem(loaded, JSON.stringify(best)); } catch (e) {}
  }

  function sampleAt(time) {
    var s, i, a, b, u;
    if (!best) return null;
    s = best.s;
    if (time <= s[0][0]) return { dist: s[0][1], d: s[0][2] };
    for (i = 1; i < s.length; i++) {
      if (time <= s[i][0]) {
        a = s[i - 1];
        b = s[i];
        u = (time - a[0]) / Math.max(0.001, b[0] - a[0]);
        return { dist: a[1] + (b[1] - a[1]) * u, d: a[2] + (b[2] - a[2]) * u };
      }
    }
    return null;
  }

  function reset() {
    lap = [];
    pose = null;
    best = null;
    loaded = '';
    t0 = 0;
    lastLap = 0;
  }

  function tick() {
    var t, now;
    if (DD.tutorial && DD.tutorial.on) { pose = null; return; }
    if (DD.state !== 'race') return;
    load();
    now = DD.raceT || 0;
    if (!lap.length) { t0 = now; lastLap = DD.lap || 0; }
    if ((DD.lap || 0) > lastLap) {
      t = now - t0;
      if (lap.length > 4 && (!best || t < best.t)) save(lap, t);
      lap = [];
      t0 = now;
      lastLap = DD.lap || 0;
      load();
    }
    t = now - t0;
    if (t >= 0 && (lap.length === 0 || t - lap[lap.length - 1][0] >= 0.2)) {
      lap.push([Math.round(t * 100) / 100, DD.dist || 0, Math.round((DD.d || 0) * 1000) / 1000]);
      if (lap.length > 500) lap.shift();
    }
    pose = sampleAt(t);
  }

  DD.ghost = {
    tick: tick,
    reset: reset,
    pose: function () { return pose; },
    best: function () { load(); return best; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = DD.ghost;
})(typeof window !== 'undefined' ? window : globalThis);

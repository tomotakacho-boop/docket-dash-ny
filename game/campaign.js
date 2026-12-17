/* Single-player campaign data and local progression (owner: Codex).
   The hub/world and race engine consume this contract; the campaign never changes bar-NY saves. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.campaign.v1';
  var DISTRICTS = [
    { id: 'boroughs', name: 'Borough Circuit', biome: 'urban', course: 'city', description: 'A compact city hub links the first neighborhood routes.', hub: true },
    { id: 'canopy', name: 'Canopy Run', biome: 'jungle', course: 'jungle', description: 'Humid switchbacks, old stone, and a river crossing.' },
    { id: 'manhattan', name: 'Manhattan Grid', biome: 'manhattan', course: 'manhattan', description: 'Long avenues meet tight cross streets and a diagonal boulevard.' },
    { id: 'redline', name: 'Redline Flats', biome: 'desert', course: 'desert', description: 'Open sightlines, hard braking zones, and a dry lakebed.' },
    { id: 'coast', name: 'Tideway', biome: 'coast', course: 'beach', description: 'Cliffside sweepers above a working harbor.' },
    { id: 'summit', name: 'Summit Pass', biome: 'mountain', course: 'mountain', description: 'A long climb followed by a technical descent.' }
  ];
  var MISSIONS = [
    { id: 'boroughs-01', district: 'boroughs', npc: 'mara', title: 'First Shift', track: 'civpro', questions: 6, requires: [],
      brief: 'Follow the broad city bends and bring back a clean first result.', pass: { place: 6, accuracy: 0.50 }, stars: [{ accuracy: 0.50 }, { accuracy: 0.75 }, { place: 3, accuracy: 0.90 }] },
    { id: 'boroughs-02', district: 'boroughs', npc: 'mara', title: 'The Long Block', track: 'contracts', questions: 8, requires: ['boroughs-01'],
      brief: 'Hold a line through the financial district and keep your answers sharp.', pass: { place: 5, accuracy: 0.55 }, stars: [{ accuracy: 0.55 }, { place: 4, accuracy: 0.75 }, { place: 2, accuracy: 0.90 }] },
    { id: 'canopy-01', district: 'canopy', npc: 'imani', title: 'Greenway Trial', track: 'property', questions: 8, requires: ['boroughs-02'],
      brief: 'Drift through the canopy bends and keep enough speed for the climb.', pass: { place: 5, accuracy: 0.60 }, stars: [{ accuracy: 0.60 }, { place: 4, accuracy: 0.80 }, { place: 2, accuracy: 0.90 }] },
    { id: 'canopy-02', district: 'canopy', npc: 'imani', title: 'River Cut', track: 'evidence', questions: 10, requires: ['canopy-01'],
      brief: 'A technical route rewards consistency over risky shortcuts.', pass: { place: 4, accuracy: 0.60 }, stars: [{ accuracy: 0.60 }, { place: 3, accuracy: 0.80 }, { place: 1, accuracy: 0.90 }] },
    { id: 'manhattan-01', district: 'manhattan', npc: 'ada', title: 'Avenue Run', track: 'ny', questions: 10, requires: ['canopy-02'],
      brief: 'Brake before the cross streets and accelerate along the avenues.', pass: { place: 4, accuracy: 0.62 }, stars: [{ accuracy: 0.62 }, { place: 3, accuracy: 0.80 }, { place: 1, accuracy: 0.90 }] },
    { id: 'manhattan-02', district: 'manhattan', npc: 'leo', title: 'Diagonal Dash', track: 'mixed', questions: 12, requires: ['manhattan-01'],
      brief: 'Follow the diagonal boulevard through a sequence of tight turns.', pass: { place: 4, accuracy: 0.65 }, stars: [{ accuracy: 0.65 }, { place: 3, accuracy: 0.82 }, { place: 1, accuracy: 0.92 }] },
    { id: 'redline-01', district: 'redline', npc: 'sol', title: 'Dry Lake Qualifier', track: 'torts', questions: 10, requires: ['manhattan-02'],
      brief: 'Carry speed across the flats, then brake early for the hairpins.', pass: { place: 4, accuracy: 0.65 }, stars: [{ accuracy: 0.65 }, { place: 3, accuracy: 0.80 }, { place: 1, accuracy: 0.90 }] },
    { id: 'redline-02', district: 'redline', npc: 'sol', title: 'Dust to Dust', track: 'crim', questions: 12, requires: ['redline-01'],
      brief: 'A full-length event tests both race pace and recall under pressure.', pass: { place: 3, accuracy: 0.65 }, stars: [{ accuracy: 0.65 }, { place: 2, accuracy: 0.80 }, { place: 1, accuracy: 0.92 }] },
    { id: 'coast-01', district: 'coast', npc: 'bea', title: 'Harbor Approach', track: 'ny', questions: 10, requires: ['redline-02'],
      brief: 'Read the camber on the cliff road and stay composed near the water.', pass: { place: 4, accuracy: 0.70 }, stars: [{ accuracy: 0.70 }, { place: 3, accuracy: 0.82 }, { place: 1, accuracy: 0.92 }] },
    { id: 'coast-02', district: 'coast', npc: 'bea', title: 'Night Ferry', track: 'mixed', questions: 12, requires: ['coast-01'],
      brief: 'A mixed-subject night race opens the final mountain invitation.', pass: { place: 3, accuracy: 0.70 }, stars: [{ accuracy: 0.70 }, { place: 2, accuracy: 0.82 }, { place: 1, accuracy: 0.92 }] },
    { id: 'summit-01', district: 'summit', npc: 'kenji', title: 'Switchback Check', track: 'conlaw', questions: 12, requires: ['coast-02'],
      brief: 'Climb cleanly; smooth drifting matters more than top speed here.', pass: { place: 3, accuracy: 0.72 }, stars: [{ accuracy: 0.72 }, { place: 2, accuracy: 0.84 }, { place: 1, accuracy: 0.94 }] },
    { id: 'summit-02', district: 'summit', npc: 'kenji', title: 'City-to-Summit Grand Prix', track: 'mixed', questions: 15, requires: ['summit-01'],
      brief: 'The season finale combines every discipline you have learned.', pass: { place: 3, accuracy: 0.75 }, stars: [{ accuracy: 0.75 }, { place: 2, accuracy: 0.86 }, { place: 1, accuracy: 0.95 }] }
  ];
  var NPCS = [
    { id: 'mara', name: 'Mara Velez', role: 'route steward', district: 'boroughs', greeting: 'The city circuit is open. Prove you can finish cleanly, then I will point you toward the next district.' },
    { id: 'imani', name: 'Imani Okafor', role: 'trail mechanic', district: 'canopy', greeting: 'The canopy route is fast only if you respect its corners. Bring back a solid result and I will show you the river cut.' },
    { id: 'ada', name: 'Ada Mercer', role: 'avenue dispatcher', district: 'manhattan', greeting: 'Welcome to the grid. Brake early at the intersections and take the long avenues cleanly.' },
    { id: 'leo', name: 'Leo Navarro', role: 'boulevard marshal', district: 'manhattan', greeting: 'Broadway cuts across the grid. Show me a clean diagonal run and I will clear your desert invitation.' },
    { id: 'sol', name: 'Sol Reyes', role: 'desert marshal', district: 'redline', greeting: 'Out here, speed is easy. Consistency is the hard part. Clear the qualifier to earn the longer event.' },
    { id: 'bea', name: 'Bea Chen', role: 'harbor captain', district: 'coast', greeting: 'The cliff road rewards patience. Earn your night invitation and the mountain crew will meet you.' },
    { id: 'kenji', name: 'Kenji Sato', role: 'summit champion', district: 'summit', greeting: 'You have made it to the final climb. Two events stand between you and the season title.' }
  ];

  function readStore() {
    var raw = null;
    try { raw = root.localStorage && root.localStorage.getItem(KEY); } catch (e) {}
    var s; try { s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
    var out = { results: {} };
    if (s && s.results && typeof s.results === 'object' && !Array.isArray(s.results)) {
      Object.keys(s.results).forEach(function (id) {
        var r = s.results[id];
        if (!MISSION_BY_ID[id] || !r || typeof r !== 'object') return;
        out.results[id] = { stars: integer(r.stars, 0, 3), bestPlace: integer(r.bestPlace, 1, 99), bestAccuracy: number(r.bestAccuracy, 0, 1) };
      });
    }
    return out;
  }
  function integer(v, min, max) { v = Number(v); return isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : min; }
  function number(v, min, max) { v = Number(v); return isFinite(v) ? Math.max(min, Math.min(max, v)) : min; }
  var MISSION_BY_ID = Object.create(null); MISSIONS.forEach(function (m) { MISSION_BY_ID[m.id] = m; });
  var NPC_BY_ID = Object.create(null); NPCS.forEach(function (n) { NPC_BY_ID[n.id] = n; });
  function state() { return readStore(); }
  function unlocked(id, s) {
    var m = MISSION_BY_ID[id]; if (!m) return false;
    s = s || state(); return m.requires.every(function (r) { return !!s.results[r]; });
  }
  function evaluate(id, result) {
    var m = MISSION_BY_ID[id]; if (!m || !result || typeof result !== 'object') return { passed: false, stars: 0 };
    var place = integer(result.place, 1, 99), accuracy = number(result.accuracy, 0, 1);
    var passed = place <= m.pass.place && accuracy >= m.pass.accuracy;
    var stars = 0;
    if (passed) { stars = 1; m.stars.forEach(function (rule, i) { if ((rule.place === undefined || place <= rule.place) && accuracy >= rule.accuracy) stars = Math.max(stars, i + 1); }); }
    return { passed: passed, stars: stars, place: place, accuracy: accuracy };
  }
  function record(id, result) {
    if (!unlocked(id)) return { passed: false, stars: 0, locked: true };
    var outcome = evaluate(id, result); if (!outcome.passed) return outcome;
    var s = state(), old = s.results[id];
    s.results[id] = { stars: Math.max(outcome.stars, old ? old.stars : 0), bestPlace: Math.min(outcome.place, old ? old.bestPlace : 99), bestAccuracy: Math.max(outcome.accuracy, old ? old.bestAccuracy : 0) };
    try { if (root.localStorage) root.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    outcome.unlocked = MISSIONS.filter(function (m) { return m.requires.indexOf(id) >= 0; }).map(function (m) { return m.id; });
    return outcome;
  }
  function mission(id) { var m = MISSION_BY_ID[id]; return m ? JSON.parse(JSON.stringify(m)) : null; }
  var api = { districts: DISTRICTS, npcs: NPCS, missions: MISSIONS, getMission: mission, getNpc: function (id) { return NPC_BY_ID[id] ? JSON.parse(JSON.stringify(NPC_BY_ID[id])) : null; },
    state: state, isUnlocked: unlocked, evaluate: evaluate, record: record, reset: function () { try { if (root.localStorage) root.localStorage.removeItem(KEY); } catch (e) {} } };
  root.DDCampaign = api;
  /* Campaign courses change geometry while the original track keeps its exam and save identity. */
  var D = root.DD, districtById = Object.create(null);
  DISTRICTS.forEach(function (d) { districtById[d.id] = d; });
  function course() {
    var m = D && D.cityRace && MISSION_BY_ID[D.cityMission], d = m && districtById[m.district];
    return d && root.DDTracks && root.DDTracks[d.course] ? d.course : null;
  }
  var urbanLooks = {
    city: { top: '#438bd0', hor: '#e8d2b3', ground: 'city', night: .08, pal: ['#b86f53','#d09b75','#8e796d','#c1a78d'], kit: { tower: .55, tree: .3, lamp: .15 }, h: [20, 75], accent: '#f4bd4f', taxis: true },
    manhattan: { top: '#477db0', hor: '#dce5ed', ground: 'city', night: .15, pal: ['#627889','#84939e','#a39889','#506675'], kit: { tower: .86, lamp: .14 }, h: [65, 210], accent: '#f4c44e', taxis: true, skyline: true }
  };
  if (D && typeof D.buildWorld === 'function' && D.TH) {
    var buildWorld = D.buildWorld;
    D.buildWorld = function (track) {
      var look = urbanLooks[course()], id = track && track.id, previous = D.TH[id];
      if (!look || !id) return buildWorld.apply(this, arguments);
      D.TH[id] = Object.assign({}, previous || D.TH.mixed, look);
      try { return buildWorld.apply(this, arguments); }
      finally { if (previous) D.TH[id] = previous; else delete D.TH[id]; }
    };
  }
  if (D && typeof D.buildPath === 'function') {
    var buildPath = D.buildPath;
    D.buildPath = function (track) {
      var id = course();
      var result = buildPath.call(this, id ? Object.assign({}, track, { id: id }) : track);
      D._campaignCourse = id;
      return result;
    };
  }
  if (D && typeof D.startRace === 'function') {
    var startRace = D.startRace;
    D.startRace = function (track, daily) {
      if (D.track === track && D.world && (D._campaignCourse || null) !== course() && typeof D.buildWorld === 'function') D.buildWorld(track);
      return startRace.apply(this, arguments);
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Campaign compat layer (owner: Claude). Load AFTER campaign.js (Codex).
   Augments window.DDCampaign with the person-centric API the UI uses (chapters, npc, available, nextHint,
   setChapter, complete). Only ADDS members that are missing; never replaces Codex's own. Progress lives in
   Codex's store ('docketdash.campaign.v1', via record()), so city.js and the UI always agree.
   A UI "npc" is a PERSON (Codex npcs). Their current race is their first not-done mission (replay of the last when all done).
   Only the story-map choice is stored here, under 'docketdash.campaign.ui'. */
(function (root) {
  'use strict';
  var C = root.DDCampaign;
  if (!C || !Array.isArray(C.missions) || !Array.isArray(C.districts) || !Array.isArray(C.npcs) ||
      typeof C.state !== 'function' || typeof C.isUnlocked !== 'function' || typeof C.record !== 'function') return;
  var UI_KEY = 'docketdash.campaign.ui';

  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function results() { var s = safe(function () { return C.state(); }, null); return s && s.results && typeof s.results === 'object' ? s : { results: {} }; }
  function isDone(id, s) { return !!(s.results && Object.prototype.hasOwnProperty.call(s.results, id) && s.results[id]); }
  function starsOf(id, s) { var r = isDone(id, s) ? s.results[id] : null; return r ? Math.max(0, Math.min(3, Math.floor(Number(r.stars) || 0))) : 0; }
  function personOf(id) { for (var i = 0; i < C.npcs.length; i++) if (C.npcs[i].id === id) return C.npcs[i]; return null; }
  function districtOf(id) { for (var i = 0; i < C.districts.length; i++) if (C.districts[i].id === id) return C.districts[i]; return null; }
  function missionById(id) { for (var i = 0; i < C.missions.length; i++) if (C.missions[i].id === id) return C.missions[i]; return null; }
  function missionsOf(personId) { return C.missions.filter(function (m) { return m.npc === personId; }); }
  function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }

  /* keep a spoken line at 14 words or fewer */
  function clip(text, n) {
    var w = clean(text).split(' ').filter(Boolean);
    if (!w.length) return '';
    if (w.length <= n) return w.join(' ');
    return w.slice(0, n).join(' ').replace(/[,;:.\-\u2013\u2014]+$/, '') + '.';
  }
  function sentences(text) { var m = clean(text).match(/[^.!?]+[.!?]+/g); return (m && m.length ? m : [clean(text)]).map(clean).filter(Boolean); }

  /* current mission of a person: first not-done; when all done, replay the last */
  function current(personId, s) {
    var list = missionsOf(personId);
    if (!list.length) return null;
    for (var i = 0; i < list.length; i++) {
      if (!isDone(list[i].id, s)) return { mission: list[i], index: i, done: false, locked: !C.isUnlocked(list[i].id, s), list: list };
    }
    return { mission: list[list.length - 1], index: list.length - 1, done: true, locked: false, list: list };
  }
  function prevTitle(m) {
    var req = m.requires && m.requires[0], p = req && missionById(req);
    return p ? p.title : '';
  }
  function raceOf(m) {
    var q = Math.max(1, Math.floor(Number(m.questions) || 1));
    return { track: m.track, laps: 3, minPlace: m.pass.place, minCorrect: Math.min(q, Math.max(0, Math.ceil(m.pass.accuracy * q - 1e-9))), of: q, ai: 0.8, mission: m.id };
  }
  function subjectOf(m) {
    var T = root.DD && root.DD.TRACKS;
    if (Array.isArray(T)) for (var i = 0; i < T.length; i++) if (T[i] && T[i].id === m.track && T[i].subject) return String(T[i].subject);
    return '';
  }
  function linesFor(p, cur) {
    var m = cur.mission, race = raceOf(m), first = cur.index === 0 && !cur.done;
    var intro = [];
    if (first && p.greeting) intro.push(clip(sentences(p.greeting)[0], 14));
    else intro.push(clip((cur.done ? 'Want another run at ' : 'Ready for ') + m.title + '?', 14));
    intro.push(clip(m.brief || ('Race ' + m.title + '.'), 14));
    var success = [clip('Well driven. ' + m.title + ' is done.', 14)];
    var nxt = cur.list[cur.index + 1];
    success.push(clip(nxt ? 'Come back soon for ' + nxt.title + '.' : 'That was my last route for you.', 14));
    var fail = [clip('Not quite on ' + m.title + '.', 14),
      clip('Finish top ' + race.minPlace + ' and answer ' + race.minCorrect + ' of ' + race.of + ' right.', 14)];
    return { intro: intro.filter(Boolean), success: success.filter(Boolean), fail: fail.filter(Boolean) };
  }
  function hintFor(p, cur) {
    if (cur.locked) { var t = prevTitle(cur.mission); return t ? 'Clear ' + t + ' first.' : 'Not open yet.'; }
    if (cur.done) return 'All routes cleared. Replay any time.';
    return 'Go see ' + p.name + ' about ' + cur.mission.title;
  }
  function lastOfDistrict(did) {
    var l = C.missions.filter(function (m) { return m.district === did; });
    return l.length ? l[l.length - 1] : null;
  }
  function build(p, s) {
    var cur = current(p.id, s), out = {
      id: p.id, name: p.name, role: p.role, district: p.district, subject: '', intro: [], success: [], fail: [], hint: '',
      race: null, requires: [], available: false, done: false, stars: 0, bestStars: 0, locked: false, lockReason: '', boss: false, missionId: null, title: ''
    };
    if (!cur) { out.locked = true; out.lockReason = 'No route from here.'; out.hint = out.lockReason; return out; }
    var m = cur.mission, lines = linesFor(p, cur), lastDone = 0;
    cur.list.forEach(function (x) { if (isDone(x.id, s)) lastDone = starsOf(x.id, s); });
    out.subject = subjectOf(m); out.intro = lines.intro; out.success = lines.success; out.fail = lines.fail;
    out.race = raceOf(m); out.missionId = m.id; out.title = m.title; out.done = cur.done; out.locked = cur.locked;
    out.available = !cur.done && !cur.locked; out.hint = hintFor(p, cur);
    out.lockReason = cur.locked ? out.hint : '';
    out.stars = starsOf(m.id, s); out.bestStars = out.stars; out.listStars = lastDone;
    out.requires = (m.requires || []).map(function (r) { var q = missionById(r); return q ? q.npc : null; })
      .filter(function (id, i, a) { return id && id !== p.id && a.indexOf(id) === i; });
    var last = lastOfDistrict(m.district); out.boss = !!(last && last.npc === p.id);
    return out;
  }
  /* persons in mission order of their current mission, for "who next" */
  function orderedPersons(s) {
    var seen = {}, list = [];
    C.missions.forEach(function (m) { if (!seen[m.npc] && personOf(m.npc)) { seen[m.npc] = 1; list.push(personOf(m.npc)); } });
    C.npcs.forEach(function (p) { if (!seen[p.id]) { seen[p.id] = 1; list.push(p); } });
    return list;
  }
  function availableIds(s) {
    var items = [];
    orderedPersons(s).forEach(function (p) {
      var cur = current(p.id, s);
      if (cur && !cur.done && !cur.locked) items.push({ id: p.id, at: C.missions.indexOf(cur.mission) });
    });
    items.sort(function (a, b) { return a.at - b.at; });
    return items.map(function (x) { return x.id; });
  }
  function districtUnlocked(did, s) {
    return C.missions.some(function (m) { return m.district === did && C.isUnlocked(m.id, s); });
  }
  function personsOfDistrict(did) {
    var ids = [];
    C.missions.forEach(function (m) { if (m.district === did && ids.indexOf(m.npc) < 0 && personOf(m.npc)) ids.push(m.npc); });
    C.npcs.forEach(function (p) { if (p.district === did && ids.indexOf(p.id) < 0) ids.push(p.id); });
    return ids;
  }

  function readUi() {
    var raw = null, o = null;
    try { raw = root.localStorage && root.localStorage.getItem(UI_KEY); } catch (e) {}
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  }

  var add = {
    chapters: function () {
      var s = results();
      return C.districts.map(function (d) {
        var last = lastOfDistrict(d.id), unlocked = districtUnlocked(d.id, s);
        return { id: d.id, name: d.name, biome: d.biome, blurb: d.description || d.biome, hub: !!d.hub,
          unlocked: unlocked, locked: !unlocked, boss: last ? last.npc : null,
          npcs: personsOfDistrict(d.id).map(function (id) { var b = build(personOf(id), s); b.stars = b.listStars; return b; }) };
      });
    },
    npc: function (id) { var p = typeof id === 'string' ? personOf(id) : null; return p ? build(p, results()) : null; },
    available: function () { return availableIds(results()).map(function (id) { return build(personOf(id), results()); }); },
    nextHint: function () {
      var s = results(), ids = availableIds(s); if (!ids.length) return null;
      var n = build(personOf(ids[0]), s);
      return { id: n.id, name: n.name, hint: 'Go see ' + n.name + ' about ' + n.title };
    },
    setChapter: function (id) {
      if (typeof id !== 'string' || !districtOf(id)) return false;
      try { if (root.localStorage) root.localStorage.setItem(UI_KEY, JSON.stringify({ chapter: id })); return true; } catch (e) { return false; }
    },
    currentChapter: function () {
      var s = results(), ui = readUi();
      if (typeof ui.chapter === 'string' && districtOf(ui.chapter) && districtUnlocked(ui.chapter, s)) return ui.chapter;
      var ids = availableIds(s);
      if (ids.length) { var cur = current(ids[0], s); if (cur) return cur.mission.district; }
      for (var i = C.districts.length - 1; i >= 0; i--) if (districtUnlocked(C.districts[i].id, s)) return C.districts[i].id;
      return C.districts[0] ? C.districts[0].id : null;
    },
    complete: function (npcId, result) {
      var s0 = results(), p = typeof npcId === 'string' ? personOf(npcId) : null, none = { passed: false, stars: 0, unlocked: [], next: add.nextHint(), chapterDone: false };
      if (!p) return none;
      var cur = current(p.id, s0);
      if (!cur || cur.locked) return none;
      var r = result && typeof result === 'object' ? result : {}, total = Number(r.total), correct = Number(r.correct), place = Number(r.place);
      var acc = isFinite(total) && total > 0 && isFinite(correct) ? Math.max(0, Math.min(1, correct / total)) : 0;
      var rec = C.record(cur.mission.id, { place: isFinite(place) && place >= 1 ? place : 99, accuracy: acc });
      if (!rec || !rec.passed) return { passed: false, stars: 0, unlocked: [], next: add.nextHint(), chapterDone: false };
      var s1 = results(), before = availableIds(s0), after = availableIds(s1);
      var unlocked = after.filter(function (id) { return before.indexOf(id) < 0; });
      var chapterDone = C.missions.filter(function (m) { return m.district === cur.mission.district; }).every(function (m) { return isDone(m.id, s1); });
      return { passed: true, stars: rec.stars || 0, unlocked: unlocked, next: add.nextHint(), chapterDone: chapterDone, missionId: cur.mission.id };
    }
  };
  Object.keys(add).forEach(function (k) { if (typeof C[k] === 'undefined') C[k] = add[k]; });
  /* internal references use `add` so they keep working even if Codex later defines one of these names */
  C._compat = true;
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);

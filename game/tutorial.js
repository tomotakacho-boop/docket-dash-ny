/* Tutorial race mode (owner: Grok). T-150..T-153.
   Entry: DD.startTutorial() and ?tutorial=1. Uses track id "tutorial" from DDTracks
   and the tut- questions in DDTutorialQuestions. Does not write SRS, retainer, or progress.
   Events: window CustomEvent "ddtutorial" with detail.type as in docs/18. */
(function (root) {
  'use strict';
  var DD = root.DD = root.DD || {};
  var api = {
    on: false,
    phase: 0,
    steerT: 0,
    rivalsOn: false,
    boxArmed: false,
    boxDone: false,
    boxFrac: 0.64,
    boxAt: 0,
    pendingRetry: false,
    result: null
  };
  var fired = {};
  var qI = null;

  function lesson() {
    var pack = root.DDTracks && root.DDTracks.tutorial;
    return (DD.S && DD.S.lesson) || (pack && pack.lesson) || null;
  }
  function bank() {
    var src = root.DDTutorialQuestions;
    if (!Array.isArray(src)) return [];
    return src.filter(function (q) {
      return q && q.t === 'tutorial' && String(q.id || '').indexOf('tut-') === 0 && q.a && Array.isArray(q.d);
    });
  }
  function emit(type, extra) {
    var detail = { type: type };
    if (extra) Object.keys(extra).forEach(function (k) { detail[k] = extra[k]; });
    try {
      var Ev = root.CustomEvent;
      if (Ev && root.dispatchEvent) root.dispatchEvent(new Ev('ddtutorial', { detail: detail }));
    } catch (e) {}
  }
  function once(type, extra) {
    if (fired[type]) return;
    fired[type] = 1;
    emit(type, extra);
  }
  function pick(advance) {
    var list = bank();
    if (!list.length) return null;
    if (qI == null) {
      qI = 0;
      for (var i = 0; i < list.length; i++) if (list[i].id === 'tut-docket-item') qI = i;
    } else if (advance) qI = (qI + 1) % list.length;
    return list[qI];
  }
  function ask(retry) {
    var q = pick(!!retry);
    if (!q || typeof DD.askQuestion !== 'function') return;
    DD.byId = DD.byId || {};
    DD.byId[q.id] = q;
    if (DD.SUBJECT) DD.SUBJECT.tutorial = 'Tutorial';
    DD.queue = [{ q: q, rematch: false }];
    DD.qPtr = 0;
    api.asking = true;
    DD.askQuestion();
  }
  function placeBox(frac) {
    if (!DD.live || !DD.live.boxes || !DD.live.boxes[0] || !DD.frame || !DD.S || !DD.S.len) return;
    var row = DD.live.boxes[0], s = frac * DD.S.len;
    row.s = s; row.hideT = 0;
    try {
      DD.frame(s, DD.F1);
      (row.m || []).forEach(function (mesh, j) {
        var lane = (DD.LANES && DD.LANES[j]) || 0;
        mesh.position.copy(DD.F1.p).addScaledVector(DD.F1.r, lane * DD.HALF);
        mesh.position.y = DD.F1.p.y + 2.5;
        mesh.visible = true;
      });
      for (var i = 1; i < DD.live.boxes.length; i++) DD.live.boxes[i].hideT = 1e9;
    } catch (e) {}
  }
  function markTurn() {
    var L = lesson();
    if (!L || !L.driftTurn || !DD.T || !DD.world || !DD.frame || !DD.S || !DD.S.len) return;
    var a = +L.driftTurn[0], b = +L.driftTurn[1];
    if (!(b > a)) return;
    try {
      var geo = new DD.T.ConeGeometry(1.1, 3.2, 6);
      var mat = new DD.T.MeshStandardMaterial({ color: '#39e5ff', emissive: '#39e5ff', emissiveIntensity: 0.35 });
      var step = Math.max(16, (b - a) * DD.S.len / 8);
      for (var s = a * DD.S.len; s <= b * DD.S.len; s += step) {
        DD.frame(s, DD.F1);
        var cone = new DD.T.Mesh(geo, mat);
        cone.position.copy(DD.F1.p).addScaledVector(DD.F1.r, DD.HALF * 0.92);
        cone.position.y = DD.F1.p.y + 1.6;
        DD.world.add(cone);
      }
    } catch (e) {}
  }
  function armBox() {
    var L = lesson();
    var frac = L && typeof L.boxLine === 'number' ? L.boxLine : api.boxFrac;
    api.forceBox(frac);
    if (DD.S && DD.S.len) {
      var at = Math.floor(DD.dist / DD.S.len) * DD.S.len + api.boxFrac * DD.S.len;
      if (at < DD.dist + 12) at += DD.S.len;
      api.boxAt = at;
    }
    api.boxArmed = true;
    api.boxDone = false;
  }
  function end(result) {
    if (api._ending) return;
    api._ending = true;
    var was = api.on;
    api.on = false;
    api.result = result === 'skipped' ? 'skipped' : 'done';
    try {
      var ui = root.DDUI && root.DDUI.tutorial;
      if (ui && ui.isActive && ui.isActive()) ui.stop();
    } catch (e) {}
    if (was && DD.state !== 'menu' && typeof DD.toMenu === 'function') DD.toMenu();
    api._ending = false;
  }
  function hookFinish() {
    if (api._hooked) return;
    var ui = root.DDUI && root.DDUI.tutorial;
    if (!ui || typeof ui.onFinish !== 'function') return;
    api._hooked = true;
    ui.onFinish(function (result) { end(result === 'skipped' ? 'skipped' : 'done'); });
  }
  function openUi() {
    if (!api.on) return;
    var ui = root.DDUI && root.DDUI.tutorial;
    if (!ui || typeof ui.start !== 'function') return;
    if (ui.isActive && ui.isActive()) return;
    api._suppress = true;
    try { ui.start(); } catch (e) {}
    api._suppress = false;
  }
  function track() {
    return { id: 'tutorial', name: 'Driving school', subject: 'How to race', place: 'A wide practice oval', seed: 3 };
  }

  api.questions = bank;
  api.forceBox = function (frac) {
    var f = +frac;
    if (!isFinite(f)) f = 0.64;
    api.boxFrac = Math.max(0.02, Math.min(0.96, f));
    placeBox(api.boxFrac);
    return api.boxFrac;
  };
  api.rivals = function (on) {
    api.rivalsOn = !!on;
    if (!on) { if (api.on) DD.rivals = []; return false; }
    if (!api.on) return true;
    if (DD.rivals && DD.rivals.length) return true;
    var src = [];
    try { src = (typeof DD.field === 'function' ? DD.field() : DD.RIVALS || []).slice(0, 2); } catch (e) { src = (DD.RIVALS || []).slice(0, 2); }
    var pace = 0.7, dist = DD.dist || 0;
    DD.rivals = src.map(function (r, i) {
      return {
        name: r.name, color: r.color, kind: r.kind, slot: i, steer: 0,
        z: dist + 22 + i * 16, off: i ? 0.28 : -0.28, lane: i % 3,
        speed: (DD.MAXS || 76) * pace, boostT: 0, slowT: 0, spinT: 0,
        next: 99, done: 0, k: pace, acc: 0.35, tutPace: pace,
        kart: DD.live && DD.live.karts ? DD.live.karts[i] : null
      };
    });
    return DD.rivals.length === 2;
  };
  api.noteDrift = function () { if (!api.on) return; once('driftStart'); api.phase = Math.max(api.phase, 2); };
  api.noteMini = function (tier) {
    if (!api.on) return;
    var n = tier | 0;
    if (n < 1) return;
    if (!fired.miniturbo) { fired.miniturbo = 1; emit('miniturbo', { tier: n }); }
    api.phase = Math.max(api.phase, 3);
    if (!api.boxArmed) armBox();
  };
  api.tick = function (dt) {
    if (!api.on || DD.state !== 'race' || !DD.keys) return;
    if (DD.keys.left || DD.keys.right) api.steerT += dt; else api.steerT = 0;
    if (api.steerT > 0.4) { once('steer'); api.phase = Math.max(api.phase, 1); }
    if (DD.keys.brake) { once('brake'); api.phase = Math.max(api.phase, 1); }
  };
  api.tryBox = function (prev) {
    if (!api.on || !api.boxArmed || api.boxDone || DD.state !== 'race') return false;
    if (prev < api.boxAt && DD.dist >= api.boxAt) {
      api.boxDone = true;
      emit('boxHit');
      ask(false);
      return true;
    }
    return false;
  };
  api.noteProgress = function (prev) {
    if (!api.on || !DD.S || !DD.S.len || api.phase < 5 || fired.finish) return;
    var prevL = Math.floor(Math.max(0, prev) / DD.S.len);
    var nowL = Math.floor(Math.max(0, DD.dist) / DD.S.len);
    if (nowL > prevL) {
      emit('lap');
      emit('finish');
      fired.lap = 1;
      fired.finish = 1;
    }
  };
  api.answered = function (ok) {
    if (!api.on) return;
    emit('answered', { ok: !!ok });
    if (!ok) api.pendingRetry = true;
    else { api.pendingRetry = false; api.phase = Math.max(api.phase, 4); }
  };

  function wrap() {
    if (api._wrapped || typeof DD.answer !== 'function') return;
    api._wrapped = true;
    var answer = DD.answer, resume = DD.resume, useItem = DD.useItem, toMenu = DD.toMenu;
    DD.answer = function (i) {
      var before = DD.items ? DD.items.length : 0;
      answer.apply(this, arguments);
      if (!api.on) return;
      api.answered(!!(DD.cur && DD.cur.ok));
      if (DD.cur && DD.cur.ok && DD.items && DD.items.length > before) emit('itemGot', { id: DD.items[DD.items.length - 1] });
    };
    DD.resume = function () {
      var retry = api.on && api.pendingRetry;
      resume.apply(this, arguments);
      if (retry && api.on) { api.pendingRetry = false; ask(true); }
    };
    DD.useItem = function () {
      var id = DD.items && DD.items[0], n = DD.items ? DD.items.length : 0;
      useItem.apply(this, arguments);
      if (api.on && n && DD.items && DD.items.length < n) {
        emit('itemUsed', { id: id });
        api.phase = Math.max(api.phase, 5);
        if (!api.rivalsOn) api.rivals(true);
      }
    };
    DD.toMenu = function () {
      var was = api.on;
      api.on = false;
      if (was && !api._ending) {
        try {
          var ui = root.DDUI && root.DDUI.tutorial;
          if (ui && ui.isActive && ui.isActive()) ui.stop();
        } catch (e) {}
      }
      return toMenu.apply(this, arguments);
    };
  }

  DD.startTutorial = function () {
    wrap();
    hookFinish();
    if (api._suppress) return;
    if (api.on && DD.state === 'race') return;
    fired = {}; qI = null; api.steerT = 0; api.phase = 0; api.pendingRetry = false;
    api.boxArmed = false; api.boxDone = false; api.rivalsOn = false; api.result = null; api.on = true;
    var t = track();
    if (DD.SUBJECT) DD.SUBJECT.tutorial = 'Tutorial';
    if (typeof DD.buildWorld === 'function') DD.buildWorld(t);
    DD.track = t;
    DD.raceDaily = false;
    DD.reviewList = null;
    var len = DD.S && DD.S.len > 0 ? DD.S.len : 1000;
    DD.dist = len * 0.05; DD.d = 0; DD.speed = (DD.MAXS || 76) * 0.6;
    DD.boostT = 0; DD.stunT = 0; DD.steerV = 0; DD.driftDir = 0; DD.driftT = 0; DD.hop = 0; DD.slip = 0;
    DD.raceT = 0; DD.gateIdx = 1e9; DD.padIdx = 1e9; DD.qPtr = 0; DD.streak = 0;
    DD.items = []; DD.log = []; DD.cur = null; DD.lastLap = 1; DD.finT = 0;
    DD.bagels = 0; DD.finalPlace = 0; DD.airT = -1; DD.jumpIdx = 1e9; DD.rivals = [];
    if (DD.seen && DD.seen.clear) DD.seen.clear();
    if (DD.live && DD.live.karts) DD.live.karts.forEach(function (k) { if (k && k.g) k.g.visible = false; });
    var L = lesson();
    if (L && typeof L.boxLine === 'number') { api.boxFrac = L.boxLine; placeBox(L.boxLine); }
    markTurn();
    ['#menu', '#results', '#quiz', '#intro', '#count'].forEach(function (s) { if (DD.show) DD.show(s, false); });
    if (DD.show) { DD.show('#hud', true); DD.show('#touch', true); DD.show('#fx', true); }
    DD.state = 'race'; DD.camInit = false;
    try { if (typeof DD.audio === 'function') DD.audio(); if (DD.Music && DD.Music.start) DD.Music.start('tutorial'); } catch (e) {}
    if (root.setTimeout) root.setTimeout(openUi, 0);
  };
  DD.tutorial = api;

  wrap();
  if (root.setTimeout) root.setTimeout(function () {
    hookFinish();
    try {
      var q = new URLSearchParams(root.location && root.location.search || '');
      if (q.get('tutorial') === '1') DD.startTutorial();
    } catch (e) {}
  }, 0);

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Walkable city hub (owner: Grok). Door into the current races.
   Progression is window.DDCampaign only. This file does not write bar-NY saves.
   Claude owns the menu: call DD.enterCity() from Single Player. */
(function (root) {
  'use strict';
  var WALK = 2.05, BACK = 1.15, ACC = 3.1, STOP = 8.4, YAW_RATE = 1.65, YAW_ACC = 6;
  var TALK_R = 2.2, PLAYER_R = 0.36;

  function accuracyFromLog(log) {
    if (!log || !log.length) return 0;
    var order = [], firstOk = Object.create(null);
    for (var i = 0; i < log.length; i++) {
      var l = log[i];
      if (!l || !l.q || l.q.id == null) continue;
      var id = l.q.id;
      if (!Object.prototype.hasOwnProperty.call(firstOk, id)) {
        firstOk[id] = !!l.ok;
        order.push(id);
      }
    }
    if (!order.length) return 0;
    var n = 0;
    for (var j = 0; j < order.length; j++) if (firstOk[order[j]]) n++;
    return n / order.length;
  }

  /* Signed throttle (-1..1) and yaw (-1..1). Speed eases. It does not snap. */
  function stepBody(b, input, dt) {
    dt = Math.max(0, Math.min(0.05, +dt || 0));
    var throttle = +input.throttle || 0, yawIn = +input.yaw || 0;
    if (throttle > 1) throttle = 1; if (throttle < -1) throttle = -1;
    if (yawIn > 1) yawIn = 1; if (yawIn < -1) yawIn = -1;
    var yk = 1 - Math.exp(-YAW_ACC * dt);
    b.yawVel += (yawIn * YAW_RATE - b.yawVel) * yk;
    b.yaw += b.yawVel * dt;
    var mag = throttle >= 0 ? throttle * WALK : throttle * BACK;
    var fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    var rate = throttle !== 0 ? ACC : STOP;
    var k = 1 - Math.exp(-rate * dt);
    b.vx += (fx * mag - b.vx) * k;
    b.vz += (fz * mag - b.vz) * k;
    if (throttle > 0) {
      var along = b.vx * fx + b.vz * fz;
      var blend = 1 - Math.exp(-4 * dt);
      b.vx += (fx * Math.max(along, 0) - b.vx) * blend;
      b.vz += (fz * Math.max(along, 0) - b.vz) * blend;
    }
    return b;
  }

  function nextMission(camp) {
    if (!camp || !camp.missions || typeof camp.state !== 'function' || typeof camp.isUnlocked !== 'function') return null;
    var s = camp.state();
    for (var i = 0; i < camp.missions.length; i++) {
      var m = camp.missions[i];
      if (camp.isUnlocked(m.id, s) && !(s.results && s.results[m.id])) return camp.getMission ? camp.getMission(m.id) : m;
    }
    return null;
  }

  function openForNpc(camp, npcId) {
    if (!camp || !camp.missions || typeof camp.state !== 'function') return null;
    var s = camp.state();
    for (var i = 0; i < camp.missions.length; i++) {
      var m = camp.missions[i];
      if (m.npc !== npcId) continue;
      if (camp.isUnlocked(m.id, s) && !(s.results && s.results[m.id])) return camp.getMission ? camp.getMission(m.id) : m;
    }
    return null;
  }

  function walkInput(held, keys, talkOpen) {
    var throttle = 0, yawIn = 0;
    if (talkOpen) return { throttle: 0, yaw: 0 };
    held = held || {};
    keys = keys || {};
    if (held.ArrowUp || keys.drift) throttle += 1;
    if (held.ArrowDown || keys.brake) throttle -= 1;
    if (held.ArrowRight || keys.right) yawIn += 1;
    if (held.ArrowLeft || keys.left) yawIn -= 1;
    if (throttle > 1) throttle = 1;
    if (throttle < -1) throttle = -1;
    if (yawIn > 1) yawIn = 1;
    if (yawIn < -1) yawIn = -1;
    return { throttle: throttle, yaw: yawIn };
  }

  function snapshotLook(scene, bloom) {
    if (!scene) return null;
    return {
      fog: scene.fog,
      background: scene.background,
      bloom: bloom ? { strength: bloom.strength, threshold: bloom.threshold, radius: bloom.radius } : null
    };
  }

  function missionFor(camp, npcId, race) {
    race = race || {};
    if (camp && race.mission && typeof camp.getMission === 'function') {
      var named = camp.getMission(race.mission);
      if (named && (!npcId || named.npc === npcId)) return named;
    }
    if (camp && typeof openForNpc === 'function') return openForNpc(camp, npcId);
    return null;
  }

  function campaignResult(log, place, bagels) {
    var ids = [], first = Object.create(null);
    (log || []).forEach(function (l) {
      if (!l || !l.q || l.q.id == null) return;
      if (!Object.prototype.hasOwnProperty.call(first, l.q.id)) { first[l.q.id] = !!l.ok; ids.push(l.q.id); }
    });
    var correct = 0;
    for (var i = 0; i < ids.length; i++) if (first[ids[i]]) correct++;
    var total = ids.length;
    return {
      place: place >= 1 ? place : 1,
      correct: correct,
      total: total,
      bagels: bagels || 0,
      wrong: total - correct,
      accuracy: total ? correct / total : 0
    };
  }

  function cityManaged(el) {
    return !!(el && el.getAttribute && el.getAttribute('data-city-managed') != null);
  }

  function applyLook(scene, bloom, snap) {
    if (!scene || !snap) return;
    scene.fog = snap.fog;
    scene.background = snap.background;
    if (bloom && snap.bloom) {
      bloom.strength = snap.bloom.strength;
      bloom.threshold = snap.bloom.threshold;
      bloom.radius = snap.bloom.radius;
    }
  }

  var logic = {
    accuracyFromLog: accuracyFromLog, stepBody: stepBody, nextMission: nextMission, openForNpc: openForNpc, walkSpeed: WALK,
    walkInput: walkInput, snapshotLook: snapshotLook, applyLook: applyLook,
    missionFor: missionFor, campaignResult: campaignResult, cityManaged: cityManaged
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = logic;

  var doc = root.document, DD = root.DD;
  if (!doc || !DD || !DD.T || DD.noGl || !DD.scene) return;

  var T = DD.T;
  var SPOTS = {
    mara: { x: 0, z: 6.2 },
    imani: { x: 10.2, z: 1.6 },
    sol: { x: -10.2, z: 1.6 },
    bea: { x: 6.4, z: -8.2 },
    kenji: { x: -6.6, z: 11.2 }
  };
  var COATS = { mara: '#8d7356', imani: '#1e5c40', sol: '#8a5a32', bea: '#245868', kenji: '#3e4754' };
  var BLOCKS = [
    { x: -20, z: 19, w: 14, d: 10, h: 16, c: '#3a4150' },
    { x: 18, z: 19, w: 14, d: 11, h: 26, c: '#2c3340' },
    { x: -20, z: -18, w: 14, d: 12, h: 11, c: '#4a4038' },
    { x: 18, z: -17, w: 13, d: 12, h: 18, c: '#343a46' },
    { x: -22, z: 1, w: 8, d: 16, h: 9, c: '#3e4654' },
    { x: 22, z: 0, w: 8, d: 14, h: 13, c: '#2a303a' }
  ];

  var group = null, walker = null, torso = null, ring = null, chevron = null;
  var solids = [], circles = [], npcs = [];
  var body = { yaw: 0, yawVel: 0, vx: 0, vz: 0, x: 0, z: -7 };
  var held = {}, talkOpen = false, built = false, camReady = false;
  var camX = 0, camY = 2.2, camZ = -12, camBack = 4.8;
  var saved = null, savedLabel = '';
  var targetMission = null;
    var ui, nextEl, dirEl, noteEl, hintEl, talkBtn, mapEl, dlg, dlgTitle, dlgRole, dlgGreet, dlgBody, goBtn, noBtn;
  var styleOn = false;

  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function placeWord(n) {
    n = n | 0;
    var v = n % 100;
    var suf = (v >= 11 && v <= 13) ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    return n + suf;
  }
  function pct(x) { return Math.round((+x || 0) * 100); }
  function spot(id, i) {
    if (SPOTS[id]) return SPOTS[id];
    var a = (i || 0) * 1.25;
    return { x: Math.sin(a) * 8, z: Math.cos(a) * 8 };
  }
  function markerAt(id) {
    if (!id) return null;
    var list = (camp() && camp().npcs) || [];
    var i = 0;
    for (var n = 0; n < list.length; n++) {
      if (list[n].id === id) { i = n; break; }
    }
    return spot(id, i);
  }
  function trackById(id) {
    var list = DD.TRACKS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function camp() { return root.DDCampaign || null; }

  function addBox(w, h, d, x, y, z, color, solid) {
    var m = new T.Mesh(DD.G.box, DD.toon(color));
    m.scale.set(w, h, d);
    m.position.set(x, y + h / 2, z);
    group.add(m);
    if (solid) solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    return m;
  }
  function person(color, x, z, yaw) {
    var g = new T.Group();
    function part(w, h, d, px, py, pz, col) {
      var m = new T.Mesh(DD.G.box, DD.toon(col));
      m.scale.set(w, h, d);
      m.position.set(px, py + h / 2, pz);
      g.add(m);
      return m;
    }
    part(0.36, 0.84, 0.24, 0, 0, 0, '#1a1c22');
    var chest = part(0.5, 0.7, 0.28, 0, 0.84, 0, color);
    part(0.22, 0.26, 0.22, 0, 1.54, 0.02, '#c4a484');
    g.position.set(x, 0.04, z);
    g.rotation.y = yaw;
    group.add(g);
    return { g: g, torso: chest };
  }
  function blocked(x, z, rad) {
    rad = rad == null ? PLAYER_R : rad;
    if (x < -27 || x > 27 || z < -27 || z > 27) return true;
    for (var i = 0; i < solids.length; i++) {
      var b = solids[i];
      var cx = Math.max(b.minX, Math.min(x, b.maxX));
      var cz = Math.max(b.minZ, Math.min(z, b.maxZ));
      var dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < rad * rad) return true;
    }
    for (var j = 0; j < circles.length; j++) {
      var c = circles[j];
      var ex = x - c.x, ez = z - c.z, rr = rad + c.r;
      if (ex * ex + ez * ez < rr * rr) return true;
    }
    return false;
  }

  function build() {
    if (built) return;
    built = true;
    group = new T.Group();
    group.name = 'city-hub';
    group.visible = false;
    DD.scene.add(group);
    group.add(new T.HemisphereLight('#d5dbe6', '#2a3038', 0.72));
    var sun = new T.DirectionalLight('#fff1d6', 0.9);
    sun.position.set(28, 48, 16);
    group.add(sun);

    addBox(80, 0.2, 80, 0, -0.2, 0, '#23262e', false);
    addBox(28, 0.04, 28, 0, 0, 0, '#3a3f49', false);
    addBox(5.2, 0.05, 36, 0, 0.02, 0, '#1c2028', false);
    addBox(36, 0.05, 5.2, 0, 0.02, 0, '#1c2028', false);
    for (var s = -2; s <= 2; s++) addBox(0.28, 0.06, 1.4, s * 0.7, 0.04, -2.6, '#d9d3c4', false);

    for (var i = 0; i < BLOCKS.length; i++) {
      var bl = BLOCKS[i];
      addBox(bl.w, bl.h, bl.d, bl.x, 0, bl.z, bl.c, true);
    }
    var bowl = new T.Mesh(DD.G.cyl, DD.toon('#2e333c'));
    bowl.scale.set(1.7, 0.45, 1.7);
    bowl.position.set(-7.5, 0.22, -1);
    group.add(bowl);
    var water = new T.Mesh(DD.G.cyl, DD.toon('#1d3d48'));
    water.scale.set(1.35, 0.08, 1.35);
    water.position.set(-7.5, 0.48, -1);
    group.add(water);
    circles.push({ x: -7.5, z: -1, r: 1.75 });

    var list = (camp() && camp().npcs) || [];
    for (var n = 0; n < list.length; n++) {
      var npc = list[n];
      var p = spot(npc.id, n);
      var yaw = Math.atan2(-p.x, -p.z);
      person(COATS[npc.id] || '#4a453e', p.x, p.z, yaw);
      npcs.push({ id: npc.id, name: npc.name, x: p.x, z: p.z });
      circles.push({ x: p.x, z: p.z, r: 0.46 });
    }
    var me = person('#242a36', body.x, body.z, 0);
    walker = me.g;
    torso = me.torso;

    ring = new T.Mesh(new T.TorusGeometry(0.85, 0.04, 8, 28), new T.MeshBasicMaterial({ color: '#f6c433' }));
    ring.rotation.x = Math.PI / 2;
    ring.visible = false;
    group.add(ring);
    var mark = new T.MeshBasicMaterial({ color: '#f6c433' });
    chevron = new T.Group();
    var shaft = new T.Mesh(new T.BoxGeometry(0.16, 0.045, 0.9), mark);
    shaft.position.z = -0.12;
    var head = new T.Mesh(new T.BoxGeometry(0.42, 0.045, 0.16), mark);
    head.position.z = 0.42;
    chevron.add(shaft);
    chevron.add(head);
    chevron.visible = false;
    group.add(chevron);
  }

  function ensureUi() {
    if (ui) return;
    if (!styleOn) {
      var css = el('style');
      css.id = 'city-style';
      css.textContent = [
        '#city-ui{position:fixed;left:16px;bottom:16px;z-index:6;max-width:min(440px,calc(100% - 32px));display:flex;flex-direction:column;align-items:flex-start;gap:8px;color:var(--paper);font-family:var(--body);font-size:16px;line-height:1.4;pointer-events:none}',
        '#city-ui button{pointer-events:auto}',
        '#city-next,#city-dir,#city-note,#city-hint{margin:0;padding:10px 12px;background:var(--glass);border:1px solid var(--edge)}',
        '#city-dir,#city-hint,#city-note{color:var(--muted);font-size:14px}',
        '#city-note:empty{display:none}',
        '#city-dlg{position:fixed;left:16px;right:16px;bottom:16px;margin:0 auto;width:min(520px,calc(100% - 32px));z-index:7;background:var(--glass);color:var(--paper);border:1px solid var(--edge-strong);padding:16px 16px 14px}',
        '#city-dlg h2{font-family:var(--display);font-weight:400;font-size:clamp(26px,4vw,36px);line-height:1;margin:0 0 4px;color:var(--taxi)}',
        '#city-dlg p{margin:0 0 10px}',
        '#city-actions{display:flex;flex-wrap:wrap;gap:8px}',
        '#city-ui button,#city-dlg button{appearance:none;min-height:44px;min-width:44px;padding:10px 16px;font:inherit;font-weight:800;color:var(--paper);background:var(--asphalt);border:1px solid var(--edge-strong);border-radius:2px;cursor:pointer}',
        '#city-map{position:fixed;top:16px;right:16px;z-index:6;width:140px;height:140px;background:rgba(16,20,28,.82);border:1px solid var(--edge);pointer-events:none}',
        '#city-go{background:var(--taxi);color:var(--asphalt);border-color:var(--taxi)}',
        '#city-enter{min-height:64px}',
        '@media (pointer:coarse){#city-ui,#city-dlg{bottom:112px}}',
        '@media (max-width:360px){#city-ui{left:8px;right:8px;max-width:none}#city-dlg{left:8px;right:8px;width:auto}}',
        '@media (max-width:360px) and (pointer:fine){#city-ui,#city-dlg{bottom:8px}}'
      ].join('');
      (doc.head || doc.documentElement).appendChild(css);
      styleOn = true;
    }
    ui = el('div', 'hidden');
    ui.id = 'city-ui';
    nextEl = el('p'); nextEl.id = 'city-next'; nextEl.setAttribute('role', 'status'); nextEl.setAttribute('aria-live', 'polite');
    dirEl = el('p'); dirEl.id = 'city-dir';
    noteEl = el('p'); noteEl.id = 'city-note'; noteEl.setAttribute('role', 'status'); noteEl.setAttribute('aria-live', 'polite');
    hintEl = el('p', '', 'Arrows or the touch pad walk. Item or E talks. Esc steps back.'); hintEl.id = 'city-hint';
    talkBtn = el('button', '', 'Talk'); talkBtn.id = 'city-talk'; talkBtn.type = 'button';
    talkBtn.addEventListener('click', function () { openNearest(); });
    var leave = el('button', '', 'Back to menu'); leave.type = 'button';
    leave.addEventListener('click', leaveToMenu);
    mapEl = el('canvas'); mapEl.id = 'city-map'; mapEl.width = 140; mapEl.height = 140; mapEl.setAttribute('aria-hidden', 'true');
    ui.appendChild(nextEl); ui.appendChild(dirEl); ui.appendChild(noteEl); ui.appendChild(hintEl); ui.appendChild(talkBtn); ui.appendChild(leave); ui.appendChild(mapEl);

    dlg = el('div', 'hidden');
    dlg.id = 'city-dlg';
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.setAttribute('aria-labelledby', 'city-dlg-title');
    dlgTitle = el('h2'); dlgTitle.id = 'city-dlg-title';
    dlgRole = el('p'); dlgRole.id = 'city-dlg-role';
    dlgGreet = el('p'); dlgGreet.id = 'city-dlg-greet';
    dlgBody = el('p'); dlgBody.id = 'city-dlg-body';
    var actions = el('div'); actions.id = 'city-actions';
    goBtn = el('button', '', 'Start race'); goBtn.id = 'city-go'; goBtn.type = 'button';
    noBtn = el('button', '', 'Not now'); noBtn.id = 'city-no'; noBtn.type = 'button';
    noBtn.addEventListener('click', closeTalk);
    actions.appendChild(goBtn); actions.appendChild(noBtn);
    dlg.appendChild(dlgTitle); dlg.appendChild(dlgRole); dlg.appendChild(dlgGreet); dlg.appendChild(dlgBody); dlg.appendChild(actions);
    doc.body.appendChild(ui);
    doc.body.appendChild(dlg);
  }

  function show(node, on) { if (node) node.classList.toggle('hidden', !on); }

  function directionPhrase(id) {
    var p = markerAt(id);
    if (!p) return '';
    var dx = p.x - body.x, dz = p.z - body.z;
    var dist = Math.hypot(dx, dz);
    if (dist < TALK_R + 0.3) return 'Beside you.';
    var ang = Math.atan2(dx, dz) - body.yaw;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    if (ang > 2.2 || ang < -2.2) return 'Behind you.';
    if (ang > 0.45) return 'On your right.';
    if (ang < -0.45) return 'On your left.';
    return 'Ahead.';
  }

  function refreshTarget() {
    var c = camp();
    targetMission = c ? logic.nextMission(c) : null;
    if (!nextEl) return;
    if (!c) { nextEl.textContent = 'Season list is not loaded.'; dirEl.textContent = ''; return; }
    if (!targetMission) { nextEl.textContent = 'Season clear.'; dirEl.textContent = 'Talk to anyone to run a cleared route again.'; return; }
    var npc = c.getNpc ? c.getNpc(targetMission.npc) : null;
    var name = npc ? npc.name : targetMission.npc;
    nextEl.textContent = 'Next: ' + name + '. ' + targetMission.title + '.';
    dirEl.textContent = directionPhrase(targetMission.npc);
  }

  function resultLine(missionId, outcome) {
    var c = camp();
    if (!c || !outcome || !missionId) return '';
    var m = c.getMission(missionId);
    var title = m ? m.title : 'That route';
    if (outcome.locked) return title + ' is not open yet.';
    var line = (outcome.passed ? 'Passed ' : 'Still open: ') + title + '. ' + pct(outcome.accuracy) + '% first try, ' + placeWord(outcome.place) + '.';
    if (!outcome.passed && m && m.pass) line += ' Need ' + pct(m.pass.accuracy) + '% and ' + placeWord(m.pass.place) + ' or better.';
    if (outcome.passed && outcome.next && outcome.next.name) line += ' ' + (outcome.next.hint || ('Talk to ' + outcome.next.name + ' next.'));
    else if (outcome.passed && outcome.unlocked && outcome.unlocked.length) {
      var nm = c.getMission(outcome.unlocked[0]);
      var who = nm && c.getNpc(nm.npc);
      if (who) line += ' Talk to ' + who.name + ' next.';
    } else if (outcome.passed) line += ' That was the last route.';
    return line;
  }

  function nearest() {
    var best = null, bestD = TALK_R;
    for (var i = 0; i < npcs.length; i++) {
      var d = Math.hypot(npcs[i].x - body.x, npcs[i].z - body.z);
      if (d <= bestD) { bestD = d; best = npcs[i]; }
    }
    return best;
  }

  function replayFor(npcId) {
    var c = camp();
    if (!c) return null;
    var s = c.state(), last = null;
    for (var i = 0; i < c.missions.length; i++) {
      var m = c.missions[i];
      if (m.npc === npcId && s.results && s.results[m.id]) last = m;
    }
    return last && c.getMission ? c.getMission(last.id) : last;
  }

  function lockLine(npcId) {
    var c = camp();
    if (!c) return 'The season list is not loaded.';
    for (var i = 0; i < c.missions.length; i++) {
      if (c.missions[i].npc !== npcId) continue;
      var req = c.missions[i].requires && c.missions[i].requires[0];
      var prev = req && c.getMission(req);
      if (prev) return 'Clear ' + prev.title + ' first.';
      return 'This route is not open.';
    }
    return 'No route from here.';
  }

  function closeTalk() {
    talkOpen = false;
    show(dlg, false);
    show(ui, DD.state === 'city');
    if (talkBtn && !talkBtn.classList.contains('hidden')) { try { talkBtn.focus(); } catch (e) {} }
  }

  function emitTalk(npcId) {
    DD.walk = DD.walk || { on: false };
    try { root.dispatchEvent(new root.CustomEvent('ddwalk', { detail: { type: 'talk', npc: npcId } })); } catch (e) {}
  }

  function openTalk(npcId) {
    emitTalk(npcId);
    var c = camp();
    ensureUi();
    var npc = c && c.getNpc ? c.getNpc(npcId) : null;
    dlgTitle.textContent = npc ? npc.name : 'Closed';
    dlgRole.textContent = npc ? npc.role : '';
    dlgGreet.textContent = npc ? npc.greeting : 'The season list is not loaded.';
    var mission = c ? logic.openForNpc(c, npcId) : null;
    var mode = 'open';
    if (!mission && c) { mission = replayFor(npcId); mode = mission ? 'replay' : 'locked'; }
    if (!c || !mission) {
      dlgBody.textContent = lockLine(npcId);
      goBtn.classList.add('hidden');
    } else {
      var track = trackById(mission.track);
      var need = mission.pass ? 'Need ' + pct(mission.pass.accuracy) + '% right on the first try, and ' + placeWord(mission.pass.place) + ' or better.' : '';
      var where = track ? track.name + ', ' + track.subject + '.' : 'That course is not in this build yet.';
      dlgBody.textContent = mission.title + '. ' + (mission.brief || '') + ' ' + need + ' ' + where;
      goBtn.classList.remove('hidden');
      goBtn.disabled = !track;
      goBtn.textContent = mode === 'replay' ? 'Run it again' : 'Start race';
      goBtn.onclick = function () { if (track) startMission(mission, track); };
    }
    talkOpen = true;
    held = {};
    show(ui, false);
    show(dlg, true);
    try { (goBtn.classList.contains('hidden') ? noBtn : goBtn).focus(); } catch (e) {}
  }

  function openNearest() {
    var n = nearest();
    if (n) openTalk(n.id);
  }

  function pushScene() {
    if (saved || !DD.scene) return;
    saved = logic.snapshotLook(DD.scene, DD.bloom);
  }
  function popScene() {
    if (!saved || !DD.scene) { saved = null; return; }
    logic.applyLook(DD.scene, DD.bloom, saved);
    saved = null;
  }
  var TOUCH_WALK = { left: 'LEFT', right: 'RIGHT', item: 'TALK', drift: 'WALK', brake: 'BACK' };
  function labelTouch(on) {
    if (!doc.querySelectorAll) return;
    var buttons = doc.querySelectorAll('#touch button');
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i], k = b.getAttribute('data-k');
      if (on) {
        if (!b.getAttribute('data-race-label')) b.setAttribute('data-race-label', b.textContent);
        if (TOUCH_WALK[k]) b.textContent = TOUCH_WALK[k];
      } else if (b.getAttribute('data-race-label')) b.textContent = b.getAttribute('data-race-label');
    }
  }
  function bindTouch() {
    if (bindTouch.done || !doc.querySelector) return;
    bindTouch.done = true;
    var item = doc.querySelector('#touch button[data-k="item"]');
    if (!item) return;
    item.addEventListener('pointerdown', function () {
      if (DD.state === 'city' && !talkOpen) openNearest();
    });
  }

  function hideRaceChrome() {
    ['#menu', '#results', '#quiz', '#hud', '#touch', '#count', '#fx', '#intro', '#toast', '#banner'].forEach(function (s) {
      if (typeof DD.show === 'function') DD.show(s, false);
    });
  }

  function leaveToMenu() {
    closeTalk();
    show(ui, false);
    if (group) group.visible = false;
    if (DD.world) DD.world.visible = true;
    popScene();
    labelTouch(false);
    if (DD.cv && savedLabel) DD.cv.setAttribute('aria-label', savedLabel);
    DD.cityRace = false;
    DD.cityMission = null;
    held = {};
    DD.walk = DD.walk || { on: false };
    DD.walk.on = false;
    if (DD.keys) DD.keys.left = DD.keys.right = DD.keys.brake = DD.keys.drift = false;
    if (typeof DD._cityMenu === 'function') DD._cityMenu();
  }

  function startMission(mission, track) {
    closeTalk();
    show(ui, false);
    if (group) group.visible = false;
    logic.applyLook(DD.scene, DD.bloom, saved);
    labelTouch(false);
    if (typeof DD.show === 'function') DD.show('#touch', false);
    if (DD.world) DD.world.visible = true;
    DD.cityMission = mission.id;
    DD.cityNpc = DD.cityNpc || mission.npc;
    DD.cityRace = true;
    DD.walk = DD.walk || { on: false };
    DD.walk.on = false;
    DD.cityRecorded = false;
    DD.cityOutcome = null;
    held = {};
    if (typeof DD.startRace === 'function') DD.startRace(track, false);
  }

  DD.cityWhere = function () {
    var n = nearest();
    return { x: body.x, z: body.z, yaw: body.yaw, near: n ? n.id : null, target: targetMission ? targetMission.id : null };
  };

  DD.enterCity = function enterCity(info) {
    if (!DD.scene || DD.noGl) return;
    build();
    ensureUi();
    if (!saved) pushScene();
    if (DD.world) DD.world.visible = false;
    group.visible = true;
    DD.scene.background = new T.Color('#141820');
    DD.scene.fog = new T.Fog('#141820', 22, 78);
    if (DD.bloom) { DD.bloom.strength = 0.12; DD.bloom.threshold = 0.86; DD.bloom.radius = 0.4; }
    hideRaceChrome();
    bindTouch();
    labelTouch(true);
    if (typeof DD.show === 'function') DD.show('#touch', true);
    try { if (DD.Music && DD.Music.stop) DD.Music.stop(); } catch (e) {}
    if (DD.keys) DD.keys.left = DD.keys.right = DD.keys.brake = DD.keys.drift = false;
    held = {};
    DD.cityRace = false;
    DD.cityMission = null;
    DD.cityNpc = null;
    DD.walk = DD.walk || { on: false };
    DD.walk.on = true;
    DD.state = 'city';
    camReady = false;
    if (DD.cv) {
      if (!savedLabel) savedLabel = DD.cv.getAttribute('aria-label') || 'Race track';
      DD.cv.setAttribute('aria-label', 'City hub');
    }
    refreshTarget();
    noteEl.textContent = info && info.missionId ? resultLine(info.missionId, info.note) : '';
    show(ui, true);
    show(dlg, false);
    talkOpen = false;
  };

  if (DD.world) DD.world.enterCity = function (chapterId) { DD.enterCity(typeof chapterId === 'object' ? chapterId : null); };

  DD.startCampaignRace = function (npcId, race) {
    var mission = logic.missionFor(camp(), npcId, race);
    if (!mission) return;
    var track = trackById((race && race.track) || mission.track);
    if (!track) return;
    if (race && typeof race.laps === 'number' && race.laps >= 1 && race.laps <= 20) DD.LAPS = race.laps | 0;
    DD.cityNpc = npcId || mission.npc;
    startMission(mission, track);
  };

  DD.cityFrame = function cityFrame(dt) {
    if (DD.state !== 'city' || !group) return;
    DD.clock = (DD.clock || 0) + dt;
    var move = logic.walkInput(held, DD.keys, talkOpen);
    logic.stepBody(body, move, dt);
    if (!DD.REDUCE && torso) torso.rotation.x = Math.max(-0.08, Math.min(0.04, -Math.hypot(body.vx, body.vz) * 0.03));
    var nx = body.x + body.vx * dt, nz = body.z + body.vz * dt;
    if (!blocked(nx, nz)) { body.x = nx; body.z = nz; }
    else if (!blocked(nx, body.z)) { body.x = nx; body.vz *= 0.45; }
    else if (!blocked(body.x, nz)) { body.z = nz; body.vx *= 0.45; }
    else { body.vx *= 0.25; body.vz *= 0.25; }
    if (walker) {
      walker.position.set(body.x, 0.04, body.z);
      walker.rotation.y = body.yaw;
    }
    var follow = DD.REDUCE ? 16 : 2.5;
    var fx = Math.sin(body.yaw), fz = Math.cos(body.yaw);
    var wantBack = 4.8;
    while (wantBack > 1.5 && blocked(body.x - fx * wantBack, body.z - fz * wantBack, 0.15)) wantBack -= 0.45;
    var ease = camReady ? 1 - Math.exp(-follow * dt) : 1;
    camBack += (wantBack - camBack) * ease;
    var wx = body.x - fx * camBack, wz = body.z - fz * camBack, wy = 2.15;
    camX += (wx - camX) * ease; camY += (wy - camY) * ease; camZ += (wz - camZ) * ease;
    camReady = true;
    DD.camera.position.set(camX, camY, camZ);
    DD.camera.up.set(0, 1, 0);
    DD.camera.lookAt(body.x + fx * 1.8, 1.35, body.z + fz * 1.8);
    if (Math.abs(DD.camera.fov - 58) > 0.2) { DD.camera.fov = 58; DD.camera.updateProjectionMatrix(); }

    var tid = targetMission && targetMission.npc;
    var p = markerAt(tid);
    if (ring) {
      ring.visible = !!p;
      if (p) ring.position.set(p.x, 0.07, p.z);
    }
    if (chevron) {
      if (!p) chevron.visible = false;
      else {
        var dx = p.x - body.x, dz = p.z - body.z, dist = Math.hypot(dx, dz);
        chevron.visible = dist > TALK_R + 0.4;
        if (chevron.visible) {
          chevron.position.set(body.x + fx * 2.05, 0.09, body.z + fz * 2.05);
          chevron.rotation.y = Math.atan2(dx, dz);
        }
      }
    }
    if (dirEl && targetMission) {
      var phrase = directionPhrase(targetMission.npc);
      if (dirEl.textContent !== phrase) dirEl.textContent = phrase;
    }
    drawCityMap();
    if (talkBtn) {
      var n = nearest();
      var label = n ? 'Talk to ' + (n.name || 'them') : '';
      show(talkBtn, !!n && !talkOpen);
      if (n && talkBtn.textContent !== label) talkBtn.textContent = label;
    }
  };

  function drawCityMap() {
    if (!mapEl || !mapEl.getContext) return;
    var g = mapEl.getContext('2d');
    if (!g) return;
    var w = mapEl.width, h = mapEl.height, span = 56;
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(16,20,28,.9)';
    g.fillRect(0, 0, w, h);
    function pt(x, z) { return [(x + 28) / span * w, (z + 28) / span * h]; }
    g.fillStyle = '#3a4150';
    for (var i = 0; i < BLOCKS.length; i++) {
      var b = BLOCKS[i], p = pt(b.x - b.w / 2, b.z - b.d / 2);
      g.fillRect(p[0], p[1], b.w / span * w, b.d / span * h);
    }
    var tid = targetMission && targetMission.npc, here = markerAt(tid);
    if (here) {
      var q = pt(here.x, here.z);
      g.fillStyle = '#f6c433';
      g.beginPath(); g.arc(q[0], q[1], 4, 0, 6.3); g.fill();
    }
    var me = pt(body.x, body.z);
    g.fillStyle = '#f4f1ea';
    g.beginPath(); g.arc(me[0], me[1], 4, 0, 6.3); g.fill();
  }

  function onKey(e) {
    if (DD.state !== 'city') return;
    var k = e.key;
    if (talkOpen) {
      if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); closeTalk(); }
      else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') {
      held[k] = true;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (k === 'e' || k === 'E' || k === ' ') {
      if (!e.repeat) openNearest();
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); leaveToMenu(); }
  }
  function onKeyUp(e) {
    if (held[e.key]) held[e.key] = false;
  }
  root.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', onKeyUp, true);
  root.addEventListener('blur', function () { held = {}; });

  if (typeof DD.toMenu === 'function' && !DD._cityMenu) {
    DD._cityMenu = DD.toMenu;
    DD.toMenu = function () {
      if (DD.cityRace) {
        var info = { note: DD.cityOutcome, missionId: DD.cityMission };
        DD.cityRace = false;
        DD.enterCity(info);
        return;
      }
      return DD._cityMenu.apply(this, arguments);
    };
  }
  if (typeof DD.startRace === 'function' && !DD._cityStart) {
    DD._cityStart = DD.startRace;
    DD.startRace = function () {
      if (DD.cityRace) { DD.cityRecorded = false; DD.cityOutcome = null; }
      return DD._cityStart.apply(this, arguments);
    };
  }
  if (typeof DD.finish === 'function' && !DD._cityFinish) {
    DD._cityFinish = DD.finish;
    DD.finish = function () {
      var missionId = DD.cityMission;
      var fromCity = !!(DD.cityRace && missionId && !(DD.tutorial && DD.tutorial.on));
      DD._cityFinish.apply(this, arguments);
      if (!fromCity || DD.cityRecorded || DD.state !== 'finish' || !root.DDCampaign || typeof root.DDCampaign.record !== 'function') return;
      DD.cityRecorded = true;
      try {
        var tally = logic.campaignResult(DD.log, DD.finalPlace || 1, DD.bagels || 0);
        var npcId = DD.cityNpc;
        if (root.DDCampaign.complete && npcId) {
          var done = root.DDCampaign.complete(npcId, tally);
          DD.cityOutcome = done ? Object.assign({}, tally, done) : tally;
        } else {
          DD.cityOutcome = root.DDCampaign.record(missionId, { place: tally.place, accuracy: tally.accuracy });
        }
      } catch (e) { DD.cityOutcome = null; }
    };
  }

  function buttonOf(node) {
    var n = node;
    while (n && n !== doc.body) {
      if (n.tagName === 'BUTTON') return n;
      n = n.parentNode;
    }
    return null;
  }
  function existingSingle() {
    if (doc.getElementById('city-enter')) return doc.getElementById('city-enter');
    var labels = doc.querySelectorAll ? doc.querySelectorAll('.dh-label,button') : [];
    for (var i = 0; i < labels.length; i++) {
      var t = (labels[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (t === 'Single Player') return labels[i].tagName === 'BUTTON' ? labels[i] : buttonOf(labels[i]);
    }
    return null;
  }
  function armEntry() {
    var found = existingSingle();
    if (found && logic.cityManaged(found)) return;
    if (found) {
      if (!found._city) {
        found._city = true;
        found.addEventListener('click', function () { if (DD.enterCity) DD.enterCity(); });
      }
      return;
    }
    var home = doc.getElementById('home');
    var menu = doc.getElementById('menu');
    var host = home || (menu && menu.querySelector && menu.querySelector('.wrap')) || menu;
    if (!host) return;
    var b = el('button', 'dh-btn');
    b.id = 'city-enter';
    b.type = 'button';
    b.appendChild(el('span', 'dh-label', 'Single Player'));
    b.appendChild(el('span', 'dh-sub', 'Walk the city and take a route'));
    b.addEventListener('click', function () { DD.enterCity(); });
    host.appendChild(b);
  }
  function whenReady(fn) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { setTimeout(fn, 0); });
    else setTimeout(fn, 0);
  }
  whenReady(armEntry);
})(typeof window !== 'undefined' ? window : globalThis);

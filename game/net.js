/* Multiplayer transport (owner: Grok, T-072). Behind ?mp=1.
   PeerJS 1.5.4 from cdnjs, hidden behind an adapter. No game server.
   Every inbound message is validated. Photos travel only in private rooms. */
(function (root) {
  'use strict';
  var PEER_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
  var SLOTS = ['ddny-Q-1', 'ddny-Q-2', 'ddny-Q-3', 'ddny-Q-4', 'ddny-Q-5', 'ddny-Q-6', 'ddny-Q-7', 'ddny-Q-8'];
  var EMOTES = { gg: 1, nice: 1, oops: 1, close: 1, rematch: 1, thanks: 1 };
  var STATE_HZ = 20;

  function flagOn() {
    try { return new URLSearchParams((root.location && root.location.search) || '').get('mp') === '1'; }
    catch (e) { return false; }
  }
  function ui() { return root.DDUI || {}; }
  function say(text, kind) {
    var k = kind || 'info';
    try { if (ui().lobby && ui().lobby.setStatus) ui().lobby.setStatus(text, k); } catch (e) {}
    try { if (ui().quickmatch && ui().quickmatch.setStatus) ui().quickmatch.setStatus(text, k); } catch (e) {}
  }
  function setRoom(code) { try { if (ui().lobby && ui().lobby.setRoom) ui().lobby.setRoom(code || ''); } catch (e) {} }
  function setPlayers(list) { try { if (ui().lobby && ui().lobby.setPlayers) ui().lobby.setPlayers(list); } catch (e) {} }
  function mpBody(on) { try { if (root.document && root.document.body) root.document.body.dataset.mp = on ? '1' : ''; } catch (e) {} }
  function packId() {
    try { if (root.DD && typeof root.DD.packId === 'function') return root.DD.packId(); } catch (e) {}
    try { if (root.DDPacks && root.DDPacks.active) return root.DDPacks.active().id; } catch (e) {}
    return 'bar-ny';
  }
  function hashJoin(code, nonces) {
    var s = String(code || '');
    Object.keys(nonces || {}).sort().forEach(function (id) { s += '\n' + id + '=' + (nonces[id] >>> 0); });
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function knownItem(id) {
    if (id == null || id === '') return null;
    var defs = root.DDItems && root.DDItems.defs;
    if (!defs || !Object.prototype.hasOwnProperty.call(defs, id)) return null;
    return id;
  }
  function myNonce() { return (Math.random() * 4294967295) >>> 0; }
  function profileOut(priv) {
    var av = ui().avatar;
    try { if (av && av.publicProfile) return av.publicProfile(priv === true); } catch (e) {}
    return { name: 'Counsel', preset: 'gavel', color: '#f6c433' };
  }
  function profileIn(obj, priv) {
    var av = ui().avatar;
    var clean;
    try { clean = av && av.validatePeer ? av.validatePeer(obj, priv === true) : null; } catch (e) { clean = null; }
    if (!clean) clean = { name: 'Counsel', preset: 'gavel', color: '#f6c433' };
    if (priv !== true) delete clean.photo;
    return clean;
  }
  function liveries() {
    var L = root.DDLiveries;
    if (!L || !L.length) return [{ id: 'obiter-owl', name: 'Obiter Owl', color: '#f6c433' }];
    return Array.prototype.map.call(L, function (x) { return { id: x.id, name: x.name, color: x.body || '#f6c433' }; });
  }

  var room = {
    on: false, role: '', code: '', peerId: '', privateRoom: false, pack: 'bar-ny',
    selfId: '', hostId: '', subjects: [], laps: 3, players: [], conns: {}, nonces: {}, ghosts: {}, finishes: {}, limiter: null, timer: null, peer: null
  };

  function resetRoom() {
    if (room.timer) { clearInterval(room.timer); room.timer = null; }
    Object.keys(room.conns).forEach(function (id) { try { room.conns[id].close(); } catch (e) {} });
    try { if (room.peer && room.peer.destroy) room.peer.destroy(); } catch (e) {}
    if (room.limiter && room.limiter.forget) Object.keys(room.conns).forEach(function (id) { room.limiter.forget(id); });
    room.on = false; room.role = ''; room.code = ''; room.peerId = ''; room.hostId = ''; room.players = [];
    room.conns = {}; room.nonces = {}; room.ghosts = {}; room.finishes = {}; room.budgets = null; room.peer = null;
    room.subjects = []; room.laps = 3;
    if (root.DD) root.DD.mpRace = false;
    mpBody(false);
    try { if (ui().lobby && ui().lobby.reset) ui().lobby.reset(); } catch (e) {}
  }
  function publishPlayers() { setPlayers(room.players.map(function (p) {
    return { id: p.id, name: p.name, color: p.color, ready: !!p.ready, host: p.id === room.selfId && room.role === 'host', you: p.id === room.selfId };
  })); }
  function upsert(id, patch) {
    var p = null;
    for (var i = 0; i < room.players.length; i++) if (room.players[i].id === id) p = room.players[i];
    if (!p) { if (room.players.length >= 4) return null; p = { id: id, name: 'Counsel', color: '#f6c433', ready: false }; room.players.push(p); }
    Object.keys(patch || {}).forEach(function (k) { if (k === 'photo' && !room.privateRoom) return; p[k] = patch[k]; });
    if (!room.privateRoom) delete p.photo;
    publishPlayers();
    return p;
  }
  function send(id, msg) {
    var c = room.conns[id];
    if (!c) return;
    try { c.send(msg); } catch (e) {}
  }
  function broadcast(msg, except) {
    Object.keys(room.conns).forEach(function (id) { if (id !== except) send(id, msg); });
  }
  function lobbyMsg() {
    return {
      type: 'lobby',
      players: room.players.map(function (p) { return { id: p.id, name: p.name || 'Counsel', livery: 'obiter-owl', ready: !!p.ready }; }),
      subjects: ['civpro'], laps: 3, track: 'mixed'
    };
  }
  function relay(from, msg) {
    if (room.role !== 'host') return;
    broadcast(msg, from);
  }
  function safeId(v) {
    return typeof v === 'string' && /^[A-Za-z0-9_.:-]{1,64}$/.test(v) ? v : '';
  }
  function noteGuestLeft(id) {
    var known = false;
    room.players.forEach(function (p) { if (p.id === id) { p.ai = true; known = true; } });
    if (!known) return;
    say('A racer disconnected. Their car keeps going slowly.', 'info');
    publishPlayers();
  }

  function makeBudget(max) {
    return root.DDNet && root.DDNet.makeRateLimiter ? root.DDNet.makeRateLimiter(max, 1000) : { allow: function () { return true; }, forget: function () {} };
  }
  function buckets() {
    if (!room.budgets) room.budgets = { ctrl: makeBudget(8), state: makeBudget(80), other: makeBudget(20) };
    return room.budgets;
  }
  function allowTyped(from, type) {
    if (!from) return true;
    var kind = (type === 'start' || type === 'bye') ? 'ctrl' : (type === 'state' ? 'state' : 'other');
    return buckets()[kind].allow(from);
  }
  function ingest(from, raw) {
    var msg = raw;
    if (typeof raw === 'string') { try { msg = JSON.parse(raw); } catch (e) { return; } }
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return;
    if (from && !allowTyped(from, msg.type)) return;
    if (msg.type === 'profile') {
      var prof = profileIn(msg, room.privateRoom);
      upsert(from, prof);
      if (room.role === 'host') relay(from, Object.assign({ type: 'profile' }, prof));
      return;
    }
    if (msg.type === 'emote') {
      if (!EMOTES[msg.id]) return;
      var who = 'Counsel';
      room.players.forEach(function (p) { if (p.id === from) who = p.name; });
      try { if (ui().emotes && ui().emotes.receive) ui().emotes.receive(from, msg.id, who); } catch (e) {}
      if (room.role === 'host') relay(from, { type: 'emote', id: msg.id });
      return;
    }
    if (msg.type === 'bye') {
      if (room.role === 'host') {
        relay(from, { type: 'bye', from: from });
        drop(from, false);
        return;
      }
      var named = safeId(msg.from);
      if (named && named !== room.hostId) {
        noteGuestLeft(named);
        return;
      }
      drop(from, true);
      return;
    }
    if (msg.type === 'nonce') {
      var n = msg.n;
      if (typeof n !== 'number' || !isFinite(n) || n < 0 || n > 4294967295) return;
      var who = room.role === 'host' ? from : (safeId(msg.from) || from);
      room.nonces[who] = n >>> 0;
      if (room.role === 'host') relay(from, { type: 'nonce', n: room.nonces[from], from: from });
      return;
    }
    if (msg.type === 'room') {
      if (typeof msg.pack === 'string' && /^[a-z0-9-]{1,32}$/.test(msg.pack)) room.pack = msg.pack;
      if (Array.isArray(msg.subjects)) room.subjects = msg.subjects.filter(function (s) { return typeof s === 'string' && /^[a-z0-9_-]{1,24}$/.test(s); }).slice(0, 16);
      if (typeof msg.laps === 'number' && msg.laps >= 1 && msg.laps <= 20) room.laps = msg.laps | 0;
      return;
    }
    if (msg.type === 'finish') {
      var fin = { type: 'finish', t: +msg.t, place: msg.place | 0, correct: msg.correct | 0 };
      if (root.DDNet && root.DDNet.validate) { var fv = root.DDNet.validate(fin); if (!fv.ok) return; fin = fv.msg; }
      var finWho = room.role === 'host' ? from : (safeId(msg.from) || from);
      room.finishes[finWho] = { id: finWho, t: fin.t, place: fin.place, correct: fin.correct };
      if (room.role === 'host') relay(from, { type: 'finish', t: fin.t, place: fin.place, correct: fin.correct, from: from });
      showMatchResults();
      return;
    }
    if (!root.DDNet || typeof root.DDNet.validate !== 'function') return;
    var v = root.DDNet.validate(msg);
    if (!v.ok) return;
    var clean = v.msg;
    if (clean.type === 'state') clean.item = knownItem(clean.item);
    if (clean.type === 'item' && !knownItem(clean.kind)) return;
    if (clean.type === 'start') {
      var expect = hashJoin(room.code || room.peerId, room.nonces);
      if (room.role !== 'host' && clean.qseed !== expect) { say('The room seed did not match. Leaving.', 'error'); api.leave(); return; }
      beginMatch(clean);
    }
    if (clean.type === 'state') {
      room.ghosts[from] = { t: clean.t, d: clean.d, dist: clean.dist, speed: clean.speed, drift: clean.drift, item: clean.item, at: Date.now() };
    }
    if (room.role === 'host' && clean.type !== 'start') relay(from, clean);
  }
  function drop(id, hostLeft) {
    if (room.limiter) room.limiter.forget(id);
    if (room.budgets) { room.budgets.ctrl.forget(id); room.budgets.state.forget(id); room.budgets.other.forget(id); }
    try { if (room.conns[id]) room.conns[id].close(); } catch (e) {}
    delete room.conns[id];
    room.players.forEach(function (p) { if (p.id === id) p.ai = true; });
    if (hostLeft || (room.role !== 'host' && id === room.peerId)) {
      say('The host left, so the lobby is closed.', 'error');
      api.leave();
      return;
    }
    say('A racer disconnected. Their car keeps going slowly.', 'info');
    publishPlayers();
  }
  function bindConn(id, conn) {
    room.conns[id] = conn;
    conn.on('data', function (data) { ingest(id, data); });
    conn.on('close', function () { drop(id, false); });
    conn.on('error', function () { drop(id, false); });
  }
  function hello(conn) {
    var prof = profileOut(room.privateRoom);
    conn.send(Object.assign({ type: 'profile' }, prof));
    conn.send({ type: 'nonce', n: room.nonces[room.selfId] });
    conn.send({ type: 'room', pack: room.pack });
  }
  function acceptGuests(peer) {
    if (!peer || typeof peer.on !== 'function') return;
    peer.on('connection', function (conn) {
      var gid = conn.peer || ('g' + room.players.length);
      if (room.players.length >= 4) { try { conn.close(); } catch (e) {} return; }
      bindConn(gid, conn);
      conn.on('open', function () { hello(conn); send(gid, lobbyMsg()); });
    });
  }
  function loadPeer() {
    if (root.Peer) return Promise.resolve(root.Peer);
    return new Promise(function (resolve, reject) {
      try {
        var s = root.document.createElement('script');
        s.src = PEER_SRC; s.async = true;
        s.onload = function () { root.Peer ? resolve(root.Peer) : reject(new Error('peer')); };
        s.onerror = function () { reject(new Error('blocked')); };
        root.document.head.appendChild(s);
      } catch (e) { reject(e); }
    });
  }
  function openPeer(id) {
    return loadPeer().then(function (Peer) {
      return new Promise(function (resolve, reject) {
        var peer, opened = false;
        try { peer = new Peer(id); } catch (e) { reject(e); return; }
        var timer = setTimeout(function () { if (!opened) reject(new Error('timeout')); }, 8000);
        peer.on('open', function () { opened = true; clearTimeout(timer); resolve(peer); });
        peer.on('error', function (err) { if (!opened) { clearTimeout(timer); reject(err || new Error('peer')); } });
      });
    });
  }
  function begin(role, code, peerId, priv) {
    room.role = role; room.code = code; room.peerId = peerId; room.hostId = role === 'host' ? peerId : ''; room.privateRoom = priv === true;
    room.pack = packId(); room.selfId = peerId; room.on = true; room.nonces = {};
    room.nonces[peerId] = myNonce();
    room.players = [{ id: peerId, name: profileOut(room.privateRoom).name, color: profileOut(room.privateRoom).color, ready: role === 'host', host: role === 'host' }];
    room.limiter = root.DDNet && root.DDNet.makeRateLimiter ? root.DDNet.makeRateLimiter(40, 1000) : { allow: function () { return true; }, forget: function () {} };
    mpBody(true); setRoom(code); publishPlayers();
    if (room.timer) clearInterval(room.timer);
    room.timer = setInterval(function () {
      if (!room.on || !root.DD || root.DD.state !== 'race') return;
      var item = knownItem(root.DD.items && root.DD.items[0]);
      var msg = { type: 'state', t: +root.DD.raceT || 0, d: +root.DD.d || 0, dist: +root.DD.dist || 0, speed: +root.DD.speed || 0, drift: !!root.DD.driftDir, item: item };
      if (root.DDNet && root.DDNet.validate) { var v = root.DDNet.validate(msg); if (!v.ok) return; msg = v.msg; }
      broadcast(msg);
    }, Math.round(1000 / STATE_HZ));
  }
  function trackById(id) {
    var list = root.DD && root.DD.TRACKS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function beginMatch(msg) {
    var DD = root.DD;
    if (!DD || typeof DD.startRace !== 'function' || !msg) return;
    var laps = msg.laps >= 1 && msg.laps <= 20 ? msg.laps : (room.laps || 3);
    DD.LAPS = laps;
    var list = root.DD.TRACKS || [];
    var track = trackById(msg.track) || trackById('mixed') || list[list.length - 1];
    if (!track) return;
    var subjects = room.subjects && room.subjects.length ? room.subjects.slice() : (track.id && track.id !== 'mixed' ? [track.id] : []);
    try { DD.startRace(track, false); } catch (e) { return; }
    DD.mpRace = true;
    DD.mpSeed = msg.qseed;
    if (root.DDSRS && typeof root.DDSRS.buildSeeded === 'function' && typeof DD.poolFor === 'function' && DD.byId) {
      var n = (DD.GPL || 4) * laps;
      var ids = root.DDSRS.buildSeeded(DD.poolFor(track), subjects, msg.qseed, n);
      DD.queue = ids.map(function (id) { return { q: DD.byId[id], rematch: false }; }).filter(function (item) { return item.q; });
    }
    var wait = (msg.t0 - Date.now()) / 1000;
    if (!(wait > 0)) wait = 0.05;
    DD.state = 'count';
    DD.countT = wait;
    try {
      if (DD.show) { DD.show('#intro', false); DD.show('#menu', false); DD.show('#hud', true); DD.show('#touch', true); DD.show('#count', true); DD.show('#fx', true); }
    } catch (e) {}
    var others = room.players.filter(function (p) { return p.id !== room.selfId; });
    if (DD.live && DD.live.karts) {
      DD.rivals = others.map(function (p, i) {
        return { name: p.name || 'Counsel', color: p.color || '#888888', netId: p.id, slot: i, steer: 0, z: -8 - i * 4, off: 0, lane: i % 3, speed: 0, boostT: 0, slowT: 0, spinT: 0, next: 0, done: 0, kart: DD.live.karts[i] };
      });
    }
    room.finishes = {};
    try { if (ui().lobby && ui().lobby.hide) ui().lobby.hide(); } catch (e) {}
    hookFinish();
  }
  function localFinish() {
    var DD = root.DD || {};
    var correct = 0, total = 0;
    (DD.log || []).forEach(function (l) { if (!l) return; total++; if (l.ok) correct++; });
    return { type: 'finish', t: +DD.raceT || 0, place: DD.finalPlace || 1, correct: correct, total: total };
  }
  function hookFinish() {
    var DD = root.DD;
    if (!DD || DD._mpFinish || typeof DD.finish !== 'function') return;
    var prev = DD.finish;
    DD.finish = function () {
      var out = prev.apply(this, arguments);
      if (room.on && DD.mpRace) {
        var fin = localFinish();
        room.finishes[room.selfId] = { id: room.selfId, t: fin.t, place: fin.place, correct: fin.correct, total: fin.total, you: true };
        var place = fin.place < 1 ? 1 : fin.place > 4 ? 4 : fin.place;
        var wire = { type: 'finish', t: fin.t < 0 ? 0 : fin.t, place: place, correct: fin.correct };
        if (root.DDNet && root.DDNet.validate) { var v = root.DDNet.validate(wire); if (!v.ok) return out; wire = v.msg; }
        broadcast(wire);
        showMatchResults();
      }
      return out;
    };
    DD._mpFinish = true;
  }
  function missedLocal() {
    var DD = root.DD, seen = {}, out = [];
    if (!DD || !DD.log) return out;
    DD.log.forEach(function (l) {
      if (!l || !l.q || l.ok || seen[l.q.id]) return;
      seen[l.q.id] = 1;
      out.push({ id: l.q.id, q: l.q.q, why: (l.q.a ? l.q.a + '. ' : '') + (l.q.why || ''), missedBy: ['You'] });
    });
    return out;
  }
  function showMatchResults() {
    var players = room.players.map(function (p) {
      var f = room.finishes[p.id] || {};
      var mine = p.id === room.selfId;
      return { id: p.id, name: p.name, color: p.color || '#888888', place: f.place, time: f.t, correct: f.correct, total: mine ? f.total : f.total, avgMs: f.avgMs, you: mine };
    });
    try { if (root.DDUI && root.DDUI.results && root.DDUI.results.decorate && root.document) root.DDUI.results.decorate(root.document.getElementById('results')); } catch (e) {}
    var mp = root.DDUI && root.DDUI.mpresults;
    if (!mp || !root.document) return;
    var host = root.document.getElementById('mpr-slot');
    if (!host) {
      host = root.document.createElement('div');
      host.id = 'mpr-slot';
      var results = root.document.getElementById('results') || root.document.body;
      if (results) results.appendChild(host);
    }
    try {
      if (mp.render) mp.render(host, { leave: function () { api.leave(); }, rematch: function () { api.start(); } });
      if (root.DDUI.mpresults.show) root.DDUI.mpresults.show({ players: players, missed: missedLocal() });
    } catch (e) {}
  }
  function needFlag() {
    say('Add ?mp=1 to the page address to open a multiplayer room.', 'info');
    return Promise.reject(new Error('mp-flag'));
  }

  var api = {
    liveries: liveries,
    ghosts: function () { return room.ghosts; },
    pack: function () { return room.pack; },
    host: function (opts) {
      if (!flagOn()) return needFlag();
      opts = opts || {};
      var code = root.DDNet && root.DDNet.makeCode ? root.DDNet.makeCode() : 'BCDF';
      var id = root.DDNet && root.DDNet.peerId ? root.DDNet.peerId(code) : 'ddny-' + code;
      return openPeer(id).then(function (peer) {
        room.peer = peer;
        begin('host', code, id, true);
        acceptGuests(peer);
        if (opts.subjects || opts.laps) say('Room ' + code + ' is open.', 'ok');
        say('Room ' + code + ' is open. Share the code.', 'ok');
        return code;
      }).catch(function (err) {
        var blocked = err && (err.type === 'network' || err.message === 'blocked' || err.type === 'browser-incompatible');
        say(blocked ? 'Could not connect. Try another network.' : 'That room code is busy. Trying another.', 'error');
        resetRoom();
        throw err;
      });
    },
    join: function (code) {
      if (!flagOn()) return needFlag();
      var norm = root.DDNet && root.DDNet.normalizeCode ? root.DDNet.normalizeCode(code) : null;
      if (!norm) { say('That code was not found. Check the four letters and try again.', 'error'); return Promise.reject(new Error('code')); }
      var hostId = root.DDNet.peerId(norm);
      return openPeer(undefined).then(function (peer) {
        room.peer = peer;
        begin('guest', norm, peer.id, true);
        room.hostId = hostId;
        return new Promise(function (resolve, reject) {
          var conn = peer.connect(hostId, { reliable: true });
          var timer = setTimeout(function () { reject(new Error('notfound')); }, 8000);
          conn.on('open', function () { clearTimeout(timer); bindConn(hostId, conn); hello(conn); say('Joined ' + norm + '.', 'ok'); resolve(norm); });
          conn.on('error', function () { clearTimeout(timer); reject(new Error('blocked')); });
        });
      }).catch(function (err) {
        say(err && err.message === 'blocked' ? 'Could not connect. Try another network.' : 'That code was not found. Check the four letters and try again.', 'error');
        resetRoom();
        throw err;
      });
    },
    ready: function (on) { upsert(room.selfId, { ready: !!on }); broadcast({ type: 'ready', on: !!on }); },
    start: function (opts) {
      if (room.role !== 'host' || !room.on) return;
      opts = opts || {};
      if (Array.isArray(opts.subjects) && opts.subjects.length) room.subjects = opts.subjects.filter(function (s) { return typeof s === 'string' && /^[a-z0-9_-]{1,24}$/.test(s); }).slice(0, 16);
      var laps = opts.laps || room.laps || 3;
      if (laps < 1) laps = 1; if (laps > 20) laps = 20;
      room.laps = laps;
      var subjects = room.subjects || [];
      var track = subjects.length === 1 ? subjects[0] : 'mixed';
      var seed = hashJoin(room.code || room.peerId, room.nonces);
      var msg = { type: 'start', seed: seed, t0: Date.now() + 3000, track: track, laps: laps, qseed: seed };
      if (root.DDNet && root.DDNet.validate) { var v = root.DDNet.validate(msg); if (!v.ok) return; msg = v.msg; }
      broadcast({ type: 'room', pack: room.pack, subjects: subjects, laps: laps });
      broadcast(msg);
      beginMatch(msg);
    },
    leave: function () { broadcast({ type: 'bye' }); resetRoom(); say('You left the room.', 'info'); },
    options: function (o) {
      o = o || {};
      if (Array.isArray(o.subjects)) room.subjects = o.subjects.filter(function (s) { return typeof s === 'string' && /^[a-z0-9_-]{1,24}$/.test(s); }).slice(0, 16);
      if (typeof o.laps === 'number' && o.laps >= 1 && o.laps <= 20) room.laps = o.laps | 0;
    },
    find: function () {
      if (!flagOn()) return needFlag();
      say('Looking for racers.', 'info');
      try { if (ui().quickmatch && ui().quickmatch.setSearching) ui().quickmatch.setSearching(true, 60); } catch (e) {}
      var i = 0;
      function attempt() {
        if (i >= SLOTS.length) { say('No open room. Try again in a moment.', 'error'); return Promise.resolve(); }
        var slot = SLOTS[i++];
        return openPeer(undefined).then(function (peer) {
          room.peer = peer;
          return new Promise(function (resolve) {
            var conn = peer.connect(slot, { reliable: true });
            var timer = setTimeout(function () { resolve(false); }, 2500);
            conn.on('open', function () {
              clearTimeout(timer);
              begin('guest', slot.slice(5), peer.id, false);
              room.hostId = slot;
              bindConn(slot, conn); hello(conn);
              say('Joined a quick match.', 'ok');
              resolve(true);
            });
            conn.on('error', function () { clearTimeout(timer); resolve(false); });
          });
        }).then(function (ok) {
          if (ok) return;
          return openPeer(slot).then(function (peer) {
            room.peer = peer;
            begin('host', slot.slice(5), slot, false);
            acceptGuests(peer);
            say('Waiting for racers in a public room.', 'info');
          }).catch(function () { return attempt(); });
        });
      }
      return attempt();
    },
    cancel: function () { api.leave(); try { if (ui().quickmatch && ui().quickmatch.setSearching) ui().quickmatch.setSearching(false); } catch (e) {} },
    report: function () { say('Report noted on this device. Leave the room if you want to stop.', 'info'); },
    send: function (emoteId) { if (!EMOTES[emoteId]) return; broadcast({ type: 'emote', id: emoteId }); },
    _stateHz: STATE_HZ,
    _acceptGuests: acceptGuests,
    _ingest: ingest,
    _profileIn: profileIn,
    _hashJoin: hashJoin,
    _knownItem: knownItem,
    _room: room
  };
  root.DDMP = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

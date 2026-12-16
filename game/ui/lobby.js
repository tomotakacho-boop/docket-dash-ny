/* Lobby UI (owner: Claude). Pure UI layer: no networking. Engine supplies api (see docs/12-multiplayer.md, Lobby UI).
   api.host(options)  options = {subjects:[id], laps:n}; may return a code string, {code}, or a promise of either
   api.join(code, name, liveryId) ; api.ready(on) ; api.start(options) ; api.leave() ; api.liveries() -> [{id,name,color}]
   Optional: api.options(options) is called when the host changes subjects or laps.
   Engine calls: setPlayers([{id,name,color|livery,ready,host,you}]), setRoom(code), setStatus(text,kind), reset(), show(), hide(). */
(function (root) {
  'use strict';
  var ALPHABET = 'BCDFGHJKLMNPQRSTVWXZ', CODE_LEN = 4, MAX_PLAYERS = 4, NAME_MAX = 16, LAPS = [2, 3, 5];
  var SUBJECTS = [['civpro', 'Civil Procedure'], ['conlaw', 'Constitutional Law'], ['contracts', 'Contracts'], ['crim', 'Criminal Law'], ['evidence', 'Evidence'], ['property', 'Real Property'], ['torts', 'Torts'], ['ny', 'New York distinctions']];
  var MESSAGES = {
    notFound: 'That code was not found. Check the five characters and try again.',
    full: 'That lobby is full (4 players).',
    blocked: 'Connection blocked. Your network may not allow direct play; try another network.',
    hostLeft: 'The host left, so the lobby is closed.'
  };
  var FALLBACK = [{ id: 'owl', name: 'Obiter Owl', color: '#f6c433' }, { id: 'bulldog', name: 'Bench Bulldog', color: '#e2323d' }, { id: 'pigeon', name: 'Plaintiff Pigeon', color: '#3fd6a0' }];

  function normalizeCode(s) {
    var up = String(s == null ? '' : s).toUpperCase(), out = '';
    for (var i = 0; i < up.length && out.length < CODE_LEN; i++) if (ALPHABET.indexOf(up.charAt(i)) >= 0) out += up.charAt(i);
    return out;
  }
  function cls(e, c, on) {
    if (e.classList && e.classList.toggle) { e.classList.toggle(c, !!on); return; }
    var l = (e.className || '').split(' ').filter(Boolean), i = l.indexOf(c);
    if (on && i < 0) l.push(c); else if (!on && i >= 0) l.splice(i, 1);
    e.className = l.join(' ');
  }

  function render(host, api) {
    if (!host) return null;
    api = api || {};
    var doc = host.ownerDocument || root.document;
    function mk(tag, c, txt) { var e = doc.createElement(tag); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
    function btn(c, txt, fn) { var b = mk('button', c, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function call(name, a, b, c) { try { if (typeof api[name] === 'function') return api[name](a, b, c); } catch (e) { status('Something went wrong. Please try again.', 'error'); } }
    function liveries() { var l; try { l = api.liveries && api.liveries(); } catch (e) { l = null; } return Array.isArray(l) && l.length ? l : FALLBACK; }
    function colorOf(p) {
      if (p.color) return p.color;
      var l = liveries(); for (var i = 0; i < l.length; i++) if (l[i].id === p.livery) return l[i].color;
      return '#888888';
    }

    host.textContent = '';
    var panel = mk('section', 'lobby'); panel.setAttribute('aria-labelledby', 'lobby-title');
    var title = mk('h2', 'lb-title', 'Play with friends'); title.id = 'lobby-title'; title.tabIndex = -1;
    panel.appendChild(title);
    var statusEl = mk('p', 'lb-status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
    var state = { view: 'choose', players: [], code: '', ready: false, subjects: SUBJECTS.map(function (s) { return s[0]; }), laps: 3, liv: liveries()[0].id };

    /* ---- choose ---- */
    var choose = mk('div', 'lb-view lb-choose');
    choose.appendChild(mk('p', 'lb-lead', 'Race up to 4 friends on the same questions. Pick one:'));
    var choices = mk('div', 'lb-choices');
    var bHost = btn('lb-btn lb-big', 'Host a room', function () { startHost(); });
    var bJoin = btn('lb-btn lb-big lb-alt', 'Join with a code', function () { go('join'); });
    bHost.setAttribute('aria-label', 'Host a room and get a code to share');
    choices.appendChild(bHost); choices.appendChild(bJoin); choose.appendChild(choices);

    /* ---- join form ---- */
    var join = mk('form', 'lb-view lb-join'); join.setAttribute('novalidate', 'novalidate');
    var codeIn = mk('input', 'lb-input lb-codein'); codeIn.type = 'text'; codeIn.id = 'lb-code'; codeIn.maxLength = CODE_LEN + 4;
    codeIn.setAttribute('autocomplete', 'off'); codeIn.setAttribute('autocapitalize', 'characters'); codeIn.setAttribute('spellcheck', 'false');
    codeIn.setAttribute('inputmode', 'text'); codeIn.setAttribute('aria-label', 'Room code, 4 letters'); codeIn.placeholder = 'BKTM';
    var nameIn = mk('input', 'lb-input'); nameIn.type = 'text'; nameIn.id = 'lb-name'; nameIn.maxLength = NAME_MAX;
    nameIn.setAttribute('autocomplete', 'nickname'); nameIn.setAttribute('aria-label', 'Your name, up to 16 characters'); nameIn.placeholder = 'Your name';
    function field(label, input) { var l = mk('label', 'lb-field'); l.setAttribute('for', input.id); l.appendChild(mk('span', 'lb-label', label)); l.appendChild(input); return l; }
    join.appendChild(field('Room code', codeIn)); join.appendChild(field('Your name', nameIn));
    var pick = mk('div', 'lb-pick'); pick.setAttribute('role', 'radiogroup'); pick.setAttribute('aria-label', 'Car livery');
    var pickCards = [];
    function syncPick() { pickCards.forEach(function (c) { var on = c.dataset.id === state.liv; c.setAttribute('aria-checked', on ? 'true' : 'false'); c.tabIndex = on ? 0 : -1; cls(c, 'on', on); }); }
    function choose_(i, focus) {
      var n = pickCards.length; i = (i + n) % n; state.liv = pickCards[i].dataset.id; syncPick();
      if (focus && pickCards[i].focus) pickCards[i].focus();
    }
    liveries().forEach(function (l, i) {
      var c = mk('button', 'lb-card'); c.type = 'button'; c.setAttribute('role', 'radio'); if (!c.dataset) c.dataset = {}; c.dataset.id = l.id;
      var sw = mk('span', 'lb-swatch'); sw.setAttribute('aria-hidden', 'true'); sw.style.background = l.color || '#888888';
      c.appendChild(sw); c.appendChild(mk('span', 'lb-cname', l.name || l.id));
      c.addEventListener('click', function () { choose_(i, false); });
      c.addEventListener('keydown', function (ev) {
        var k = ev.key, d = 0;
        if (k === 'ArrowRight' || k === 'ArrowDown') d = 1; else if (k === 'ArrowLeft' || k === 'ArrowUp') d = -1;
        else if (k === 'Enter' || k === ' ') { if (ev.preventDefault) ev.preventDefault(); choose_(i, false); return; }
        if (d) { if (ev.preventDefault) ev.preventDefault(); choose_(i + d, true); }
      });
      pickCards.push(c); pick.appendChild(c);
    });
    syncPick();
    var pf = mk('div', 'lb-field'); pf.appendChild(mk('span', 'lb-label', 'Livery')); pf.appendChild(pick); join.appendChild(pf);
    var joinRow = mk('div', 'lb-row');
    var bBack1 = btn('lb-btn lb-alt', 'Back', function () { go('choose'); });
    var bDoJoin = mk('button', 'lb-btn'); bDoJoin.type = 'submit'; bDoJoin.textContent = 'Join'; bDoJoin.disabled = true;
    joinRow.appendChild(bBack1); joinRow.appendChild(bDoJoin); join.appendChild(joinRow);
    join.appendChild(mk('p', 'lb-note', 'A free public service introduces players; no accounts, no data stored.'));
    function syncJoin() { bDoJoin.disabled = normalizeCode(codeIn.value).length !== CODE_LEN; }
    function onCode() { var v = normalizeCode(codeIn.value); if (codeIn.value !== v) codeIn.value = v; syncJoin(); }
    codeIn.addEventListener('input', onCode); codeIn.addEventListener('change', onCode);
    codeIn.addEventListener('paste', function () { if (root.setTimeout) root.setTimeout(onCode, 0); });
    join.addEventListener('submit', function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      onCode();
      var code = normalizeCode(codeIn.value);
      if (code.length !== CODE_LEN) { status('Enter the 4-letter room code.', 'error'); return; }
      var nm = String(nameIn.value || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) || 'Racer';
      state.code = code; status('Joining...', 'info');
      var r = call('join', code, nm, state.liv);
      if (r && typeof r.then === 'function') r.then(function () { if (state.view === 'join') go('room'); }, function () { status(MESSAGES.blocked, 'error'); });
      else go('room');
    });

    /* ---- room (host and guest) ---- */
    var room = mk('div', 'lb-view lb-room');
    var codeBox = mk('div', 'lb-codebox');
    codeBox.appendChild(mk('span', 'lb-label', 'Room code'));
    var codeBig = mk('div', 'lb-code'); codeBig.setAttribute('role', 'img');
    var copyBtn = btn('lb-btn lb-alt lb-copy', 'Copy', copyCode);
    var codeRow = mk('div', 'lb-row lb-coderow'); codeRow.appendChild(codeBig); codeRow.appendChild(copyBtn); codeBox.appendChild(codeRow);
    room.appendChild(codeBox);
    var plist = mk('ul', 'lb-players'); plist.setAttribute('aria-label', 'Players');
    room.appendChild(plist);
    var waiting = mk('p', 'lb-waiting'); room.appendChild(waiting);
    var readyBtn = btn('lb-btn lb-ready', 'I am ready', function () { setReady(!state.ready); });
    readyBtn.setAttribute('aria-pressed', 'false'); room.appendChild(readyBtn);
    var opts = mk('div', 'lb-opts');
    var fs = mk('fieldset', 'lb-subjects'); fs.appendChild(mk('legend', 'lb-label', 'Subjects'));
    var boxes = [];
    SUBJECTS.forEach(function (s) {
      var l = mk('label', 'lb-check'), cb = mk('input'); cb.type = 'checkbox'; cb.checked = true; cb.value = s[0];
      cb.addEventListener('change', function () {
        var sel = boxes.filter(function (b) { return b.checked; });
        if (!sel.length) { cb.checked = true; status('Keep at least one subject.', 'info'); return; }
        state.subjects = sel.map(function (b) { return b.value; }); call('options', getOptions());
      });
      boxes.push(cb); l.appendChild(cb); l.appendChild(mk('span', '', s[1])); fs.appendChild(l);
    });
    opts.appendChild(fs);
    var lf = mk('fieldset', 'lb-laps'); lf.appendChild(mk('legend', 'lb-label', 'Laps'));
    var lapBtns = [];
    function syncLaps() { lapBtns.forEach(function (b) { var on = Number(b.value) === state.laps; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; cls(b, 'on', on); }); }
    var lapGroup = mk('div', 'lb-lapgroup'); lapGroup.setAttribute('role', 'radiogroup'); lapGroup.setAttribute('aria-label', 'Number of laps');
    LAPS.forEach(function (n, i) {
      var b = mk('button', 'lb-lap', String(n)); b.type = 'button'; b.value = String(n); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n + ' laps');
      function set(j, focus) { j = (j + LAPS.length) % LAPS.length; state.laps = LAPS[j]; syncLaps(); if (focus && lapBtns[j].focus) lapBtns[j].focus(); call('options', getOptions()); }
      b.addEventListener('click', function () { set(i, false); });
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, d = 0;
        if (k === 'ArrowRight' || k === 'ArrowDown') d = 1; else if (k === 'ArrowLeft' || k === 'ArrowUp') d = -1;
        if (d) { if (ev.preventDefault) ev.preventDefault(); set(i + d, true); }
      });
      lapBtns.push(b); lapGroup.appendChild(b);
    });
    lf.appendChild(lapGroup); opts.appendChild(lf); room.appendChild(opts); syncLaps();
    var roomRow = mk('div', 'lb-row');
    var bLeave = btn('lb-btn lb-alt', 'Leave', function () { call('leave'); state.players = []; state.ready = false; go('choose'); });
    var bStart = btn('lb-btn lb-start', 'Start race', function () { if (canStart()) call('start', getOptions()); });
    bStart.disabled = true;
    roomRow.appendChild(bLeave); roomRow.appendChild(bStart); room.appendChild(roomRow);
    var startHint = mk('p', 'lb-note', ''); room.appendChild(startHint);

    [choose, join, room].forEach(function (v) { panel.appendChild(v); });
    panel.appendChild(statusEl);
    host.appendChild(panel);

    /* ---- logic ---- */
    function getOptions() { return { subjects: state.subjects.slice(), laps: state.laps }; }
    function isHost() { return state.view === 'host'; }
    function readyCount() { return state.players.filter(function (p) { return p.ready; }).length; }
    function canStart() { return isHost() && readyCount() >= 2; }
    function setReady(on, quiet) {
      state.ready = !!on; readyBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      readyBtn.textContent = on ? 'Ready (tap to undo)' : 'I am ready'; cls(readyBtn, 'on', on);
      if (!quiet) call('ready', !!on);
    }
    function syncStart() {
      var n = state.players.length, rc = readyCount();
      bStart.disabled = !canStart();
      bStart.setAttribute('aria-disabled', bStart.disabled ? 'true' : 'false');
      waiting.textContent = n < 2 ? 'Waiting for players (' + n + ' of ' + MAX_PLAYERS + ')' : rc < 2 ? 'Waiting for players to get ready (' + rc + ' of ' + n + ' ready)' : rc < n ? rc + ' of ' + n + ' ready; you can start now or wait.' : 'Everyone is ready.';
      startHint.textContent = isHost() ? (canStart() ? 'You are the host. Start whenever you like.' : 'Start unlocks when at least 2 players are ready.') : 'Only the host can start the race.';
    }
    function drawPlayers() {
      plist.textContent = '';
      for (var i = 0; i < MAX_PLAYERS; i++) {
        var p = state.players[i], li = mk('li', 'lb-player' + (p ? '' : ' empty'));
        if (p) {
          var sw = mk('span', 'lb-swatch'); sw.setAttribute('aria-hidden', 'true'); sw.style.background = colorOf(p);
          li.appendChild(sw);
          var nm = mk('span', 'lb-pname', String(p.name || 'Racer')); li.appendChild(nm);
          var tags = (p.host ? ' Host' : '') + (p.you ? ' You' : ''); if (tags) li.appendChild(mk('span', 'lb-tag', tags.trim().replace(' ', ', ')));
          var rd = mk('span', 'lb-rd' + (p.ready ? ' yes' : ''), p.ready ? '✓ Ready' : 'Not ready'); li.appendChild(rd);
        } else { li.appendChild(mk('span', 'lb-pname', 'Open seat')); }
        plist.appendChild(li);
      }
    }
    function setCodeText(c) {
      state.code = c || ''; codeBig.textContent = state.code || '-----';
      codeBig.setAttribute('aria-label', state.code ? 'Room code ' + state.code.split('').join(' ') : 'Room code not ready yet');
    }
    function setHidden(e, h) { cls(e, 'hidden', h); e.hidden = !!h; }
    function go(v) {
      state.view = v;
      setHidden(choose, v !== 'choose'); setHidden(join, v !== 'join'); setHidden(room, v !== 'host' && v !== 'room');
      setHidden(opts, v !== 'host'); setHidden(bStart, v !== 'host'); setHidden(startHint, false); setHidden(copyBtn, false);
      if (v === 'choose') { state.players = []; status('', ''); }
      if (v === 'join') { status('', ''); }
      if (v === 'host' || v === 'room') { setCodeText(state.code); setReady(false, true); drawPlayers(); syncStart(); }
      var f = v === 'join' ? codeIn : v === 'choose' ? bHost : title;
      if (f.focus) f.focus();
    }
    function startHost() {
      state.code = ''; go('host'); status('Setting up your room...', 'info');
      var r = call('host', getOptions());
      function got(x) { var c = x && typeof x === 'object' ? x.code : x; if (c) { setCodeText(String(c).toUpperCase()); status('Share this code with friends.', 'info'); } }
      if (r && typeof r.then === 'function') r.then(got, function () { status(MESSAGES.blocked, 'error'); }); else got(r);
    }
    function copyCode() {
      var c = state.code; if (!c) return;
      function ok() { status('Code copied.', 'ok'); }
      function fallback() {
        try {
          var ta = doc.createElement('textarea'); ta.value = c; ta.setAttribute('readonly', 'readonly'); ta.className = 'sr';
          doc.body.appendChild(ta); ta.select(); var done = doc.execCommand && doc.execCommand('copy'); doc.body.removeChild(ta);
          if (done) { ok(); return; }
        } catch (e) {}
        status('Could not copy. The code is ' + c.split('').join(' ') + '.', 'info');
      }
      try {
        var nav = root.navigator;
        if (nav && nav.clipboard && nav.clipboard.writeText) { nav.clipboard.writeText(c).then(ok, fallback); return; }
      } catch (e) {}
      fallback();
    }
    function status(text, kind) {
      statusEl.textContent = text || ''; statusEl.setAttribute('data-kind', kind || '');
      cls(statusEl, 'empty', !text); cls(statusEl, 'err', kind === 'error');
    }
    panel.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.view !== 'choose') { if (state.view === 'join') go('choose'); else bLeave.click(); }
    });
    onCode(); status('', ''); go('choose');

    var api2 = {
      el: panel, messages: MESSAGES, normalizeCode: normalizeCode, getOptions: getOptions,
      render: render,
      setPlayers: function (list) {
        state.players = (Array.isArray(list) ? list : []).slice(0, MAX_PLAYERS);
        state.players.forEach(function (p) { if (p.you && !!p.ready !== state.ready) { state.ready = !!p.ready; readyBtn.setAttribute('aria-pressed', state.ready ? 'true' : 'false'); readyBtn.textContent = state.ready ? 'Ready (tap to undo)' : 'I am ready'; cls(readyBtn, 'on', state.ready); } });
        if (state.view === 'join') go('room');
        drawPlayers(); syncStart();
      },
      setRoom: function (code) { setCodeText(String(code || '').toUpperCase()); },
      setStatus: status,
      reset: function () { state.players = []; go('choose'); },
      show: function () { setHidden(panel, false); },
      hide: function () { setHidden(panel, true); }
    };
    root.DDUI = root.DDUI || {};
    Object.keys(api2).forEach(function (k) { if (k !== 'render') root.DDUI.lobby[k] = api2[k]; });
    return api2;
  }

  var lobby = { render: render, setPlayers: noop, setStatus: noop, show: noop, hide: noop, setRoom: noop, reset: noop, normalizeCode: normalizeCode, messages: MESSAGES, ALPHABET: ALPHABET };
  function noop() {}
  root.DDUI = root.DDUI || {}; root.DDUI.lobby = lobby;
  if (typeof module !== 'undefined' && module.exports) module.exports = lobby;
})(typeof window !== 'undefined' ? window : globalThis);

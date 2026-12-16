/* Home menu (owner: Claude). Turns the crowded #menu into a top-level home: big entries first, race setup behind Play now,
   rules / controls / exam facts in collapsible sections. No index.html changes: it re-parents and hides existing nodes.
   API: DDUI.home = { show(), showSetup(), mode(), build() }. Every module is optional. DOM via createElement/textContent only. */
(function (root) {
  'use strict';
  var doc = root.document; if (!doc) return;
  var DDUI = root.DDUI = root.DDUI || {};
  var TOUR = 'docketdash.tour';
  var menu = null, home = null, info = null, back = null, status = null, playBtn = null, current = 'home', built = false, subs = {};

  function mk(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function byId(id) { return doc.getElementById(id); }
  function firstFirstVisit() { try { return root.localStorage.getItem(TOUR) === null; } catch (e) { return false; } }
  function say(t) { if (status) status.textContent = t || ''; }
  function setMode(m) {
    current = m; if (!menu) return;
    var c = String(menu.className || '').split(/\s+/).filter(function (x) { return x && x !== 'dh-home' && x !== 'dh-setup'; });
    c.push(m === 'setup' ? 'dh-setup' : 'dh-home'); menu.className = c.join(' ');
  }
  /* Find an existing #hub button by its visible label (hub.js exposes no open-by-id). */
  function hubClick(label) {
    try {
      var hub = byId('hub'), list = hub && hub.children ? hub.children : [];
      for (var i = 0; i < list.length; i++) if (list[i].textContent === label) { list[i].click(); return true; }
    } catch (e) {}
    say('That part is not available yet.'); return false;
  }
  function tutorial() {
    try {
      if (root.DD && typeof root.DD.startTutorial === 'function') { root.DD.startTutorial(); return; }
      if (DDUI.onboarding && typeof DDUI.onboarding.start === 'function') { DDUI.onboarding.start(); return; }
    } catch (e) {}
    say('The tutorial is not available yet.');
  }
  function show() {
    if (!built) build(); setMode('home'); say('');
    try { if (playBtn && playBtn.focus) playBtn.focus(); } catch (e) {}
  }
  function showSetup() {
    if (!built) build(); setMode('setup'); say('');
    try { if (back && back.focus) back.focus(); } catch (e) {}
  }

  function entry(label, sub, cls, fn) {
    var b = mk('button', 'dh-btn' + (cls ? ' ' + cls : '')); b.type = 'button';
    b.appendChild(mk('span', 'dh-label', label)); b.appendChild(mk('span', 'dh-sub', sub));
    b.addEventListener('click', fn); return b;
  }
  /* A button that opens a small row of choices, each delegating to a #hub button. */
  function group(label, sub, choices) {
    var wrap = mk('div', 'dh-group'), b = entry(label, sub, '', function () {}), row = mk('div', 'dh-choices');
    var rid = 'dh-ch-' + label.toLowerCase(); row.id = rid; row.hidden = true; row.setAttribute('role', 'group'); row.setAttribute('aria-label', label);
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', rid);
    choices.forEach(function (c) {
      var x = mk('button', 'dh-choice', c[0]); x.type = 'button';
      x.addEventListener('click', function () { hubClick(c[1]); }); row.appendChild(x);
    });
    b.addEventListener('click', function () {
      var open = row.hidden; Object.keys(subs).forEach(function (k) { subs[k].row.hidden = true; subs[k].btn.setAttribute('aria-expanded', 'false'); });
      row.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && row.children[0] && row.children[0].focus) { try { row.children[0].focus(); } catch (e) {} }
    });
    subs[label] = { row: row, btn: b }; wrap.appendChild(b); wrap.appendChild(row); return wrap;
  }
  function disclosure(title, nodes, id) {
    var d = mk('details', 'dh-disc'); if (id) d.id = id;
    d.appendChild(mk('summary', 'dh-sum', title));
    var body = mk('div', 'dh-disc-body'); nodes.forEach(function (n) { if (n) body.appendChild(n); }); d.appendChild(body); return d;
  }

  function build() {
    if (built) return; menu = byId('menu'); if (!menu) return;
    var pick = byId('pick'), pickSec = pick && pick.parentNode, wrap = pickSec && pickSec.parentNode;
    if (!pickSec || !wrap) return;
    built = true;
    home = mk('nav', 'dh-home-nav'); home.id = 'home'; home.setAttribute('aria-label', 'Main menu');
    var first = firstFirstVisit();
    playBtn = entry('Play now', 'Pick a driver and a track', 'dh-primary', showSetup);
    var tut = entry('Tutorial', first ? 'Start here: a short guided drive' : 'A short guided drive', first ? 'dh-first' : '', tutorial);
    if (first) tut.appendChild(mk('span', 'dh-badge', 'New'));
    home.appendChild(playBtn);
    home.appendChild(group('Multiplayer', 'Friends or Quick Match', [['Play with friends', 'Play with friends'], ['Quick Match', 'Quick Match']]));
    home.appendChild(tut);
    home.appendChild(entry('Garage', 'Customize your kart', '', function () { hubClick('Customize'); }));
    home.appendChild(group('Study', 'Drill and exam choice', [['Drill', 'Drill'], ['Choose exam', 'Choose exam']]));
    home.appendChild(group('Profile', 'Progress, name and avatar', [['Progress', 'Profile'], ['Name and avatar', 'Name and avatar']]));
    home.appendChild(entry('Settings', 'Sound and options', '', function () { hubClick('Settings'); }));
    wrap.insertBefore(home, pickSec);
    status = mk('p', 'dh-status'); status.id = 'dh-status'; status.setAttribute('role', 'status'); wrap.insertBefore(status, pickSec);

    back = mk('button', 'dh-back', 'Back'); back.type = 'button'; back.setAttribute('aria-label', 'Back to main menu');
    back.addEventListener('click', function () { show(); });
    pickSec.insertBefore(back, pickSec.children[0] || null);

    /* collapsible sections: move the existing nodes, nothing is deleted */
    var how = menu.querySelector('.how'), keys = menu.querySelector('.keys'), exam = byId('exam'), examSec = exam && exam.parentNode, note = byId('note');
    var parts = [];
    var d1 = (how || keys) ? disclosure('How it works', [how, keys], 'dh-how') : null;
    var d2 = examSec ? disclosure('About this exam', [examSec, note], 'dh-exam') : null;
    if (d1) parts.push(d1); if (d2) parts.push(d2);
    info = mk('div', 'dh-info'); info.id = 'dh-info'; parts.forEach(function (p) { info.appendChild(p); });
    wrap.insertBefore(info, pickSec.nextSibling || null);
    setMode('home');
  }

  DDUI.home = { show: show, showSetup: showSetup, build: build, mode: function () { return current; } };
  function init() { try { build(); } catch (e) {} }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined' && module.exports) module.exports = (typeof window !== 'undefined' ? window : globalThis).DDUI.home;

/* Home menu (owner: Claude). The front page is ONLY six big section buttons under a wordmark (plus a compact streak badge, an optional
   Today's Docket tile and a small Help row). Each section opens an in-page panel of choices. Race setup (#pick) stays behind Quick Race.
   No index.html changes: it re-parents and hides existing nodes. Background is static (see home.css).
   API: DDUI.home = { show(), showSetup(), mode(), build() }. Every module is optional. DOM via createElement/textContent only. */
(function (root) {
  'use strict';
  var doc = root.document; if (!doc) return;
  var DDUI = root.DDUI = root.DDUI || {};
  var TOUR = 'docketdash.tour';
  var menu = null, home = null, grid = null, panels = null, info = null, back = null, status = null, badgeHost = null, helpRow = null;
  var cards = {}, panelEls = {}, openPanelKey = '', firstBtn = null, fromPanel = '', current = 'home', built = false, secs = {};

  function mk(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function byId(id) { return doc.getElementById(id); }
  function firstFirstVisit() { try { return root.localStorage.getItem(TOUR) === null; } catch (e) { return false; } }
  function say(t) { if (status) status.textContent = t || ''; }
  function focus(e) { try { if (e && e.focus) e.focus(); } catch (x) {} }
  function setClass(m) {
    var c = String(menu.className || '').split(/\s+/).filter(function (x) { return x && x !== 'dh-home' && x !== 'dh-setup'; });
    c.push(m === 'setup' ? 'dh-setup' : 'dh-home'); menu.className = c.join(' ');
  }
  function setMode(m) { current = m; if (menu) setClass(m); }
  function flag(on) {
    if (!menu) return; var c = String(menu.className || '').split(/\s+/).filter(function (x) { return x && x !== 'dh-panel'; });
    if (on) c.push('dh-panel'); menu.className = c.join(' ');
  }
  /* Find an existing #hub button by its visible label (hub.js exposes no open-by-id). */
  function hubClick(label) {
    try {
      var hub = byId('hub'), list = hub && hub.children ? hub.children : [];
      for (var i = 0; i < list.length; i++) if (list[i].textContent === label) { list[i].click(); return true; }
    } catch (e) {}
    say('That part is not available yet.'); return false;
  }
  function hubOpen(title, fill, closer) {
    try { if (DDUI.hub && typeof DDUI.hub.open === 'function') { DDUI.hub.open(title, fill, closer); return true; } } catch (e) {}
    return false;
  }
  function tutorial() {
    try {
      if (root.DD && typeof root.DD.startTutorial === 'function') { root.DD.startTutorial(); return; }
      if (DDUI.onboarding && typeof DDUI.onboarding.start === 'function') { DDUI.onboarding.start(); return; }
    } catch (e) {}
    say('The tutorial is not available yet.');
  }
  function walkCity() {
    var DD = root.DD;
    try { if (DD && typeof DD.enterCity === 'function') { DD.enterCity(); return; } } catch (e) {}
    campaign();
  }
  function campaign() {
    var has = DDUI.campaign && typeof DDUI.campaign.render === 'function';
    var ok = hubOpen('Campaign', function (h) {
      if (has) { try { DDUI.campaign.render(h, DDUI.campaignApi ? DDUI.campaignApi() : undefined); return; } catch (e) {} }
      h.appendChild(mk('p', 'dh-soon', 'Campaign coming soon'));
    });
    if (!ok) say(has ? 'The campaign cannot open here yet.' : 'Campaign coming soon');
  }
  function tour() {
    try { if (DDUI.menutour && typeof DDUI.menutour.start === 'function') { DDUI.menutour.start(); return; } } catch (e) {}
    say('The menu tour is not available yet.');
  }

  /* panels */
  function closePanel(refocus) {
    var k = openPanelKey; openPanelKey = ''; flag(false);
    if (grid) grid.hidden = false; if (helpRow) helpRow.hidden = false;
    Object.keys(panelEls).forEach(function (p) { panelEls[p].hidden = true; if (cards[p]) cards[p].setAttribute('aria-expanded', 'false'); });
    say(''); if (refocus && k && cards[k]) focus(cards[k]);
  }
  function openPanel(k) {
    if (!built) build(); if (!panelEls[k]) return;
    closePanel(false); openPanelKey = k; flag(true);
    grid.hidden = true; if (helpRow) helpRow.hidden = true; panelEls[k].hidden = false; cards[k].setAttribute('aria-expanded', 'true'); say('');
    var f = panelEls[k].children[1]; focus(f);
  }
  function show() {
    if (!built) build(); setMode('home'); closePanel(false); fromPanel = ''; refreshBadge();
    focus(firstBtn);
  }
  function showSetup() {
    if (!built) build(); fromPanel = openPanelKey || fromPanel; setMode('setup'); say('');
    focus(back);
  }

  function card(label, sub, cls, fn) {
    var b = mk('button', 'dh-btn' + (cls ? ' ' + cls : '')); b.type = 'button';
    b.appendChild(mk('span', 'dh-label', label)); b.appendChild(mk('span', 'dh-sub', sub));
    b.addEventListener('click', fn); return b;
  }
  function section(key, label, sub, cls, choices) {
    var b = card(label, sub, cls, function () { openPanel(key); }); cards[key] = b;
    if (key === 'single') b.setAttribute('data-city-managed', '1');
    var pid = 'dh-panel-' + key, p = mk('div', 'dh-panel'); p.id = pid; p.hidden = true; p.setAttribute('role', 'group'); p.setAttribute('aria-label', label);
    b.setAttribute('aria-controls', pid); b.setAttribute('aria-expanded', 'false');
    var head = mk('div', 'dh-phead'); head.appendChild(mk('h2', 'dh-ptitle', label));
    var bk = mk('button', 'dh-pback', 'Back'); bk.type = 'button'; bk.setAttribute('aria-label', 'Back to main menu'); bk.addEventListener('click', function () { closePanel(true); });
    p.appendChild(head); head.appendChild(bk);
    /* focus lands on the first choice: children[0] is the header, children[1] the first choice */
    choices.forEach(function (c) { var x = card(c[0], c[1], c[3] || '', c[2]); x.className += ' dh-choice'; if (c[4]) x.appendChild(mk('span', 'dh-badge', c[4])); p.appendChild(x); });
    p.addEventListener('keydown', function (e) { if (e && e.key === 'Escape') { closePanel(true); } });
    panelEls[key] = p; return b;
  }

  /* help content: lives in a holder, shown in the hub dialog (or inline when no hub) */
  function help(key, title) {
    var s = secs[key]; if (!s) return;
    var ok = hubOpen(title, function (h) { s.hidden = false; h.appendChild(s); }, function () { s.hidden = true; if (info) info.appendChild(s); });
    if (!ok) { var open = s.hidden; Object.keys(secs).forEach(function (k) { secs[k].hidden = true; }); s.hidden = !open; info.hidden = s.hidden; if (open) { s.setAttribute('tabindex', '-1'); focus(s); } }
  }
  function link(label, fn) { var b = mk('button', 'dh-link', label); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function refreshBadge() {
    if (!badgeHost) return; while (badgeHost.children.length) badgeHost.removeChild(badgeHost.children[0]);
    try { if (DDUI.streak && typeof DDUI.streak.badge === 'function') { var b = DDUI.streak.badge(); if (b) badgeHost.appendChild(b); } } catch (e) {}
  }

  function build() {
    if (built) return; menu = byId('menu'); if (!menu) return;
    var pick = byId('pick'), pickSec = pick && pick.parentNode, wrap = pickSec && pickSec.parentNode;
    if (!pickSec || !wrap) return;
    built = true;
    home = mk('nav', 'dh-home-nav'); home.id = 'home'; home.setAttribute('aria-label', 'Main menu');
    var first = firstFirstVisit();
    home.appendChild(mk('h1', 'dh-title', 'Docket Dash'));
    badgeHost = mk('div', 'dh-badgehost'); home.appendChild(badgeHost); refreshBadge();
    grid = mk('div', 'dh-grid');
    /* The city script also hooks the Single Player card to enter the city. Open the panel first and keep that second handler from firing: a capture listener on the grid handles this card's clicks itself. */
    grid.addEventListener('click', function (e) {
      var b = cards.single, n = e && e.target;
      while (n && n !== grid) { if (n === b) { e.stopPropagation(); openPanel('single'); return; } n = n.parentNode; }
    }, true);
    grid.appendChild(section('single', 'Single Player', 'Campaign, quick race, tutorial', 'dh-primary', [
      ['Walk the city', 'Talk to people, take their races', walkCity],
      ['Campaign map', 'Chapters, stars and who is next', campaign],
      ['Quick Race', 'Pick a driver, engine class and track', showSetup],
      ['Tutorial', first ? 'Start here: a short guided drive' : 'A short guided drive', tutorial, first ? 'dh-first' : '', first ? 'New' : '']
    ]));
    grid.appendChild(section('multi', 'Multiplayer', 'Friends or Quick Match', '', [
      ['Play with friends', 'Host or join a room', function () { hubClick('Play with friends'); }],
      ['Quick Match', 'Find a race now', function () { hubClick('Quick Match'); }]
    ]));
    grid.appendChild(section('study', 'Study', 'Drill, exams and your streak', '', [
      ['Drill', 'Practice questions', function () { hubClick('Drill'); }],
      ['Choose exam', 'Pick the exam you study', function () { hubClick('Choose exam'); }],
      ['Streak and week', 'Your days and this week', function () { hubClick('Streak and week'); }]
    ]));
    var garage = card('Garage', 'Customize your kart', '', function () { hubClick('Customize'); }); grid.appendChild(garage);
    grid.appendChild(section('profile', 'Profile', 'Progress, name and avatar', '', [
      ['Progress', 'Your stats and badges', function () { hubClick('Profile'); }],
      ['Name and avatar', 'Who you are on the track', function () { hubClick('Name and avatar'); }]
    ]));
    grid.appendChild(card('Settings', 'Sound and options', '', function () { hubClick('Settings'); }));
    firstBtn = cards.single; home.appendChild(grid);
    panels = mk('div', 'dh-panels'); Object.keys(panelEls).forEach(function (k) { panels.appendChild(panelEls[k]); }); home.appendChild(panels);
    wrap.insertBefore(home, pickSec);
    status = mk('p', 'dh-status'); status.id = 'dh-status'; status.setAttribute('role', 'status'); wrap.insertBefore(status, pickSec);

    back = mk('button', 'dh-back', 'Back'); back.type = 'button'; back.setAttribute('aria-label', 'Back to main menu');
    back.addEventListener('click', function () { var k = fromPanel; show(); if (k) openPanel(k); });
    pickSec.insertBefore(back, pickSec.children[0] || null);

    /* existing disclosure content moves into holders; nothing is deleted */
    var how = menu.querySelector('.how'), keys = menu.querySelector('.keys'), exam = byId('exam'), examSec = exam && exam.parentNode, note = byId('note');
    info = mk('div', 'dh-info'); info.id = 'dh-info'; info.hidden = true;
    function holder(id, nodes) { var s = mk('div', 'dh-sec'); s.id = id; s.hidden = true; nodes.forEach(function (n) { if (n) s.appendChild(n); }); info.appendChild(s); return s; }
    if (how || keys) secs.how = holder('dh-how', [how, keys]);
    if (examSec) secs.exam = holder('dh-exam', [examSec, note]);
    wrap.insertBefore(info, pickSec.nextSibling || null);

    helpRow = mk('div', 'dh-help'); helpRow.setAttribute('role', 'group'); helpRow.setAttribute('aria-label', 'Help');
    helpRow.appendChild(mk('span', 'dh-help-t', 'Help'));
    helpRow.appendChild(link('How it works', function () { help('how', 'How it works'); }));
    helpRow.appendChild(link('About this exam', function () { help('exam', 'About this exam'); }));
    helpRow.appendChild(link('Tour the menu', tour));
    wrap.insertBefore(helpRow, info);
    setMode('home');
  }

  DDUI.home = { show: show, showSetup: showSetup, build: build, mode: function () { return current; } };
  function init() { try { build(); } catch (e) {} }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined' && module.exports) module.exports = (typeof window !== 'undefined' ? window : globalThis).DDUI.home;

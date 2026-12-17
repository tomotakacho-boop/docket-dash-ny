/* Menu hub (owner: Claude). Adds a button row to the menu and opens each feature in an accessible dialog.
   Customize, Drill, Profile, Settings, Play with friends, Quick Match, Tour. Also renders the Daily Challenge and Study Plan cards inline.
   Everything is optional: a missing module just hides its button. DOM via createElement/textContent only. */
(function (root) {
  'use strict';
  var doc = root.document; if (!doc) return;
  var DDUI = root.DDUI = root.DDUI || {};
  function mk(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  var dlg = null, body = null, lastFocus = null, onClose = null;
  function escKey(e) { if (e.key === 'Escape' && dlg && !dlg.hidden) { e.preventDefault(); e.stopPropagation(); close(); } }

  function close() {
    if (!dlg) return; try { if (onClose) onClose(); } catch (e) {} onClose = null;
    dlg.hidden = true; doc.removeEventListener('keydown', escKey, true); var mn = doc.getElementById('menu'); if (mn && mn.removeAttribute) mn.removeAttribute('inert'); if (body) while (body.firstChild) body.removeChild(body.firstChild);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } lastFocus = null;
  }
  function ensure() {
    if (dlg) return;
    dlg = mk('div', 'hub-dlg'); dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'hub-title');
    var card = mk('div', 'hub-card'), head = mk('div', 'hub-head'), t = mk('h2', '', ''); t.id = 'hub-title';
    var x = mk('button', 'hub-x', 'Close'); x.type = 'button'; x.addEventListener('click', close);
    head.appendChild(t); head.appendChild(x); body = mk('div', 'hub-body'); card.appendChild(head); card.appendChild(body); dlg.appendChild(card);
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'Tab') { var f = dlg.querySelectorAll('button,input,select,a[href],[tabindex="0"]'), list = []; for (var i = 0; i < f.length; i++) if (!f[i].disabled && f[i].tabIndex >= 0) list.push(f[i]);
        if (!list.length) return; var first = list[0], last = list[list.length - 1], a = doc.activeElement;
        if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); } }
      e.stopPropagation();   /* menu/game keys must not fire while a dialog is open */
    });
    doc.body.appendChild(dlg);
  }
  function open(title, fill, closer) {
    ensure(); lastFocus = doc.activeElement; while (body.firstChild) body.removeChild(body.firstChild);
    doc.getElementById('hub-title').textContent = title; onClose = closer || null; var h = mk('div', 'hub-host'); body.appendChild(h); fill(h); dlg.hidden = false; doc.addEventListener('keydown', escKey, true); var mn = doc.getElementById('menu'); if (mn && mn.setAttribute) mn.setAttribute('inert', '');
    var f = dlg.querySelector('button,input,select'); if (f) { try { f.focus(); } catch (e) {} }
  }

  /* No connection layer yet: the screens work, the engine supplies the api when ready (window.DDMP). */
  function mpApi(kind) {
    var mp = root.DDMP;
    if (mp && typeof mp[kind] === 'function') return mp;
    return { host: function () { return Promise.reject(new Error('mp')); }, join: function () { return Promise.reject(new Error('mp')); }, ready: function () {}, start: function () {}, leave: function () {}, options: function () {},
      liveries: function () { return (root.DDLiveries && root.DDLiveries.list) || []; }, find: function () {}, cancel: function () {}, report: function () {}, send: function () {} };
  }
  var BTNS = [
    { id: 'exams', label: 'Choose exam', mod: 'packs', open: function (h) { DDUI.packs.render(h, { onSelect: function () { if (typeof close === 'function') close(); } }); } },
    { id: 'customize', label: 'Customize', mod: 'garage2', open: function (h) { DDUI.garage2.render(h); } },
    { id: 'drill', label: 'Drill', mod: 'drill', open: function (h) { DDUI.drill.render(h); }, closer: function () { if (DDUI.drill.stop) DDUI.drill.stop(); } },
    { id: 'avatar', label: 'Name and avatar', mod: 'avatar', open: function (h) { DDUI.avatar.render(h, { onSave: function () {} }); } },
    { id: 'streak', label: 'Streak and week', mod: 'streak', open: function (h) { DDUI.streak.render(h); } },
    { id: 'profile', label: 'Profile', mod: 'profile', open: function (h) { DDUI.profile.render(h); } },
    { id: 'friends', label: 'Play with friends', mod: 'lobby', open: function (h) { DDUI.lobby.render(h, mpApi('host')); if (DDUI.lobby.show) DDUI.lobby.show(); if (!root.DDMP) DDUI.lobby.setStatus && DDUI.lobby.setStatus('Online play is being connected. The screen works; racing online unlocks when the connection layer lands.', 'info'); } },
    { id: 'quick', label: 'Quick Match', mod: 'quickmatch', open: function (h) { DDUI.quickmatch.render(h, mpApi('find')); if (DDUI.quickmatch.show) DDUI.quickmatch.show(); }, closer: function () { if (DDUI.quickmatch.setSearching) DDUI.quickmatch.setSearching(false); } },
    { id: 'settings', label: 'Settings', mod: 'settings', open: function (h) { DDUI.settings.render(h); } },
    { id: 'tour', label: 'How to play', mod: 'onboarding', direct: function () { DDUI.onboarding.start(); } }
  ];
  function build() {
    var menu = doc.getElementById('menu'); if (!menu || doc.getElementById('hub')) return;
    var study = doc.getElementById('study'), anchor = study || doc.getElementById('daily'); if (!anchor || !anchor.parentNode) return;
    var row = mk('nav', 'hub-row'); row.id = 'hub'; row.setAttribute('aria-label', 'More ways to play and study');
    BTNS.forEach(function (b) {
      if (!DDUI[b.mod]) return; var el = mk('button', 'hub-btn', b.label); el.type = 'button';
      el.addEventListener('click', function () { if (b.direct) b.direct(); else open(b.label, b.open, b.closer); });
      row.appendChild(el);
    });
    anchor.parentNode.insertBefore(row, anchor.nextSibling);
    /* inline cards */
    var after = row;
    if (DDUI.plan) { var p = mk('section', ''); p.id = 'plan'; p.setAttribute('aria-label', 'Study plan'); after.parentNode.insertBefore(p, after.nextSibling); after = p; try { DDUI.plan.render(p); } catch (e) {} }
    if (DDUI.daily) { var d = mk('section', ''); d.id = 'dailych'; d.setAttribute('aria-label', 'Daily challenge'); after.parentNode.insertBefore(d, after.nextSibling);
      try { DDUI.daily.render(d, { start: function (ids) { if (!DDUI.drill) return; open('Daily challenge', function (h) { DDUI.drill.render(h); DDUI.drill.start({ ids: ids, n: ids.length, daily: true, timer: 0 }); }, function () { DDUI.drill.stop && DDUI.drill.stop(); if (DDUI.daily.refresh) DDUI.daily.refresh(); }); } }); } catch (e) {} }
    if (DDUI.onboarding && DDUI.onboarding.maybeStart) { try { DDUI.onboarding.maybeStart(); } catch (e) {} }
  }
  DDUI.hub = { build: build, open: open, close: close };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', build); else build();
})(typeof window !== 'undefined' ? window : globalThis);

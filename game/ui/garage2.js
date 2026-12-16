/* Garage 2: the Customize panel (owner: Claude). DOM via createElement/textContent only.
   Reads window.DDCosmetics and window.DDProgress defensively; if missing or empty it shows a friendly message.
   API: window.DDUI.garage2 = { render(host), refresh() } */
(function (root) {
  'use strict';
  var DDUI = root.DDUI = root.DDUI || {};
  var NICK_MAX = 16;
  var TABS = [
    { id: 'body', label: 'Body', kind: 'body', field: 'body', list: 'BODIES' },
    { id: 'paint1', label: 'Paint 1', kind: 'paint', field: 'paint1', list: 'PAINTS' },
    { id: 'paint2', label: 'Paint 2', kind: 'paint', field: 'paint2', list: 'PAINTS' },
    { id: 'pattern', label: 'Pattern', kind: 'pattern', field: 'pattern', list: 'PATTERNS' },
    { id: 'number', label: 'Number', special: 'number' },
    { id: 'topper', label: 'Topper', kind: 'topper', field: 'topper', list: 'TOPPERS' },
    { id: 'trail', label: 'Trail', kind: 'trail', field: 'trail', list: 'TRAILS' },
    { id: 'nickname', label: 'Nickname', special: 'nickname' }
  ];
  var inst = null, subscribed = false;

  function C() { var c = root.DDCosmetics; return c && typeof c === 'object' ? c : null; }
  function P() { var p = root.DDProgress; return p && typeof p === 'object' ? p : null; }
  function listOf(name) { var c = C(), l = c && c[name]; return Array.isArray(l) ? l : []; }
  function state() { try { var c = C(); return (c && c.get && c.get()) || {}; } catch (e) { return {}; } }
  function balance() { try { var p = P(); var b = p && p.balance && p.balance(); return typeof b === 'number' && isFinite(b) ? b : 0; } catch (e) { return 0; } }
  function unlocked(kind, id) { try { var c = C(); return !!(c && c.isUnlocked && c.isUnlocked(kind, id)); } catch (e) { return false; } }
  function costOf(kind, id, it) { try { var c = C(); var n = c && c.costOf ? c.costOf(kind, id) : it && it.cost; return typeof n === 'number' ? n : 0; } catch (e) { return 0; } }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function hexOk(h, d) { return typeof h === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(h) ? h : d; }
  function cls(e, c, on) {
    var l = (e.className || '').split(' ').filter(Boolean), i = l.indexOf(c);
    if (on && i < 0) l.push(c); else if (!on && i >= 0) l.splice(i, 1);
    e.className = l.join(' ');
  }
  function clampNum(v) { var n = parseInt(v, 10); if (!isFinite(n)) n = 0; return Math.max(0, Math.min(99, n)); }

  function render(host) {
    if (!host) return null;
    var doc = host.ownerDocument || root.document;
    function mk(tag, c, txt) { var e = doc.createElement(tag); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
    function btn(c, txt, fn) { var b = mk('button', c, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }

    host.textContent = '';
    var panel = mk('section', 'g2');
    panel.setAttribute('aria-labelledby', 'g2-title');
    var title = mk('h2', 'g2-title', 'Customize'); title.id = 'g2-title';
    panel.appendChild(title);
    host.appendChild(panel);

    var cos = C();
    var ready = !!(cos && typeof cos.get === 'function' && TABS.some(function (t) { return t.list && listOf(t.list).length; }));
    if (!ready) {
      var soon = mk('p', 'g2-soon', 'Customizing is coming soon. Check back after the next update.');
      soon.setAttribute('role', 'status');
      panel.appendChild(soon);
      inst = { host: host, ready: false };
      return api;
    }

    var tab = 'body', pending = null;
    var top = mk('div', 'g2-top');
    var preview = mk('div', 'g2-preview'); preview.setAttribute('role', 'img');
    var caption = mk('p', 'g2-caption');
    var bal = mk('p', 'g2-balance'); bal.setAttribute('aria-live', 'polite');
    top.appendChild(preview); top.appendChild(caption); top.appendChild(bal);
    panel.appendChild(top);

    var status = mk('p', 'g2-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    var tabs = mk('div', 'g2-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Customize sections');
    var body = mk('div', 'g2-body'); body.setAttribute('role', 'tabpanel');
    var confirmBox = mk('div', 'g2-confirm'); confirmBox.hidden = true; confirmBox.setAttribute('role', 'alertdialog');
    var acts = mk('div', 'g2-actions');
    var tabBtns = [];

    function say(t) { status.textContent = t || ''; cls(status, 'empty', !t); }
    function setCos(p) { try { cos.set && cos.set(p); } catch (e) {} }

    function drawPreview() {
      var s = state(), paints = listOf('PAINTS');
      var p1 = find(paints, s.paint1), p2 = find(paints, s.paint2);
      var c1 = hexOk(p1 && p1.hex, '#c9372c'), c2 = hexOk(p2 && p2.hex, '#f6c433');
      var bodyIt = find(listOf('BODIES'), s.body), patIt = find(listOf('PATTERNS'), s.pattern), topIt = find(listOf('TOPPERS'), s.topper);
      var parts = [(bodyIt && bodyIt.name) || 'Body', (patIt && patIt.name) || 'Solid', '#' + clampNum(s.number)];
      if (topIt && topIt.name) parts.push(topIt.name);
      var label = (s.nickname ? s.nickname + ': ' : '') + parts.join(', ');
      caption.textContent = label;
      preview.setAttribute('aria-label', 'Car preview. ' + label);
      var cp = DDUI.carpreview || DDUI.carPreview, done = false;
      if (cp && typeof cp.draw === 'function') {
        try { done = !!cp.draw(preview, { name: label, body: c1, accent: c2, stripe: '#f3efe2' }); } catch (e) { done = false; }
      }
      if (!done) {
        preview.textContent = '';
        var sw = mk('div', 'g2-swatch'); sw.setAttribute('aria-hidden', 'true');
        if (sw.style) { sw.style.background = c1; sw.style.borderColor = c2; }
        var n = mk('span', 'g2-swnum', String(clampNum(s.number)));
        sw.appendChild(n); preview.appendChild(sw);
      }
    }
    function drawBalance() { bal.textContent = 'Retainer: ' + balance(); }

    function closeConfirm() { pending = null; confirmBox.hidden = true; confirmBox.textContent = ''; }
    function askUnlock(t, it, trigger) {
      var cost = costOf(t.kind, it.id, it);
      pending = { kind: t.kind, id: it.id };
      confirmBox.textContent = ''; confirmBox.hidden = false;
      confirmBox.setAttribute('aria-label', 'Confirm unlock');
      confirmBox.appendChild(mk('p', 'g2-q', 'Unlock for ' + cost + ' retainer?'));
      confirmBox.appendChild(mk('p', 'g2-qname', it.name || it.id));
      var row = mk('div', 'g2-row');
      var yes = btn('g2-btn g2-yes', 'Unlock', function () {
        var ok = false;
        try { ok = !!cos.unlock(t.kind, it.id); } catch (e) { ok = false; }
        closeConfirm();
        if (ok) { setCos(pickPatch(t, it.id)); say((it.name || it.id) + ' unlocked.'); } else say('Not enough retainer yet. Keep studying to earn more.');
        refresh();
        if (trigger && trigger.focus) trigger.focus();
      });
      var no = btn('g2-btn g2-alt g2-no', 'Cancel', function () { closeConfirm(); if (trigger && trigger.focus) trigger.focus(); });
      row.appendChild(yes); row.appendChild(no); confirmBox.appendChild(row);
      if (yes.focus) yes.focus();
    }
    function pickPatch(t, id) { var o = {}; o[t.field] = id; return o; }

    function itemGrid(t) {
      var s = state(), items = listOf(t.list), grid = mk('div', 'g2-grid');
      grid.setAttribute('role', 'radiogroup'); grid.setAttribute('aria-label', t.label);
      var cards = [], cur = 0;
      items.forEach(function (it, i) { if (it.id === s[t.field]) cur = i; });
      function sync() { cards.forEach(function (c, i) { c.tabIndex = i === cur ? 0 : -1; }); }
      items.forEach(function (it, i) {
        var open = unlocked(t.kind, it.id), cost = costOf(t.kind, it.id, it), on = it.id === s[t.field];
        var b = mk('button', 'g2-item' + (on ? ' on' : '') + (open ? '' : ' locked'));
        b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.setAttribute('aria-label', (it.name || it.id) + (open ? '' : ', locked, costs ' + cost + ' retainer'));
        if (t.kind === 'paint' || t.kind === 'trail') {
          var sw = mk('span', 'g2-dot'); sw.setAttribute('aria-hidden', 'true');
          if (sw.style) sw.style.background = hexOk(it.hex, '#888888');
          b.appendChild(sw);
        }
        b.appendChild(mk('span', 'g2-iname', it.name || it.id));
        if (!open) {
          var lk = mk('span', 'g2-lock', 'Locked ' + cost); lk.setAttribute('aria-hidden', 'true');
          b.appendChild(lk);
        }
        b.addEventListener('click', function () {
          cur = i; closeConfirm();
          if (open) { setCos(pickPatch(t, it.id)); say(''); refresh(); }
          else { askUnlock(t, it, b); }
        });
        b.addEventListener('keydown', function (ev) {
          var k = ev.key, d = 0;
          if (k === 'ArrowRight' || k === 'ArrowDown') d = 1; else if (k === 'ArrowLeft' || k === 'ArrowUp') d = -1;
          if (d) { ev.preventDefault && ev.preventDefault(); cur = (cur + d + items.length) % items.length; sync(); cards[cur].focus && cards[cur].focus(); }
        });
        cards.push(b); grid.appendChild(b);
      });
      sync();
      return grid;
    }

    function numberPane() {
      var s = state(), wrap = mk('div', 'g2-num');
      var inp = mk('input', 'g2-input g2-numin'); inp.type = 'text'; inp.id = 'g2-number'; inp.maxLength = 2;
      inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('aria-label', 'Car number, 0 to 99');
      inp.value = String(clampNum(s.number));
      function commit(n) { n = clampNum(n); inp.value = String(n); setCos({ number: n }); drawPreview(); }
      var minus = btn('g2-btn g2-step', '-', function () { commit(clampNum(inp.value) - 1); });
      var plus = btn('g2-btn g2-step', '+', function () { commit(clampNum(inp.value) + 1); });
      minus.setAttribute('aria-label', 'Number down'); plus.setAttribute('aria-label', 'Number up');
      inp.addEventListener('input', function () {
        var v = String(inp.value).replace(/[^0-9]/g, '').slice(0, 2); inp.value = v;
        if (v !== '') { setCos({ number: clampNum(v) }); drawPreview(); }
      });
      inp.addEventListener('change', function () { commit(inp.value); });
      var lab = mk('label', 'g2-label', 'Car number (0 to 99)'); lab.setAttribute('for', 'g2-number');
      wrap.appendChild(lab);
      var row = mk('div', 'g2-row'); row.appendChild(minus); row.appendChild(inp); row.appendChild(plus);
      wrap.appendChild(row);
      return wrap;
    }
    function nickPane() {
      var s = state(), wrap = mk('div', 'g2-nick');
      var inp = mk('input', 'g2-input'); inp.type = 'text'; inp.id = 'g2-nick'; inp.maxLength = NICK_MAX;
      inp.setAttribute('autocomplete', 'nickname'); inp.setAttribute('aria-label', 'Driver nickname, up to 16 characters');
      inp.placeholder = 'Driver nickname'; inp.value = String(s.nickname || '');
      inp.addEventListener('input', function () {
        if (String(inp.value).length > NICK_MAX) inp.value = String(inp.value).slice(0, NICK_MAX);
        setCos({ nickname: inp.value }); drawPreview();
      });
      var lab = mk('label', 'g2-label', 'Driver nickname (max 16)'); lab.setAttribute('for', 'g2-nick');
      wrap.appendChild(lab); wrap.appendChild(inp);
      return wrap;
    }

    function drawBody() {
      body.textContent = '';
      var t = TABS.filter(function (x) { return x.id === tab; })[0];
      body.setAttribute('aria-label', t.label);
      if (t.special === 'number') body.appendChild(numberPane());
      else if (t.special === 'nickname') body.appendChild(nickPane());
      else if (!listOf(t.list).length) body.appendChild(mk('p', 'g2-soon', t.label + ' options are coming soon.'));
      else body.appendChild(itemGrid(t));
    }
    function syncTabs() {
      tabBtns.forEach(function (b, i) {
        var on = TABS[i].id === tab;
        b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; cls(b, 'on', on);
      });
    }
    function selectTab(id, focus) {
      tab = id; closeConfirm(); syncTabs(); drawBody();
      if (focus) { tabBtns.forEach(function (b, i) { if (TABS[i].id === id && b.focus) b.focus(); }); }
    }
    TABS.forEach(function (t, i) {
      var b = btn('g2-tab', t.label, function () { selectTab(t.id, false); });
      b.setAttribute('role', 'tab');
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, d = 0;
        if (k === 'ArrowRight') d = 1; else if (k === 'ArrowLeft') d = -1;
        if (d) { ev.preventDefault && ev.preventDefault(); selectTab(TABS[(i + d + TABS.length) % TABS.length].id, true); }
      });
      tabBtns.push(b); tabs.appendChild(b);
    });

    function randomize() {
      var o = {};
      TABS.forEach(function (t) {
        if (!t.list) return;
        var ok = listOf(t.list).filter(function (it) { return unlocked(t.kind, it.id); });
        if (ok.length) o[t.field] = ok[Math.floor(Math.random() * ok.length)].id;
      });
      o.number = Math.floor(Math.random() * 100);
      setCos(o); say('Randomized with what you have unlocked.'); refresh();
    }
    function reset() {
      var o = { number: 0, nickname: '' };
      TABS.forEach(function (t, i) {
        if (!t.list) return;
        var l = listOf(t.list);
        if (!l.length) return;
        o[t.field] = (t.id === 'paint2' && l.length > 1) ? l[1].id : l[0].id;
      });
      closeConfirm(); setCos(o); say('Back to the starting look.'); refresh();
    }
    acts.appendChild(btn('g2-btn g2-rand', 'Randomize', randomize));
    acts.appendChild(btn('g2-btn g2-alt g2-reset', 'Reset', reset));

    panel.appendChild(acts); panel.appendChild(tabs); panel.appendChild(body); panel.appendChild(confirmBox); panel.appendChild(status);
    say('');
    syncTabs(); drawBody(); drawPreview(); drawBalance();

    function refresh() {
      drawBalance(); drawPreview();
      if (!(pending)) drawBody();
      else { var keep = confirmBox; /* keep confirm open; grid redraw would drop focus */ }
    }
    inst = { host: host, ready: true, refresh: refresh, drawBalance: drawBalance };
    var p = P();
    if (!subscribed && p && typeof p.onChange === 'function') {
      try { p.onChange(function () { if (inst && inst.ready) { try { inst.drawBalance(); } catch (e) {} } }); subscribed = true; } catch (e) {}
    }
    return api;
  }

  function refresh() {
    if (!inst) return;
    if (inst.ready) { try { inst.refresh(); } catch (e) {} } else render(inst.host);
  }
  var api = DDUI.garage2 = { render: render, refresh: refresh };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

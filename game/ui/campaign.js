/* Campaign story map (owner: Claude). DDUI.campaign.render(host, api) with api {onTalk(npcId), onQuickRace(), onBack()}.
   Reads window.DDCampaign (chapters, state, npc, available, nextHint) defensively; shows a friendly fallback when it is absent. */
(function (root) {
  'use strict';
  function C() { return root.DDCampaign || null; }
  function safe(fn, dflt) { try { var v = fn(); return v == null ? dflt : v; } catch (e) { return dflt; } }
  function initials(name) {
    var p = String(name || '?').split(/\s+/).filter(Boolean);
    return ((p[0] ? p[0].charAt(0) : '?') + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase();
  }
  function hue(name) { var h = 0, s = String(name || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function starsText(n) { n = Math.max(0, Math.min(3, Math.floor(Number(n) || 0))); return new Array(n + 1).join('\u2605') + new Array(4 - n).join('\u2606'); }
  function idOf(x) { return x && typeof x === 'object' ? x.id : x; }

  function render(host, api) {
    if (!host) return null;
    api = api || {};
    var d = host.ownerDocument || root.document;
    function mk(tag, c, txt) { var e = d.createElement(tag); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
    function btn(c, txt, fn) { var b = mk('button', c, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function call(name, a) { try { if (typeof api[name] === 'function') return api[name](a); } catch (e) {} }
    function portrait(name) {
      var color = 'hsl(' + hue(name) + ',55%,42%)';
      if (d.createElementNS) {
        var NS = 'http' + ':' + '//www.w3.org/2000/svg', svg = d.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 64 64'); svg.setAttribute('width', 44); svg.setAttribute('height', 44); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'ddc-portrait');
        var c = d.createElementNS(NS, 'circle'); c.setAttribute('cx', 32); c.setAttribute('cy', 32); c.setAttribute('r', 30); c.setAttribute('fill', color); svg.appendChild(c);
        var t = d.createElementNS(NS, 'text'); t.setAttribute('x', 32); t.setAttribute('y', 40); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 24); t.setAttribute('font-weight', 700); t.setAttribute('fill', '#fff'); t.textContent = initials(name); svg.appendChild(t);
        return svg;
      }
      var sp = mk('span', 'ddc-portrait', initials(name)); sp.setAttribute('aria-hidden', 'true'); sp.style.background = color; return sp;
    }

    var root_ = mk('section', 'ddc'); root_.setAttribute('aria-label', 'Campaign story map');
    var selected = null;

    function model() {
      var c = C(), m = { ok: !!c, chapters: [], stars: {}, current: null, nextId: null, hint: '' };
      if (!c) return m;
      var chs = safe(function () { return c.chapters(); }, []);
      m.chapters = Array.isArray(chs) ? chs.filter(function (x) { return x && typeof x === 'object'; }) : [];
      var st = safe(function () { return c.state(); }, {}) || {};
      m.stars = {};
      if (st.npcs && typeof st.npcs === 'object') Object.keys(st.npcs).forEach(function (k) { var v = st.npcs[k]; if (v && Number(v.bestStars) > 0) m.stars[k] = Number(v.bestStars); });
      if (st.stars && typeof st.stars === 'object') Object.keys(st.stars).forEach(function (k) { m.stars[k] = st.stars[k]; });
      m.current = st.chapter || st.current || null;
      var h = safe(function () { return c.nextHint(); }, null);
      if (typeof h === 'string') m.hint = h;
      else if (h && typeof h === 'object') { m.hint = h.hint || h.text || ''; m.nextName = h.name; m.nextId = h.id || null; }
      if (!m.nextId) { var av = safe(function () { return c.available(); }, []); if (Array.isArray(av) && av.length) m.nextId = idOf(av[0]); }
      return m;
    }
    function npcOf(id) { return safe(function () { return C() && C().npc(id); }, null); }
    function npcName(id) { var n = npcOf(id); return n && n.name ? n.name : 'the previous contact'; }
    function chapterNpcs(ch) {
      var list = Array.isArray(ch.npcs) ? ch.npcs : [];
      return list.map(function (x) { var id = idOf(x), full = typeof x === 'object' ? x : npcOf(id); return full ? Object.assign({ id: id }, full) : { id: id, name: String(id) }; }).filter(function (n) { return n.id != null; });
    }
    function chapterLocked(ch) { return ch.locked === true || ch.unlocked === false; }
    function lockText(ch, idx, chs) {
      if (typeof ch.lockReason === 'string' && ch.lockReason) return ch.lockReason;
      var prev = idx > 0 ? chs[idx - 1] : null, boss = prev && (prev.boss || prev.bossId);
      if (!boss && prev && Array.isArray(prev.npcs) && prev.npcs.length) boss = prev.npcs[prev.npcs.length - 1];
      var nm = boss ? (typeof boss === 'object' ? boss.name : npcName(boss)) : '';
      return 'Beat ' + (nm || 'the last boss') + ' to unlock';
    }

    function paint() {
      var m = model();
      root_.textContent = '';
      var top = mk('div', 'ddc-top');
      if (typeof api.onBack === 'function') top.appendChild(btn('ddc-btn ddc-back', 'Back', function () { call('onBack'); }));
      top.appendChild(mk('h2', 'ddc-title', 'Campaign'));
      root_.appendChild(top);
      if (!m.ok || !m.chapters.length) {
        var fb = mk('p', 'ddc-empty', m.ok ? 'No chapters yet. Check back soon.' : 'The campaign is not ready yet. You can still start a quick race.');
        fb.setAttribute('role', 'status'); root_.appendChild(fb); quick(); return;
      }
      var chs = m.chapters;
      if (selected == null || !chs.some(function (c) { return c.id === selected; })) {
        var cur = chs.filter(function (c) { return c.id === m.current && !chapterLocked(c); })[0] || chs.filter(function (c) { return !chapterLocked(c); })[0] || chs[0];
        selected = cur.id;
      }
      var nextNpc = m.nextId != null ? npcOf(m.nextId) : null;
      var nextName = (nextNpc && nextNpc.name) || m.nextName || '';
      // Next up banner + Continue
      var banner = mk('div', 'ddc-next');
      if (m.nextId != null && (nextName || m.hint)) {
        banner.appendChild(mk('div', 'ddc-next-label', 'Next up'));
        if (nextName) banner.appendChild(mk('div', 'ddc-next-name', nextName));
        if (m.hint) banner.appendChild(mk('div', 'ddc-next-hint', m.hint));
      } else banner.appendChild(mk('div', 'ddc-next-hint', 'Pick a chapter and talk to someone to get started.'));
      var cont = btn('ddc-btn primary ddc-continue', 'Continue', function () { call('onTalk', m.nextId); });
      if (m.nextId == null) { cont.disabled = true; cont.setAttribute('aria-disabled', 'true'); }
      banner.appendChild(cont); root_.appendChild(banner);
      // tabs
      var tabs = mk('div', 'ddc-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Chapters');
      chs.forEach(function (ch, i) {
        var locked = chapterLocked(ch), sel = ch.id === selected;
        var t = btn('ddc-tab' + (sel ? ' sel' : '') + (locked ? ' locked' : ''), String(ch.name || ch.id), function () { selected = ch.id; paint(); });
        t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', sel ? 'true' : 'false'); t.tabIndex = sel ? 0 : -1;
        if (locked) { t.setAttribute('aria-disabled', 'true'); t.setAttribute('aria-label', String(ch.name || ch.id) + ', locked'); }
        t.addEventListener('keydown', function (e) {
          var k = e.key, j = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : -1;
          if (j >= 0 && j < chs.length) { if (e.preventDefault) e.preventDefault(); selected = chs[j].id; paint(); focusTab(j); }
        });
        tabs.appendChild(t);
      });
      root_.appendChild(tabs);
      function focusTab(j) { var l = tabs.children; try { if (l[j]) l[j].focus(); } catch (e) {} }
      // panel
      var idx = 0; chs.forEach(function (c, i) { if (c.id === selected) idx = i; });
      var ch = chs[idx], panel = mk('div', 'ddc-panel'); panel.setAttribute('role', 'tabpanel');
      panel.appendChild(mk('h3', 'ddc-chname', String(ch.name || ch.id)));
      if (ch.biome || ch.blurb) panel.appendChild(mk('p', 'ddc-blurb', String(ch.blurb || ch.biome)));
      if (chapterLocked(ch)) {
        var lk = mk('p', 'ddc-lock', lockText(ch, idx, chs)); lk.setAttribute('role', 'status'); panel.appendChild(lk);
      }
      var ul = mk('ul', 'ddc-npcs'); ul.setAttribute('aria-label', 'People in ' + String(ch.name || ch.id));
      var locked = chapterLocked(ch), npcs = chapterNpcs(ch);
      if (!npcs.length) panel.appendChild(mk('p', 'ddc-empty', 'Nobody to meet here yet.'));
      npcs.forEach(function (n) {
        var stars = Number(m.stars[n.id]) || Number(n.bestStars) || Number(n.stars) || 0, why = '';
        if (locked) why = 'Locked';
        else if (n.locked === true) why = typeof n.lockReason === 'string' && n.lockReason ? n.lockReason : 'Locked';
        else if (n.available === true) why = '';
        else if (Array.isArray(n.requires)) {
          for (var q = 0; q < n.requires.length; q++) if (!(Number(m.stars[n.requires[q]]) > 0)) { why = 'Talk to ' + npcName(n.requires[q]) + ' first'; break; }
        }
        if (!why && n.available === false) why = 'Locked';
        var isNext = !why && m.nextId != null && String(m.nextId) === String(n.id);
        var li = mk('li', 'ddc-npc' + (why ? ' locked' : '') + (isNext ? ' next' : ''));
        var b = mk('button', 'ddc-npc-btn'); b.type = 'button';
        var label = n.name + (n.role ? ', ' + n.role : '') + (why ? ', locked: ' + why : isNext ? ', next up' : '') + (stars ? ', ' + stars + ' of 3 stars' : '');
        b.setAttribute('aria-label', label);
        if (why) b.setAttribute('aria-disabled', 'true');
        if (isNext) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', function () { if (!why) call('onTalk', n.id); });
        b.appendChild(portrait(n.name));
        var tx = mk('span', 'ddc-npc-text');
        tx.appendChild(mk('span', 'ddc-npc-name', String(n.name)));
        if (n.role) tx.appendChild(mk('span', 'ddc-npc-role', String(n.role)));
        if (n.subject) tx.appendChild(mk('span', 'ddc-npc-subject', String(n.subject)));
        if (why) tx.appendChild(mk('span', 'ddc-npc-why', why));
        else if (isNext) tx.appendChild(mk('span', 'ddc-npc-hint', 'Next up' + (m.hint ? ': ' + m.hint : '')));
        b.appendChild(tx);
        var sr = mk('span', 'ddc-npc-stars', starsText(stars)); sr.setAttribute('aria-hidden', 'true'); b.appendChild(sr);
        li.appendChild(b); ul.appendChild(li);
      });
      panel.appendChild(ul); root_.appendChild(panel);
      quick();
    }
    function quick() {
      if (typeof api.onQuickRace !== 'function') return;
      var q = mk('div', 'ddc-quick');
      q.appendChild(mk('h3', 'ddc-quick-title', 'Quick Race'));
      q.appendChild(mk('p', 'ddc-quick-note', 'Pick any track and race for fun.'));
      q.appendChild(btn('ddc-btn ddc-quickbtn', 'Quick Race', function () { call('onQuickRace'); }));
      root_.appendChild(q);
    }
    host.appendChild(root_);
    paint();
    var out = { refresh: paint, select: function (id) { selected = id; paint(); }, el: root_ };
    root.DDUI = root.DDUI || {};
    root.DDUI.campaign.refresh = paint;
    return out;
  }

  var campaign = { render: render, refresh: function () {}, starsText: starsText };
  root.DDUI = root.DDUI || {}; root.DDUI.campaign = campaign;
  if (typeof module !== 'undefined' && module.exports) module.exports = campaign;
})(typeof window !== 'undefined' ? window : globalThis);

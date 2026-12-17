/* NPC dialogue overlay (owner: Claude). DDUI.dialogue.open(npcId,{onRace,onClose}), react(npcId,outcome), close().
   Reads window.DDCampaign (npc, state, nextHint) defensively; works with it absent. See docs/19-campaign-open-world.md. */
(function (root) {
  'use strict';
  var TYPE_MS = 22;
  var cur = null, last = {}; // cur = open view; last[npcId] = opts
  function doc() { return root.document || null; }
  function C() { return root.DDCampaign || null; }
  function safe(fn, dflt) { try { var v = fn(); return v == null ? dflt : v; } catch (e) { return dflt; } }
  function reduced() { return safe(function () { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }, false); }
  function arr(v) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string' && x; }) : (typeof v === 'string' && v ? [v] : []); }
  function initials(name) {
    var p = String(name || '?').split(/\s+/).filter(Boolean);
    var s = (p[0] ? p[0].charAt(0) : '?') + (p.length > 1 ? p[p.length - 1].charAt(0) : '');
    return s.toUpperCase();
  }
  function hue(name) { var h = 0, s = String(name || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function portrait(d, name, size) {
    var color = 'hsl(' + hue(name) + ',55%,42%)';
    if (d.createElementNS) {
      var NS = 'http' + ':' + '//www.w3.org/2000/svg', svg = d.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 64 64'); svg.setAttribute('width', size); svg.setAttribute('height', size);
      svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'ddd-portrait');
      var c = d.createElementNS(NS, 'circle'); c.setAttribute('cx', 32); c.setAttribute('cy', 32); c.setAttribute('r', 30);
      c.setAttribute('fill', color); c.setAttribute('stroke', '#f3efe2'); c.setAttribute('stroke-width', 3); svg.appendChild(c);
      var t = d.createElementNS(NS, 'text'); t.setAttribute('x', 32); t.setAttribute('y', 40); t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', 24); t.setAttribute('font-weight', 700); t.setAttribute('fill', '#fff'); t.textContent = initials(name); svg.appendChild(t);
      return svg;
    }
    var sp = d.createElement('span'); sp.className = 'ddd-portrait'; sp.textContent = initials(name); sp.setAttribute('aria-hidden', 'true'); sp.style.background = color; return sp;
  }
  function goalText(race) {
    if (!race || typeof race !== 'object') return '';
    var bits = [], mp = Number(race.minPlace), mc = Number(race.minCorrect), of = Number(race.of);
    if (mp === 1) bits.push('Win the race'); else if (mp > 1) bits.push('Finish top ' + mp);
    if (mc > 0) bits.push('answer ' + mc + (of > 0 ? ' of ' + of : '') + ' right');
    if (!bits.length) return '';
    var s = bits.join(' and '); return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function starsText(n) { n = Math.max(0, Math.min(3, Math.floor(Number(n) || 0))); return new Array(n + 1).join('\u2605') + new Array(4 - n).join('\u2606'); }
  function bestStars(id, npc) {
    var st = safe(function () { return C() && C().state(); }, null), n = 0;
    if (st && st.npcs && st.npcs[id]) n = Number(st.npcs[id].bestStars) || 0;
    if (!n && st && st.stars && typeof st.stars === 'object') n = Number(st.stars[id]) || 0;
    if (!n && npc) n = Number(npc.stars || npc.bestStars) || 0;
    return Math.max(0, Math.min(3, n));
  }
  function normHint(h) {
    if (!h) return null;
    if (typeof h === 'string') return { text: h };
    var name = h.name || '', t = h.hint || h.text || '';
    if (/^go see /i.test(t)) return { text: t };
    return { text: (name ? 'Go see ' + name + (t ? '. ' + t : '') : t) };
  }
  function getNpc(id) { return safe(function () { return C() && C().npc(id); }, null); }

  function close(silent) {
    var v = cur; if (!v) return;
    cur = null;
    if (v.timer) { try { clearTimeout(v.timer); } catch (e) {} }
    var d = doc();
    try { if (d && d.removeEventListener) d.removeEventListener('keydown', v.onKey, true); } catch (e) {}
    try { if (v.wrap.parentNode && v.wrap.parentNode.removeChild) v.wrap.parentNode.removeChild(v.wrap); } catch (e) {}
    try { if (v.prev && v.prev.focus) v.prev.focus(); } catch (e) {}
    if (!silent && typeof v.opts.onClose === 'function') { try { v.opts.onClose(v.id); } catch (e) {} }
  }

  function build(id, opts, mode, outcome) {
    var d = doc(); if (!d || !d.createElement || !d.body) return null;
    if (cur) close(true);
    opts = opts || {}; last[id] = opts;
    var npc = getNpc(id), friendly = !npc;
    var name = (npc && npc.name) || 'Someone', role = (npc && npc.role) || '', race = npc && npc.race;
    var lines, hintLine = '', passed = false, stars = 0;
    if (mode === 'react') {
      passed = !!(outcome && outcome.passed); stars = Math.max(0, Math.min(3, Math.floor(Number(outcome && outcome.stars) || 0)));
      lines = arr(npc && (passed ? npc.success : npc.fail));
      if (!lines.length) lines = [passed ? 'Nice driving. You passed.' : 'Not this time. Try again whenever you like.'];
      var h = outcome && outcome.next ? normHint(outcome.next) : null;
      if (!h && passed) h = normHint(safe(function () { return C() && C().nextHint(); }, null));
      if (h && passed) hintLine = 'Next: ' + h.text.replace(/^Go see /, 'go see ').replace(/^(?!go see)/, '');
    } else {
      lines = arr(npc && npc.intro);
      if (friendly) lines = ['Nobody is here right now. Check the map for who to see next.'];
      else if (!lines.length) lines = ['Ready when you are.'];
    }
    var v = { id: id, opts: opts, mode: mode, lines: lines, i: 0, phase: 'lines', buttons: [], timer: null, typing: false, full: '', pos: 0, prev: d.activeElement || null };
    function mk(tag, c, txt) { var e = d.createElement(tag); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
    function btn(c, txt, fn) { var b = mk('button', c, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var wrap = mk('div', 'ddd-wrap'), box = mk('div', 'ddd-box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'ddd-name');
    var head = mk('div', 'ddd-head'), who = mk('div', 'ddd-who');
    var nm = mk('div', 'ddd-name', name); nm.id = 'ddd-name';
    who.appendChild(nm); if (role) who.appendChild(mk('div', 'ddd-role', role));
    head.appendChild(portrait(d, name, 56)); head.appendChild(who); box.appendChild(head);
    var lineWrap = mk('div', 'ddd-line'), vis = mk('p', 'ddd-text'), sr = mk('div', 'ddd-sr');
    sr.setAttribute('role', 'status'); sr.setAttribute('aria-live', 'polite'); sr.setAttribute('aria-atomic', 'true');
    lineWrap.appendChild(vis); lineWrap.appendChild(sr); box.appendChild(lineWrap);
    var info = mk('div', 'ddd-info'); info.hidden = true; box.appendChild(info);
    var starRow = mk('div', 'ddd-stars'); starRow.hidden = true; box.appendChild(starRow);
    var hintEl = mk('p', 'ddd-hint'); hintEl.hidden = true; box.appendChild(hintEl);
    var actions = mk('div', 'ddd-actions'); box.appendChild(actions);
    var bNext = btn('ddd-btn ddd-next', 'Next', function () { advance(); });
    var bRace = btn('ddd-btn ddd-race primary', 'Race!', function () {
      var cb = opts.onRace; close(true); if (typeof cb === 'function') { try { cb(id, race); } catch (e) {} }
    });
    var bNot = btn('ddd-btn ddd-notnow', 'Not now', function () { close(); });
    var bRetry = btn('ddd-btn ddd-retry primary', 'Try again', function () {
      var cb = opts.onRace; close(true); if (typeof cb === 'function') { try { cb(id, race); } catch (e) {} }
    });
    var bClose = btn('ddd-btn ddd-close', 'Close', function () { close(); });
    [bNext, bRace, bNot, bRetry, bClose].forEach(function (b) { b.hidden = true; actions.appendChild(b); v.buttons.push(b); });
    wrap.appendChild(box); v.wrap = wrap; v.box = box;

    function show(btns) { v.buttons.forEach(function (b) { b.hidden = btns.indexOf(b) < 0; }); }
    function focusFirst(b) { try { (b || v.buttons.filter(vis2)[0]).focus(); } catch (e) {} }
    function vis2(b) { return !b.hidden && !b.disabled; }
    function setLine(text) {
      sr.textContent = text; v.full = text; v.pos = 0;
      if (v.timer) { try { clearTimeout(v.timer); } catch (e) {} v.timer = null; }
      if (reduced() || typeof setTimeout !== 'function' || text.length < 2) { vis.textContent = text; vis.removeAttribute && vis.removeAttribute('aria-hidden'); v.typing = false; return; }
      vis.setAttribute('aria-hidden', 'true'); vis.textContent = ''; v.typing = true; tick();
    }
    function tick() {
      if (!v.typing || cur !== v) return;
      v.pos = Math.min(v.full.length, v.pos + 1); vis.textContent = v.full.slice(0, v.pos);
      if (v.pos >= v.full.length) { v.typing = false; vis.setAttribute('aria-hidden', 'false'); return; }
      v.timer = setTimeout(tick, TYPE_MS);
    }
    function finishTyping() { if (v.timer) { try { clearTimeout(v.timer); } catch (e) {} v.timer = null; } v.typing = false; vis.textContent = v.full; vis.setAttribute('aria-hidden', 'false'); }
    function atLast() { return v.i >= v.lines.length - 1; }
    function showLineButtons() {
      if (!atLast()) { show([bNext]); return; }
      if (friendly) { show([bClose]); return; }
      if (mode === 'react') outro(); else show([bNext]); // last intro line: Next leads to the offer
    }
    function offer() {
      v.phase = 'offer';
      var goal = goalText(race);
      info.hidden = false; info.textContent = '';
      if (goal) { var g = mk('p', 'ddd-goal', 'To pass: ' + goal); info.appendChild(g); }
      if (npc && npc.subject) info.appendChild(mk('p', 'ddd-subject', 'Subject: ' + npc.subject));
      var best = bestStars(id, npc), pb = mk('p', 'ddd-best', 'Personal best: ' + starsText(best)); pb.setAttribute('aria-label', 'Personal best: ' + best + ' of 3 stars'); info.appendChild(pb);
      show([bRace, bNot]); focusFirst(bRace);
    }
    function outro() {
      v.phase = 'outro';
      if (hintLine) { hintEl.hidden = false; hintEl.textContent = hintLine; sr.textContent = v.full + ' ' + hintLine; }
      show(passed ? [bClose] : [bRetry, bClose]); focusFirst();
    }
    function advance() {
      if (v.typing) { finishTyping(); return; }
      if (v.phase !== 'lines') return;
      if (!atLast()) { v.i++; setLine(v.lines[v.i]); showLineButtons(); return; }
      if (friendly) return;
      if (mode === 'intro') offer();
    }
    v.advance = advance;
    v.onKey = function (e) {
      if (cur !== v) return;
      var k = e.key;
      if (k === 'Escape' || k === 'Esc') { if (e.preventDefault) e.preventDefault(); close(); return; }
      var active = d.activeElement, isBtn = active && active.tagName === 'BUTTON';
      if ((k === ' ' || k === 'Spacebar' || k === 'Enter') && !isBtn && v.phase === 'lines') { if (e.preventDefault) e.preventDefault(); advance(); return; }
      if (k === 'Tab') {
        var list = v.buttons.filter(vis2); if (!list.length) { if (e.preventDefault) e.preventDefault(); return; }
        var idx = list.indexOf(active), n = list.length, to;
        if (e.shiftKey) to = idx <= 0 ? list[n - 1] : list[idx - 1]; else to = idx < 0 || idx === n - 1 ? list[0] : list[idx + 1];
        if (e.preventDefault) e.preventDefault(); try { to.focus(); } catch (x) {}
      }
    };
    cur = v;
    try { d.body.appendChild(wrap); } catch (e) { cur = null; return null; }
    try { if (d.addEventListener) d.addEventListener('keydown', v.onKey, true); } catch (e) {}
    if (mode === 'react' && passed) { starRow.hidden = false; starRow.textContent = starsText(stars); starRow.setAttribute('role', 'img'); starRow.setAttribute('aria-label', stars + ' of 3 stars'); }
    setLine(v.lines[0]); showLineButtons(); focusFirst();
    return v;
  }

  function open(npcId, opts) { try { return !!build(npcId, opts, 'intro'); } catch (e) { return false; } }
  function react(npcId, outcome) { try { return !!build(npcId, last[npcId] || {}, 'react', outcome || {}); } catch (e) { return false; } }
  var dialogue = { open: open, react: react, close: function () { close(); }, isOpen: function () { return !!cur; }, goalText: goalText, starsText: starsText, initials: initials };
  root.DDUI = root.DDUI || {}; root.DDUI.dialogue = dialogue;
  if (typeof module !== 'undefined' && module.exports) module.exports = dialogue;
})(typeof window !== 'undefined' ? window : globalThis);

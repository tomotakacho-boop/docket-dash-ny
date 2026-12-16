/* Multiplayer results UI (owner: Claude). Pure UI: no networking.
   window.DDUI.mpresults = { render(host, api), show(data), hide() }
   data = {players:[{id,name,color,place,time,correct,total,avgMs,you}], missed:[{id,q,a,why,missedBy:[names]}]}
   time is in SECONDS (race time); avgMs is milliseconds; a is the right answer numbered 1-4.
   api.rematch() and api.leave() are called by the buttons. All text via textContent; names are untrusted, capped at 16. */
(function (root) {
  'use strict';
  var NAME_MAX = 16, TEXT_MAX = 600, MAX_PLAYERS = 4, MAX_MISSED = 60;

  function str(v, max) { return (v == null ? '' : String(v)).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max); }
  function name(v) { var s = str(v, NAME_MAX).trim(); return s || 'Player'; }
  function num(v) { v = Number(v); return isFinite(v) ? v : null; }
  function color(v) { var s = str(v, 40).trim(); return /^#[0-9a-f]{3,8}$/i.test(s) || /^rgba?\(\s*[\d.\s,%]+\)$/i.test(s) ? s : '#888888'; }
  function answerNo(v) { var n = Math.floor(Number(v)); return n >= 1 && n <= 4 ? n : null; }
  function fmtTime(s) {
    s = num(s); if (s == null || s < 0) return '--';
    var m = Math.floor(s / 60), r = s - m * 60;
    return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2);
  }
  function fmtAvg(ms) { ms = num(ms); return ms == null || ms < 0 ? '--' : (ms / 1000).toFixed(1) + ' s'; }
  function cls(e, c, on) {
    if (e.classList && e.classList.toggle) { e.classList.toggle(c, !!on); return; }
    var l = (e.className || '').split(' ').filter(Boolean), i = l.indexOf(c);
    if (on && i < 0) l.push(c); else if (!on && i >= 0) l.splice(i, 1);
    e.className = l.join(' ');
  }
  function ordinal(n) { var t = n % 100, o = n % 10; return n + (t >= 11 && t <= 13 ? 'th' : o === 1 ? 'st' : o === 2 ? 'nd' : o === 3 ? 'rd' : 'th'); }

  function cleanPlayers(list) {
    return (Array.isArray(list) ? list : []).slice(0, MAX_PLAYERS).map(function (p, i) {
      p = p && typeof p === 'object' ? p : {};
      var pl = num(p.place);
      return { idx: i, name: name(p.name), color: color(p.color), place: pl != null && pl >= 1 ? Math.floor(pl) : null,
        time: num(p.time), correct: num(p.correct), total: num(p.total), avgMs: num(p.avgMs), you: p.you === true };
    }).sort(function (a, b) {
      var pa = a.place == null ? 1e9 : a.place, pb = b.place == null ? 1e9 : b.place;
      return pa - pb || a.idx - b.idx;
    });
  }
  function cleanMissed(list) {
    return (Array.isArray(list) ? list : []).slice(0, MAX_MISSED).filter(function (m) { return m && typeof m === 'object'; }).map(function (m, i) {
      return { id: str(m.id, 40) || ('q' + i), q: str(m.q, TEXT_MAX), a: answerNo(m.a), why: str(m.why, TEXT_MAX),
        by: (Array.isArray(m.missedBy) ? m.missedBy : []).slice(0, MAX_PLAYERS).map(name) };
    });
  }

  function render(host, api) {
    if (!host) return null;
    api = api || {};
    var doc = host.ownerDocument || root.document;
    function mk(tag, c, txt) { var e = doc.createElement(tag); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
    function btn(c, txt, fn) { var b = mk('button', c, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function call(n) { try { if (typeof api[n] === 'function') return api[n](); } catch (e) { /* never throw */ } }
    function setHidden(e, h) { cls(e, 'hidden', h); e.hidden = !!h; }

    host.textContent = '';
    var panel = mk('section', 'mpr hidden'); panel.hidden = true; panel.setAttribute('aria-labelledby', 'mpr-title');
    var title = mk('h2', 'mpr-title', 'Race results'); title.id = 'mpr-title'; title.tabIndex = -1;
    var summary = mk('p', 'mpr-summary'); summary.setAttribute('role', 'status'); summary.setAttribute('aria-live', 'polite');
    var table = mk('table', 'mpr-table'); table.setAttribute('aria-label', 'Race order');
    var thead = mk('thead'), hr = mk('tr');
    ['Place', 'Player', 'Time', 'Correct', 'Avg answer'].forEach(function (h) { var th = mk('th', null, h); th.setAttribute('scope', 'col'); hr.appendChild(th); });
    thead.appendChild(hr); table.appendChild(thead);
    var tbody = mk('tbody'); table.appendChild(tbody);
    var revTitle = mk('h3', 'mpr-sub', 'Questions anyone missed');
    var revNote = mk('p', 'mpr-note');
    var list = mk('ul', 'mpr-missed');
    var actions = mk('div', 'mpr-actions');
    var bRe = btn('mpr-btn mpr-rematch', 'Rematch', function () { call('rematch'); });
    var bLeave = btn('mpr-btn mpr-alt mpr-leave', 'Leave', function () { call('leave'); });
    actions.appendChild(bRe); actions.appendChild(bLeave);
    [title, summary, table, revTitle, revNote, list, actions].forEach(function (e) { panel.appendChild(e); });
    host.appendChild(panel);

    function drawPlayers(players) {
      tbody.textContent = '';
      var seen = {};
      players.forEach(function (p) {
        var tr = mk('tr', 'mpr-row' + (p.you ? ' you' : ''));
        if (p.you) tr.setAttribute('aria-current', 'true');
        var tied = p.place != null && players.filter(function (o) { return o.place === p.place; }).length > 1;
        var c1 = mk('td', 'mpr-place', p.place == null ? '--' : String(p.place) + (tied ? ' (tie)' : ''));
        c1.setAttribute('aria-label', p.place == null ? 'Did not finish' : ordinal(p.place) + ' place' + (tied ? ', tied' : ''));
        var c2 = mk('td', 'mpr-name');
        var sw = mk('span', 'mpr-swatch'); sw.setAttribute('aria-hidden', 'true'); sw.style.background = p.color;
        c2.appendChild(sw); c2.appendChild(mk('span', 'mpr-pname', p.name));
        if (p.you) c2.appendChild(mk('span', 'mpr-you', 'You'));
        var score = p.correct == null ? '--' : p.correct + (p.total == null ? '' : '/' + p.total);
        [c1, c2, mk('td', 'mpr-time', fmtTime(p.time)), mk('td', 'mpr-score', score), mk('td', 'mpr-avg', fmtAvg(p.avgMs))].forEach(function (c) { tr.appendChild(c); });
        tbody.appendChild(tr);
        seen[p.name] = 1;
      });
    }

    function drawMissed(missed) {
      list.textContent = '';
      setHidden(list, !missed.length);
      revNote.textContent = missed.length ? 'Tap a question to see the right answer.' : 'Nobody missed a question. Clean sheet.';
      missed.forEach(function (m, i) {
        var li = mk('li', 'mpr-item');
        var head = mk('button', 'mpr-qbtn'); head.type = 'button'; head.setAttribute('aria-expanded', 'false');
        var bid = 'mpr-detail-' + i; head.setAttribute('aria-controls', bid);
        head.appendChild(mk('span', 'mpr-q', m.q || 'Question ' + (i + 1)));
        if (m.by.length) head.appendChild(mk('span', 'mpr-by', 'Missed by ' + m.by.join(', ')));
        var body = mk('div', 'mpr-detail'); body.id = bid; setHidden(body, true);
        body.appendChild(mk('p', 'mpr-ans', m.a ? 'Right answer: ' + m.a : 'Right answer not available'));
        if (m.why) body.appendChild(mk('p', 'mpr-why', m.why));
        head.addEventListener('click', function () {
          var open = head.getAttribute('aria-expanded') !== 'true';
          head.setAttribute('aria-expanded', open ? 'true' : 'false'); setHidden(body, !open); cls(li, 'open', open);
        });
        li.appendChild(head); li.appendChild(body); list.appendChild(li);
      });
    }

    var out = {
      el: panel, fmtTime: fmtTime, render: render,
      show: function (data) {
        data = data && typeof data === 'object' ? data : {};
        var players = cleanPlayers(data.players), missed = cleanMissed(data.missed);
        var me = players.filter(function (p) { return p.you; })[0];
        summary.textContent = me && me.place != null ? 'You finished ' + ordinal(me.place) + ' of ' + players.length + '.' : (players.length ? players.length + ' players raced.' : 'No results yet.');
        drawPlayers(players); drawMissed(missed);
        setHidden(panel, false);
        try { if (title.focus) title.focus(); } catch (e) { /* ignore */ }
      },
      hide: function () { setHidden(panel, true); }
    };
    root.DDUI = root.DDUI || {};
    root.DDUI.mpresults.show = out.show; root.DDUI.mpresults.hide = out.hide; root.DDUI.mpresults.el = panel;
    return out;
  }

  var mpresults = { render: render, show: noop, hide: noop, fmtTime: fmtTime, cleanPlayers: cleanPlayers, cleanMissed: cleanMissed };
  function noop() {}
  root.DDUI = root.DDUI || {}; root.DDUI.mpresults = mpresults;
  if (typeof module !== 'undefined' && module.exports) module.exports = mpresults;
})(typeof window !== 'undefined' ? window : globalThis);

/* Quick Match UI (owner: Claude). Pure UI layer: no networking. Engine supplies api (see docs/13-sprint2.md).
   api.find() start searching ; api.cancel() stop searching ; api.leave() leave the match ; optional api.report() called with leave.
   Engine calls: setStatus(text,kind), setSearching(on, secondsLeft), show(), hide(). */
(function (root) {
  'use strict';
  var KEY = 'docketdash.qmok', SEARCH_SECONDS = 60;
  var NOTICE = [
    'You may be matched with strangers.',
    'There is no chat. You can only send a few preset emotes.',
    'Your name is shown to the other players.',
    'You can leave at any time.',
    'There are no accounts and no data is stored.',
    'A free public service helps players find each other.'
  ];
  function store(op, v) {
    try { var s = root.localStorage; if (!s) return null; if (op === 'get') return s.getItem(KEY); s.setItem(KEY, v); return v; } catch (e) { return null; }
  }
  function cls(e, c, on) {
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
    function call(name) { try { if (typeof api[name] === 'function') return api[name](); } catch (e) { status('Something went wrong. Please try again.', 'error'); } }
    var accepted = store('get') === '1', view = '', timer = null, left = 0;

    host.textContent = '';
    var panel = mk('section', 'qm'); panel.setAttribute('aria-labelledby', 'qm-title');
    var title = mk('h2', 'qm-title', 'Quick Match'); title.id = 'qm-title'; title.tabIndex = -1; panel.appendChild(title);

    var notice = mk('div', 'qm-view qm-notice');
    notice.appendChild(mk('p', 'qm-lead', 'Before you race with strangers, please read this:'));
    var ul = mk('ul', 'qm-list');
    NOTICE.forEach(function (t) { ul.appendChild(mk('li', 'qm-item', t)); });
    notice.appendChild(ul);
    var nRow = mk('div', 'qm-row');
    var bNo = btn('qm-btn qm-alt qm-no', 'Not now', function () { go('idle'); call('cancel'); });
    var bYes = btn('qm-btn qm-yes', 'I understand, find a race', function () { store('set', '1'); accepted = true; start(); });
    nRow.appendChild(bNo); nRow.appendChild(bYes); notice.appendChild(nRow);

    var idle = mk('div', 'qm-view qm-idle');
    idle.appendChild(mk('p', 'qm-lead', 'Race other players online. No chat, just emotes.'));
    var bFind = btn('qm-btn qm-yes qm-find', 'Find a race', function () { if (accepted) start(); else go('notice'); });
    idle.appendChild(bFind);

    var search = mk('div', 'qm-view qm-search');
    var searchTxt = mk('p', 'qm-searching', 'Looking for racers...'); search.appendChild(searchTxt);
    var count = mk('p', 'qm-count'); search.appendChild(count);
    var bCancel = btn('qm-btn qm-alt qm-cancel', 'Cancel', function () { stopTimer(); go('idle'); call('cancel'); });
    search.appendChild(bCancel);

    var matched = mk('div', 'qm-view qm-matched');
    matched.appendChild(mk('p', 'qm-lead', 'You are in a match.'));

    var statusEl = mk('p', 'qm-status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
    var leaveBtn = btn('qm-btn qm-leave', 'Report / Leave', function () {
      stopTimer(); call('leave'); try { if (typeof api.report === 'function') api.report(); } catch (e) {}
      go('idle');
    });
    leaveBtn.setAttribute('aria-label', 'Report a problem or leave the match');

    [notice, idle, search, matched].forEach(function (v) { panel.appendChild(v); });
    panel.appendChild(statusEl); panel.appendChild(leaveBtn);
    host.appendChild(panel);

    function setHidden(e, h) { cls(e, 'hidden', h); e.hidden = !!h; }
    function go(v) {
      view = v;
      [['notice', notice], ['idle', idle], ['search', search], ['matched', matched]].forEach(function (p) { setHidden(p[1], p[0] !== v); });
    }
    function stopTimer() { if (timer && root.clearInterval) root.clearInterval(timer); timer = null; }
    function drawCount() { count.textContent = left + (left === 1 ? ' second left' : ' seconds left'); }
    function start() { status('', ''); setSearching(true, SEARCH_SECONDS); call('find'); }
    function setSearching(on, secs) {
      stopTimer();
      if (!on) { if (view === 'search') go('idle'); return; }
      left = Math.max(0, Math.min(SEARCH_SECONDS, Math.floor(Number(secs) >= 0 ? Number(secs) : SEARCH_SECONDS)));
      go('search'); drawCount();
      if (root.setInterval) timer = root.setInterval(function () {
        left = Math.max(0, left - 1); drawCount();
        if (left <= 0) { stopTimer(); status('No racers found. Try again in a moment.', 'info'); go('idle'); call('cancel'); }
      }, 1000);
    }
    function status(text, kind) {
      statusEl.textContent = text || ''; statusEl.setAttribute('data-kind', kind || '');
      cls(statusEl, 'empty', !text); cls(statusEl, 'err', kind === 'error');
    }
    panel.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && view === 'search') bCancel.click(); });
    status('', ''); go('idle');

    var api2 = {
      el: panel, render: render, setStatus: status, setSearching: setSearching,
      setMatched: function () { stopTimer(); go('matched'); },
      show: function () { setHidden(panel, false); if (!accepted && view === 'idle') go('notice'); },
      hide: function () { setHidden(panel, true); }
    };
    root.DDUI = root.DDUI || {};
    Object.keys(api2).forEach(function (k) { if (k !== 'render') root.DDUI.quickmatch[k] = api2[k]; });
    return api2;
  }

  function noop() {}
  var qm = { render: render, setStatus: noop, setSearching: noop, show: noop, hide: noop, KEY: KEY, NOTICE: NOTICE, SEARCH_SECONDS: SEARCH_SECONDS };
  root.DDUI = root.DDUI || {}; root.DDUI.quickmatch = qm;
  if (typeof module !== 'undefined' && module.exports) module.exports = qm;
})(typeof window !== 'undefined' ? window : globalThis);

/* Emotes UI (owner: Claude). Six preset emotes, no free text. Pure UI: no networking.
   api.send(emoteId) is called on press. Optional api.state() returns the game state; falls back to window.DD.state.
   Engine calls: receive(playerId, emoteId, name) with an already filtered name. Visible only when body has data-mp="1". */
(function (root) {
  'use strict';
  var EMOTES = [
    { id: 'gg', glyph: '=', label: 'GG' },
    { id: 'nice', glyph: '+', label: 'Nice!' },
    { id: 'oops', glyph: '!', label: 'Oops' },
    { id: 'close', glyph: '~', label: 'Close one' },
    { id: 'rematch', glyph: '>', label: 'Rematch?' },
    { id: 'thanks', glyph: '*', label: 'Thanks' }
  ];
  var RATE_MS = 2000, BUBBLE_MS = 2500, MAX_BUBBLES = 3;
  function find(id) { for (var i = 0; i < EMOTES.length; i++) if (EMOTES[i].id === id) return EMOTES[i]; return null; }
  function now() { return Date.now(); }

  function render(host, api) {
    if (!host) return null;
    api = api || {};
    var doc = host.ownerDocument || root.document;
    function mk(tag, c, txt) { var e = doc.createElement(tag); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
    function gameState() { try { if (typeof api.state === 'function') return api.state(); return root.DD && root.DD.state; } catch (e) { return undefined; } }
    host.textContent = '';
    var wrap = mk('div', 'em'); wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'Emotes');
    var bar = mk('div', 'em-bar'), btns = {};
    var live = mk('div', 'em-live'); live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'false'); live.setAttribute('role', 'log');
    var last = -Infinity;

    function press(id) {
      var t = now();
      if (!find(id) || t - last < RATE_MS) return false;
      last = t;
      try { if (typeof api.send === 'function') api.send(id); } catch (e) {}
      return true;
    }
    EMOTES.forEach(function (em, i) {
      var b = mk('button', 'em-btn'); b.type = 'button';
      b.setAttribute('aria-label', em.label + ' (Shift+' + (i + 1) + ')');
      var g = mk('span', 'em-glyph', em.glyph); g.setAttribute('aria-hidden', 'true');
      b.appendChild(g); b.appendChild(mk('span', 'em-label', em.label));
      b.addEventListener('click', function () { press(em.id); });
      btns[em.id] = b; bar.appendChild(b);
    });
    wrap.appendChild(bar); wrap.appendChild(live); host.appendChild(wrap);

    function onKey(ev) {
      if (!ev || !ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tg = ev.target && ev.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;   /* never steal typing */
      if (gameState() === 'quiz') return;
      var body = doc.body, mp = body && body.getAttribute && body.getAttribute('data-mp');
      if (mp !== '1') return;
      var n = ev.code && /^Digit[1-6]$/.test(ev.code) ? Number(ev.code.slice(5)) : '!@#$%^'.indexOf(ev.key) + 1;
      if (n >= 1 && n <= 6) { if (ev.preventDefault) ev.preventDefault(); press(EMOTES[n - 1].id); }
    }
    if (doc.removeEventListener && root.__ddEmoteKey) doc.removeEventListener('keydown', root.__ddEmoteKey);
    root.__ddEmoteKey = onKey; if (doc.addEventListener) doc.addEventListener('keydown', onKey);

    function receive(playerId, emoteId, name) {
      var em = find(emoteId);
      if (!em) return false;
      var b = mk('div', 'em-bubble'); b.setAttribute('data-player', String(playerId == null ? '' : playerId));
      b.appendChild(mk('span', 'em-who', String(name || 'Racer').slice(0, 16)));
      b.appendChild(mk('span', 'em-what', ' ' + em.label));
      live.appendChild(b);
      while (live.children.length > MAX_BUBBLES) live.removeChild(live.children[0]);
      if (root.setTimeout) root.setTimeout(function () { if (live.removeChild && live.children.indexOf ? live.children.indexOf(b) >= 0 : true) { try { live.removeChild(b); } catch (e) {} } }, BUBBLE_MS);
      return true;
    }
    var api2 = { el: wrap, render: render, receive: receive, press: press, destroy: function () { if (doc.removeEventListener) doc.removeEventListener('keydown', onKey); } };
    root.DDUI = root.DDUI || {};
    root.DDUI.emotes.receive = receive;
    root.DDUI.emotes.press = press;
    return api2;
  }

  var emotes = { render: render, receive: function () { return false; }, EMOTES: EMOTES, RATE_MS: RATE_MS, BUBBLE_MS: BUBBLE_MS, MAX_BUBBLES: MAX_BUBBLES };
  root.DDUI = root.DDUI || {}; root.DDUI.emotes = emotes;
  if (typeof module !== 'undefined' && module.exports) module.exports = emotes;
})(typeof window !== 'undefined' ? window : globalThis);

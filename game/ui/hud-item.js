/* Held-item strip (owner: Claude, UI). Presentation only: DDUI.items.set(heldArray) / use().
   Hidden until set() is first called; then it replaces the legacy #item box visually (#item keeps updating). */
(function () {
  'use strict';
  var root = null, last = [], hostId = 'hud';
  function max() { return (window.DDItems && window.DDItems.MAX_HELD) || 3; }
  function api(n, id) { var D = window.DDItems; return D && D[n] ? D[n](id) : (n === 'icon' ? '' : String(id)); }
  function ensure() {
    if (root && root.isConnected) return root;
    var host = document.getElementById(hostId);
    if (!host) return null;
    root = document.getElementById('hud-items');
    if (!root) {
      root = document.createElement('div');
      root.id = 'hud-items';
      root.className = 'empty';
      root.setAttribute('role', 'status');
      root.setAttribute('aria-live', 'polite');
      host.appendChild(root);
    }
    return root;
  }
  function restart(el, cls) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 700);
  }
  function build(held, added) {
    var r = ensure(); if (!r) return;
    var list = (held || []).slice(0, max());
    r.textContent = '';
    r.classList.toggle('empty', !list.length);
    r.dataset.count = String(list.length);
    var hud = document.getElementById(hostId);
    if (hud) hud.classList.add('hi-on');
    list.forEach(function (id, i) {
      var s = document.createElement('span');
      s.className = 'hi-slot' + (i === 0 ? ' next' : '');
      s.dataset.item = id;
      s.title = api('label', id) + ': ' + api('blurb', id);
      s.setAttribute('aria-label', (i === 0 ? 'Next: ' : '') + api('label', id));
      s.innerHTML = api('icon', id);
      if (i >= list.length - added && added > 0) s.classList.add('got');
      r.appendChild(s);
    });
    var nm = document.createElement('span');
    nm.className = 'hi-name';
    nm.textContent = list.length ? list[0] : '';
    r.appendChild(nm);
    r.dataset.next = list[0] || '';
  }
  function set(held) {
    held = Array.isArray(held) ? held.slice() : [];
    var key = held.join(), old = last.join();
    if (key === old && root) return;
    var added = held.length > last.length ? held.length - last.length : 0;
    last = held;
    build(held, added);
  }
  function use() {
    var r = ensure(); if (!r || !last.length) return;
    var s = r.querySelector('.hi-slot.next');
    var id = last[0];
    if (s) {
      var ghost = s.cloneNode(true);
      ghost.className = 'hi-slot hi-ghost';
      ghost.dataset.item = id;
      r.appendChild(ghost);
      setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 600);
    }
    restart(r, 'used');
    last = last.slice(1);
    build(last, 0);
  }
  var ui = window.DDUI = window.DDUI || {};
  ui.items = { set: set, use: use };
  function init() { ensure(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

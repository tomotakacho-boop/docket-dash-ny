(function () {
  'use strict';
  var MAX = 220;
  var root = (typeof window !== 'undefined') ? window : globalThis;
  root.DDUI = root.DDUI || {};

  var mph = 0, shown = -1, boost = false, queued = false;
  var box = null, num = null, fill = null, hud = null, obs = null;

  function clamp(v) {
    v = Math.round(Number(v));
    if (!isFinite(v)) return 0;
    return v < 0 ? 0 : v > MAX ? MAX : v;
  }

  function raf(fn) {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fn); else fn();
  }

  function render() {
    queued = false;
    if (!box) return;
    if (mph !== shown) {
      shown = mph;
      if (num) num.textContent = String(mph);
      if (fill) fill.style.transform = 'scaleX(' + (mph / MAX).toFixed(3) + ')';
      box.setAttribute('data-tier', mph >= 160 ? '3' : mph >= 100 ? '2' : mph >= 40 ? '1' : '0');
    }
    box.classList.toggle('is-boost', boost);
  }

  function queue() {
    if (queued) return;
    queued = true;
    raf(render);
  }

  function readHud() {
    if (!hud) return;
    var s = hud.getAttribute('data-speed');
    if (s !== null && s !== '') mph = clamp(s);
    boost = hud.getAttribute('data-boost') === '1';
    queue();
  }

  function init() {
    if (typeof document === 'undefined') return;
    hud = document.getElementById('hud');
    box = document.querySelector('.speedo');
    if (!box && hud) {
      box = document.createElement('div');
      box.className = 'speedo';
      box.innerHTML = '<b id="mph">0</b><span class="unit">mph</span>';
      hud.insertBefore(box, hud.firstChild);
    }
    if (!box) return;
    num = box.querySelector('#mph') || box.querySelector('b');
    if (!num) {
      num = document.createElement('b');
      num.textContent = '0';
      box.insertBefore(num, box.firstChild);
    }
    fill = box.querySelector('.speedo-fill');
    if (!fill) {
      var bar = document.createElement('i');
      bar.className = 'speedo-bar';
      bar.setAttribute('aria-hidden', 'true');
      fill = document.createElement('i');
      fill.className = 'speedo-fill';
      bar.appendChild(fill);
      box.appendChild(bar);
    }
    if (hud && typeof MutationObserver === 'function') {
      obs = new MutationObserver(readHud);
      obs.observe(hud, { attributes: true, attributeFilter: ['data-speed', 'data-boost'] });
    }
    readHud();
    queue();
  }

  root.DDUI.speedo = {
    set: function (v) { mph = clamp(v); queue(); },
    clamp: clamp,
    max: MAX
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();

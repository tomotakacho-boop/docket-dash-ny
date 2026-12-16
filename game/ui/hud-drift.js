/* hud-drift.js - injects the drift meter into #hud and adds pulse/flash classes. Reads data-drift/data-boost only. */
(function () {
  'use strict';
  var hud = document.getElementById('hud');
  if (!hud || typeof MutationObserver === 'undefined') return;
  var el = document.getElementById('dd-drift');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dd-drift';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i><i></i><i></i>';
    hud.appendChild(el);
  }
  var prev = 0, releaseAt = -1, queued = false, pending = '';
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function play(cls) {
    el.classList.remove('dd-pulse', 'dd-flash');
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function step() {
    queued = false;
    var d = parseInt(hud.getAttribute('data-drift'), 10) || 0;
    if (d < 0) d = 0; if (d > 3) d = 3;
    var boost = hud.getAttribute('data-boost') === '1';
    if (d > prev) play('dd-pulse');
    if (d === 0 && prev > 0) releaseAt = now();
    if (d > 0) releaseAt = -1;
    if (d === 0 && boost && releaseAt >= 0 && now() - releaseAt < 400) { play('dd-flash'); releaseAt = -1; }
    prev = d;
  }
  var obs = new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(step);
  });
  obs.observe(hud, { attributes: true, attributeFilter: ['data-drift', 'data-boost'] });
  el.addEventListener('animationend', function () { el.classList.remove('dd-pulse', 'dd-flash'); });
})();

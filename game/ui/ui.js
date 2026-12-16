(function () {
  const toast = document.getElementById('toast');
  const banner = document.getElementById('banner');
  const hud = document.getElementById('hud');
  function kindOf(text) {
    const t = String(text || '').toLowerCase();
    if (t.indexOf('turbo') >= 0) return 'turbo';
    if (t.indexOf('trick') >= 0) return 'trick';
    if (t.indexOf('slipstream') >= 0) return 'slip';
    if (t.indexOf('nitro') >= 0) return 'nitro';
    if (t.indexOf('overruled') >= 0 || t.indexOf('objection') >= 0 || t.indexOf('sustained') >= 0 || /\b(injunction|gavel|stay)\b/.test(t)) return 'law';
    return '';
  }
  function tag(el, text) {
    if (!el) return;
    const k = kindOf(text);
    el.dataset.kind = k;
    if (!hud) return;
    if (k === 'turbo' || k === 'trick' || k === 'slip' || k === 'nitro') hud.dataset.boost = '1';
    else if (!k) hud.dataset.boost = '';
  }
  if (toast) new MutationObserver(function () {
    if (toast.classList.contains('hidden')) { toast.dataset.kind = ''; if (hud) hud.dataset.boost = ''; return; }
    const b = toast.querySelector('b');
    tag(toast, b ? b.textContent : toast.textContent);
  }).observe(toast, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  if (banner) new MutationObserver(function () {
    tag(banner, banner.textContent);
  }).observe(banner, { childList: true, subtree: true, characterData: true });
})();

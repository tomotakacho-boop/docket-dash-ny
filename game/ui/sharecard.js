/* sharecard.js - post-race results poster drawn on a canvas. DDUI.sharecard = {render(host), show(result), hide()}
   Canvas 2D only, no external images, nothing leaves the device. result = {place, laps, track, correct, total, bestSubject, bagels} */
(function () {
  'use strict';
  var win = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var doc = typeof document !== 'undefined' ? document : null;
  var DDUI = win.DDUI = win.DDUI || {};
  var W = 1080, H = 1350;
  var DISPLAY = '"Bungee","Arial Black",Impact,sans-serif', BODY = '"Overpass","Helvetica Neue",Arial,sans-serif';
  var state = { root: null, canvas: null, status: null, dl: null, cp: null, last: null };

  function mk(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function ordinal(n) {
    n = Math.floor(+n);
    if (!(n > 0)) return '-';
    var t = n % 100, s = ['th', 'st', 'nd', 'rd'][(t >= 11 && t <= 13) ? 0 : (n % 10 < 4 ? n % 10 : 0)];
    return n + s;
  }
  function nickname() {
    try {
      var c = win.DDCosmetics, s = c && typeof c.get === 'function' ? c.get() : null;
      var n = s && s.nickname ? String(s.nickname).slice(0, 16) : '';
      return n;
    } catch (e) { return ''; }
  }
  function streak() {
    try {
      var p = win.DDProgress;
      if (!p) return 0;
      var v;
      if (typeof p.streak === 'function') v = p.streak();
      else if (typeof p.get === 'function') { var g = p.get(); v = g && (g.streak != null ? g.streak : g.currentStreak); }
      else v = p.streak;
      if (v && typeof v === 'object') v = v.current != null ? v.current : v.count;
      v = Math.floor(+v);
      return v > 0 ? v : 0;
    } catch (e) { return 0; }
  }
  function fit(ctx, text, maxW, size, family, weight) {
    var s = size;
    while (s > 24) {
      ctx.font = (weight || '') + ' ' + s + 'px ' + family;
      var m = ctx.measureText ? ctx.measureText(text) : { width: 0 };
      if (!m || m.width <= maxW) break;
      s -= 4;
    }
    return s;
  }

  function draw(ctx, r) {
    r = r || {};
    var place = Math.floor(+r.place) || 0;
    var total = Math.max(0, Math.floor(+r.total) || 0), correct = Math.max(0, Math.min(total, Math.floor(+r.correct) || 0));
    var pct = total ? Math.round(correct / total * 100) : 0;
    var track = r.track ? String(r.track) : 'New York';
    var best = r.bestSubject ? String(r.bestSubject) : '';
    var nick = nickname(), st = streak();

    ctx.save();
    ctx.fillStyle = '#17191e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#23262d'; ctx.fillRect(0, 0, W, 220);
    ctx.fillStyle = '#0a6a45'; ctx.fillRect(60, 60, W - 120, 120);
    ctx.strokeStyle = '#f3f1e7'; ctx.lineWidth = 6;
    if (ctx.strokeRect) ctx.strokeRect(60, 60, W - 120, 120);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f3efe2';
    ctx.font = '56px ' + DISPLAY;
    ctx.fillText('Docket Dash New York', W / 2, 140);

    // dashed lane line
    ctx.fillStyle = '#f6c433';
    for (var x = 60; x < W - 60; x += 80) ctx.fillRect(x, 250, 44, 8);

    ctx.fillStyle = '#a9adb8'; ctx.font = '700 40px ' + BODY;
    ctx.fillText('RACE RESULT', W / 2, 330);
    ctx.fillStyle = '#f6c433';
    ctx.font = '380px ' + DISPLAY;
    ctx.fillText(ordinal(place), W / 2, 640);

    ctx.fillStyle = '#f3efe2';
    var fs = fit(ctx, track, W - 160, 64, DISPLAY, '');
    ctx.font = fs + 'px ' + DISPLAY;
    ctx.fillText(track, W / 2, 740);
    var laps = Math.floor(+r.laps) || 0;
    if (laps > 0) { ctx.fillStyle = '#a9adb8'; ctx.font = '700 36px ' + BODY; ctx.fillText(laps + (laps === 1 ? ' lap' : ' laps'), W / 2, 795); }

    // answers panel
    ctx.fillStyle = '#23262d'; ctx.fillRect(60, 840, W - 120, 250);
    ctx.fillStyle = '#f6c433'; ctx.fillRect(60, 840, 12, 250);
    ctx.fillStyle = '#f3efe2'; ctx.font = '120px ' + DISPLAY;
    ctx.fillText(correct + ' / ' + total + ' correct', W / 2, 970);
    ctx.fillStyle = '#a9adb8'; ctx.font = '700 40px ' + BODY;
    ctx.fillText(total ? pct + '% accuracy' : 'No questions answered', W / 2, 1030);
    var line = [];
    if (best) line.push('Best subject: ' + best);
    if (st) line.push(st + '-day streak');
    if (line.length) {
      ctx.fillStyle = '#f3efe2'; ctx.font = '700 38px ' + BODY;
      ctx.fillText(line.join('   |   '), W / 2, 1070);
    }

    if (nick) {
      ctx.fillStyle = '#f6c433';
      var ns = fit(ctx, 'Driver: ' + nick, W - 160, 52, BODY, '800');
      ctx.font = '800 ' + ns + 'px ' + BODY;
      ctx.fillText('Driver: ' + nick, W / 2, 1170);
    }
    ctx.fillStyle = '#a9adb8'; ctx.font = '700 32px ' + BODY;
    ctx.fillText('Study for the New York bar. Race for the answer.', W / 2, 1290);
    ctx.restore();
  }

  function setStatus(t) { if (state.status) state.status.textContent = t || ''; }

  function toBlob(cb) {
    try {
      if (!state.canvas || typeof state.canvas.toBlob !== 'function') return cb(null);
      state.canvas.toBlob(function (b) { cb(b || null); }, 'image/png');
    } catch (e) { cb(null); }
  }
  function download() {
    toBlob(function (blob) {
      if (!blob) { setStatus('Could not make the image on this device.'); return; }
      try {
        var U = win.URL || (typeof URL !== 'undefined' ? URL : null);
        var url = U.createObjectURL(blob), a = doc.createElement('a');
        a.href = url; a.download = 'docket-dash-result.png';
        doc.body.appendChild(a); a.click();
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { try { U.revokeObjectURL(url); } catch (e) {} }, 1000);
        setStatus('Saved to your downloads.');
      } catch (e) { setStatus('Download is not available here.'); }
    });
  }
  function copy() {
    toBlob(function (blob) {
      if (!blob) { setStatus('Could not make the image on this device.'); return; }
      try {
        var Item = win.ClipboardItem;
        var p = navigator.clipboard.write([new Item({ 'image/png': blob })]);
        if (p && p.then) p.then(function () { setStatus('Image copied.'); }, function () { setStatus('Copy was blocked. Use Download instead.'); });
        else setStatus('Image copied.');
      } catch (e) { setStatus('Copy was blocked. Use Download instead.'); }
    });
  }
  function canCopy() {
    try { return !!(typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.write === 'function' && win.ClipboardItem); } catch (e) { return false; }
  }

  function render(host) {
    if (!doc || !host) return null;
    var root = mk('section', 'sharecard'); root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Share your result');
    var cv = mk('canvas', 'sc-canvas'); cv.width = W; cv.height = H;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Results card');
    var bar = mk('div', 'sc-bar');
    var dl = mk('button', 'sc-btn sc-dl', 'Download PNG'); dl.type = 'button';
    var cp = mk('button', 'sc-btn sc-cp', 'Copy image'); cp.type = 'button';
    var cl = mk('button', 'sc-btn sc-close', 'Close'); cl.type = 'button';
    var status = mk('p', 'sc-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    dl.addEventListener('click', download);
    cp.addEventListener('click', copy);
    cl.addEventListener('click', hide);
    root.addEventListener('keydown', function (e) { if (e && e.key === 'Escape') hide(); });
    cp.hidden = !canCopy();
    bar.appendChild(dl); bar.appendChild(cp); bar.appendChild(cl);
    root.appendChild(cv); root.appendChild(bar); root.appendChild(status);
    host.appendChild(root);
    state.root = root; state.canvas = cv; state.status = status; state.dl = dl; state.cp = cp;
    return root;
  }
  function show(result) {
    try {
      if (!state.root) { if (!doc || !doc.body || !render(doc.body)) return false; }
      state.last = result || {};
      var ctx = state.canvas.getContext && state.canvas.getContext('2d');
      if (!ctx) { setStatus('Results card is not available here.'); return false; }
      draw(ctx, state.last);
      state.cp.hidden = !canCopy();
      setStatus('');
      state.root.hidden = false;
      if (state.dl && state.dl.focus) state.dl.focus();
      return true;
    } catch (e) { return false; }
  }
  function hide() { if (state.root) state.root.hidden = true; }

  var api = DDUI.sharecard = { render: render, show: show, hide: hide, _draw: draw, _ordinal: ordinal };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();

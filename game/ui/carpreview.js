(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;
  var win = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var DDUI = win.DDUI = win.DDUI || {};

  function hex(c, d) { return (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c)) ? c : d; }
  function el(doc, tag, attrs, parent) {
    var e = doc.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function makeSVG(livery) {
    var doc = (typeof document !== 'undefined') ? document : null;
    if (!doc || !doc.createElementNS) return null;
    livery = livery || {};
    var body = hex(livery.body, '#c9372c'), accent = hex(livery.accent, '#f6c433'), stripe = hex(livery.stripe, '#f3efe2');
    var id = 'cp' + (++uid);
    var svg = el(doc, 'svg', { 'class': 'cp-svg', viewBox: '0 0 440 190', role: 'img', preserveAspectRatio: 'xMidYMid meet',
      'aria-label': (livery.name || 'Car') + ' livery preview' });
    var defs = el(doc, 'defs', {}, svg);
    var cp = el(doc, 'clipPath', { id: id + 'b' }, defs);
    var bodyPts = '34,134 30,106 44,96 92,90 150,66 250,64 300,92 392,104 412,120 408,134';
    el(doc, 'polygon', { points: bodyPts }, cp);
    var g = el(doc, 'radialGradient', { id: id + 's' }, defs);
    el(doc, 'stop', { offset: '0', 'stop-color': '#000', 'stop-opacity': '.55' }, g);
    el(doc, 'stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '0' }, g);

    el(doc, 'ellipse', { 'class': 'cp-shadow', cx: 220, cy: 168, rx: 190, ry: 12, fill: 'url(#' + id + 's)' }, svg);
    var car = el(doc, 'g', { 'class': 'cp-car' }, svg);

    // spoiler (accent): posts + wing
    el(doc, 'polygon', { points: '48,98 56,98 58,78 50,78', fill: accent }, car);
    el(doc, 'polygon', { points: '28,72 84,70 88,77 32,80', fill: accent }, car);
    // body
    el(doc, 'polygon', { points: bodyPts, fill: body }, car);
    // facets (low-poly shading)
    el(doc, 'polygon', { points: '150,66 250,64 300,92 92,90', fill: '#fff', 'fill-opacity': '.10' }, car);
    el(doc, 'polygon', { points: '300,92 392,104 412,120 300,118', fill: '#fff', 'fill-opacity': '.16' }, car);
    el(doc, 'polygon', { points: '34,134 30,106 92,90 130,118 120,134', fill: '#000', 'fill-opacity': '.12' }, car);
    el(doc, 'polygon', { points: '34,134 408,134 412,120 300,118 130,118', fill: '#000', 'fill-opacity': '.22' }, car);
    // side stripe, clipped to body
    var sg = el(doc, 'g', { 'clip-path': 'url(#' + id + 'b)' }, car);
    el(doc, 'polygon', { points: '20,110 420,116 420,124 20,118', fill: stripe }, sg);
    // glass
    el(doc, 'polygon', { points: '160,72 246,70 288,92 124,92', fill: '#10151d', 'fill-opacity': '.9' }, car);
    el(doc, 'polygon', { points: '160,72 190,71 160,92 124,92', fill: '#fff', 'fill-opacity': '.12' }, car);
    el(doc, 'line', { x1: 196, y1: 71, x2: 196, y2: 92, stroke: body, 'stroke-width': 3 }, car);
    // trim: sill, lamps
    el(doc, 'polygon', { points: '130,130 330,130 330,134 130,134', fill: accent }, car);
    el(doc, 'polygon', { points: '392,106 408,116 394,116', fill: '#fff6c8' }, car);
    el(doc, 'polygon', { points: '30,108 38,106 38,114 30,114', fill: '#ff4a3a' }, car);
    // wheels
    [112, 330].forEach(function (cx) {
      el(doc, 'circle', { cx: cx, cy: 134, r: 29, fill: '#0b0d11' }, car);
      el(doc, 'circle', { cx: cx, cy: 134, r: 23, fill: '#1c1f26' }, car);
      el(doc, 'circle', { cx: cx, cy: 134, r: 15, fill: accent }, car);
      var i, a, d = '';
      for (i = 0; i < 5; i++) {
        a = i * 1.2566 + 0.3;
        d += 'M' + cx + ' 134L' + (cx + Math.cos(a) * 15).toFixed(1) + ' ' + (134 + Math.sin(a) * 15).toFixed(1);
      }
      el(doc, 'path', { d: d, stroke: '#0b0d11', 'stroke-width': 3 }, car);
      el(doc, 'circle', { cx: cx, cy: 134, r: 4, fill: '#0b0d11' }, car);
    });
    return svg;
  }

  function draw(slotEl, livery) {
    if (!slotEl) return null;
    try {
      var svg = makeSVG(livery);
      if (!svg) return null;
      while (slotEl.firstChild) slotEl.removeChild(slotEl.firstChild);
      if (slotEl.classList && slotEl.classList.add) slotEl.classList.add('cp-slot');
      slotEl.appendChild(svg);
      return svg;
    } catch (e) { return null; }
  }

  DDUI.carPreview = { draw: draw, makeSVG: makeSVG };
})();

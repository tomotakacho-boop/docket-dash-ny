(function () {
  var root = typeof window !== 'undefined' ? window : globalThis;
  var DDUI = root.DDUI = root.DDUI || {};
  var KEY = 'docketdash.v1', LKEY = 'docketdash.livery';
  var FALLBACK = [
    { id: 'owl', name: 'Obiter Owl', body: '#f6c433', accent: '#17191e', stripe: '#f3f1e7' },
    { id: 'bulldog', name: 'Bench Bulldog', body: '#e2323d', accent: '#f3f1e7', stripe: '#17191e' },
    { id: 'pigeon', name: 'Plaintiff Pigeon', body: '#3fd6a0', accent: '#b06cff', stripe: '#f3f1e7' }
  ];
  function list() {
    var l = root.DDLiveries;
    return Array.isArray(l) && l.length ? l : FALLBACK;
  }
  function read(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { root.localStorage.setItem(k, v); } catch (e) {} }
  function store(l) {
    write(LKEY, l.id);
    var s = {};
    try { s = JSON.parse(read(KEY) || 'null') || {}; } catch (e) { s = {}; }
    s.livery = l.id;
    var d = l.driver || l.kind;
    if (d) s.driver = d; /* engine picker stores driver kind under save.driver */
    write(KEY, JSON.stringify(s));
  }
  function mk(doc, tag, cls, txt) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function mount(container, opts) {
    if (!container) return null;
    opts = opts || {};
    var doc = container.ownerDocument || root.document;
    var items = list(), cards = [], cur = 0;
    var saved = read(LKEY);
    for (var i = 0; i < items.length; i++) if (items[i].id === saved) cur = i;
    container.textContent = '';
    var wrap = mk(doc, 'div', 'garage');
    var preview = mk(doc, 'div', 'garage-preview');
    preview.setAttribute('aria-hidden', 'true');
    var grid = mk(doc, 'div', 'garage-list');
    grid.setAttribute('role', 'radiogroup');
    grid.setAttribute('aria-label', 'Livery');
    wrap.appendChild(preview); wrap.appendChild(grid); container.appendChild(wrap);

    function draw() {
      var cp = DDUI.carPreview;
      if (cp && typeof cp.draw === 'function') { try { cp.draw(preview, items[cur]); } catch (e) {} }
    }
    function sync() {
      cards.forEach(function (c, i) {
        var on = i === cur;
        c.setAttribute('aria-checked', on ? 'true' : 'false');
        c.tabIndex = on ? 0 : -1;
        c.classList.toggle('on', on);
      });
    }
    function pick(i, commit) {
      cur = (i + items.length) % items.length;
      sync(); cards[cur].focus && cards[cur].focus();
      if (commit) {
        store(items[cur]); draw();
        if (typeof opts.onPick === 'function') opts.onPick(items[cur].id);
      }
    }
    items.forEach(function (l, i) {
      var b = mk(doc, 'button', 'garage-card');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      var sw = mk(doc, 'span', 'garage-swatch');
      sw.setAttribute('aria-hidden', 'true');
      if (sw.style) {
        sw.style.setProperty('--body', l.body || '#888');
        sw.style.setProperty('--accent', l.accent || '#444');
        sw.style.setProperty('--stripe', l.stripe || '#fff');
      }
      sw.appendChild(mk(doc, 'i', 'b')); sw.appendChild(mk(doc, 'i', 'a')); sw.appendChild(mk(doc, 'i', 's'));
      b.appendChild(sw);
      b.appendChild(mk(doc, 'span', 'garage-name', l.name || l.id));
      b.addEventListener('click', function () { pick(i, true); });
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, d = 0;
        if (k === 'ArrowRight' || k === 'ArrowDown') d = 1;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') d = -1;
        else if (k === 'Enter' || k === ' ') { ev.preventDefault && ev.preventDefault(); pick(i, true); return; }
        if (d) { ev.preventDefault && ev.preventDefault(); pick(cur + d, false); }
      });
      cards.push(b); grid.appendChild(b);
    });
    sync(); draw();
    return {
      el: wrap,
      get: function () { return items[cur].id; },
      destroy: function () { container.textContent = ''; }
    };
  }
  DDUI.garage = { mount: mount };
})();

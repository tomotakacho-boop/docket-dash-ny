/* Avatar + username editor (owner: Claude, D-016). window.DDUI.avatar = { render(host, api), get, set, publicProfile, validatePeer, avatarEl, validateName }.
   Local-first: stored only in localStorage 'docketdash.avatar'. Photos are 64x64 JPEG, shared only in private rooms when the owner opts in.
   DOM built with createElement/createElementNS + textContent only. Never throws. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.avatar', SVGNS = 'http://www.w3.org/2000/svg';
  var MIN = 3, MAX = 16, MAX_FILE = 8 * 1024 * 1024, MAX_PHOTO = 8192, PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
  var NAME_RE = /^[A-Za-z0-9 _.\-]+$/;
  var BLOCK = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'fagg', 'whore', 'slut', 'rape', 'nazi', 'hitler', 'dick', 'cock', 'penis', 'vagina', 'porn', 'asshole', 'bastard', 'retard', 'kike', 'spic', 'chink', 'tranny', 'admin', 'moderator'];
  var PRESETS = ['gavel', 'scales', 'book', 'pillar', 'quill', 'flask', 'brain', 'abacus', 'key', 'shield', 'scroll', 'clock'];
  var PRESET_LABEL = { gavel: 'Gavel', scales: 'Scales of justice', book: 'Law book', pillar: 'Courthouse pillar', quill: 'Quill', flask: 'Flask', brain: 'Brain', abacus: 'Abacus', key: 'Key', shield: 'Shield', scroll: 'Scroll', clock: 'Clock' };
  var COLORS = ['#f6c433', '#e2532d', '#39e5ff', '#c77dff', '#0a6a45', '#ff8a3d', '#e8ecef', '#4d7cff'];
  var COLOR_LABEL = ['Taxi yellow', 'Flag red', 'Cyan', 'Purple', 'Guide green', 'Orange', 'Silver', 'Blue'];
  /* Glyph drawings in a 24x24 box: [tag, attrs]. */
  var GLYPH = {
    gavel: [['rect', { x: 4, y: 5, width: 10, height: 5, rx: 1, transform: 'rotate(-30 9 7.5)' }], ['rect', { x: 10, y: 9, width: 3, height: 11, rx: 1, transform: 'rotate(-30 11.5 14.5)' }], ['rect', { x: 12, y: 20, width: 9, height: 2, rx: 1 }]],
    scales: [['rect', { x: 11, y: 4, width: 2, height: 15 }], ['rect', { x: 6, y: 19, width: 12, height: 2 }], ['rect', { x: 4, y: 6, width: 16, height: 2 }], ['path', { d: 'M3 15 L7 8 L11 15 Z' }], ['path', { d: 'M13 15 L17 8 L21 15 Z' }]],
    book: [['path', { d: 'M4 5 H11 V20 H4 Z' }], ['path', { d: 'M13 5 H20 V20 H13 Z' }], ['rect', { x: 11, y: 4, width: 2, height: 17 }]],
    pillar: [['rect', { x: 3, y: 3, width: 18, height: 3 }], ['rect', { x: 6, y: 7, width: 3, height: 10 }], ['rect', { x: 10.5, y: 7, width: 3, height: 10 }], ['rect', { x: 15, y: 7, width: 3, height: 10 }], ['rect', { x: 3, y: 18, width: 18, height: 3 }]],
    quill: [['path', { d: 'M20 3 C11 4 6 9 6 16 L4 21 L9 18 C16 18 20 12 20 3 Z' }]],
    flask: [['path', { d: 'M9 3 H15 V4 H14 V10 L19 19 C19.6 20.2 18.8 21 17.8 21 H6.2 C5.2 21 4.4 20.2 5 19 L10 10 V4 H9 Z' }]],
    brain: [['circle', { cx: 8.5, cy: 10, r: 4.5 }], ['circle', { cx: 15.5, cy: 10, r: 4.5 }], ['circle', { cx: 12, cy: 15, r: 4.5 }]],
    abacus: [['rect', { x: 3, y: 4, width: 18, height: 2 }], ['rect', { x: 3, y: 18, width: 18, height: 2 }], ['rect', { x: 5, y: 8, width: 3, height: 3, rx: 1 }], ['rect', { x: 9, y: 8, width: 3, height: 3, rx: 1 }], ['rect', { x: 14, y: 12, width: 3, height: 3, rx: 1 }], ['rect', { x: 7, y: 14, width: 3, height: 3, rx: 1 }]],
    key: [['circle', { cx: 8, cy: 12, r: 5 }], ['rect', { x: 12, y: 11, width: 9, height: 2 }], ['rect', { x: 17, y: 13, width: 2, height: 4 }]],
    shield: [['path', { d: 'M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z' }]],
    scroll: [['path', { d: 'M6 4 H19 V17 C19 19 18 20 16.5 20 H6 C4.9 20 4 19.1 4 18 V16 H15 V6 H6 Z' }]],
    clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['rect', { x: 11, y: 6, width: 2, height: 7, fill: 'bg' }], ['rect', { x: 11, y: 11, width: 6, height: 2, fill: 'bg' }]]
  };

  function safe(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (e) { return d; } }
  function doc() { return root.document || null; }
  function el(tag, cls, text) { var e = doc().createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function sv(tag, attrs) {
    var d = doc(), e = d.createElementNS ? d.createElementNS(SVGNS, tag) : d.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, String(attrs[k])); });
    return e;
  }
  function inList(list, v) { return typeof v === 'string' && list.indexOf(v) >= 0; }

  /* ---- usernames ---- */
  function normForBlock(s) {
    return String(s).toLowerCase().replace(/[01345$@!]/g, function (c) { return { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '$': 's', '@': 'a', '!': 'i' }[c]; }).replace(/[^a-z]/g, '');
  }
  function isBlocked(s) { var n = normForBlock(s); for (var i = 0; i < BLOCK.length; i++) if (n.indexOf(BLOCK[i]) >= 0) return true; return false; }
  function defaultName() { return 'Counsel' + (100 + Math.floor(Math.random() * 900)); }
  /* Live validation: {ok, name (trimmed/collapsed), reason}. */
  function validateName(v) {
    var s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
    if (s.length < MIN) return { ok: false, name: s, reason: 'Use at least ' + MIN + ' characters.' };
    if (s.length > MAX) return { ok: false, name: s, reason: 'Use at most ' + MAX + ' characters.' };
    if (!NAME_RE.test(s)) return { ok: false, name: s, reason: 'Letters, digits, space and _ - . only.' };
    if (isBlocked(s)) return { ok: false, name: s, reason: 'Please pick a different name.' };
    return { ok: true, name: s, reason: '' };
  }
  /* Forgiving cleaner for peer names: strip bad chars, truncate, fall back to a safe default. */
  function cleanName(v) {
    var s = typeof v === 'string' ? v.replace(/[^A-Za-z0-9 _.\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX).trim() : '';
    var r = validateName(s);
    return r.ok ? r.name : 'Counsel';
  }

  /* ---- state ---- */
  var state = null, listeners = [];
  function validPhoto(p) { return typeof p === 'string' && p.length < MAX_PHOTO && PHOTO_RE.test(p); }
  function cosNick() {
    var c = root.DDCosmetics; var n = c && typeof c.get === 'function' ? safe(function () { return c.get().nickname; }, null) : null;
    var r = validateName(n); return r.ok ? r.name : null;
  }
  function sanitizeOwn(o, base) {
    o = o && typeof o === 'object' ? o : {}; base = base || {};
    var nm = validateName(o.name);
    return {
      name: nm.ok ? nm.name : (base.name || defaultName()),
      preset: inList(PRESETS, o.preset) ? o.preset : (base.preset || PRESETS[0]),
      color: inList(COLORS, o.color) ? o.color : (base.color || COLORS[0]),
      photo: validPhoto(o.photo) ? o.photo : (o.photo === undefined ? (base.photo || null) : null),
      sharePhoto: o.sharePhoto === undefined ? !!base.sharePhoto : o.sharePhoto === true
    };
  }
  function load() {
    var raw = null; safe(function () { raw = root.localStorage.getItem(KEY); });
    var o = null; if (typeof raw === 'string') o = safe(function () { return JSON.parse(raw); }, null);
    var base = { name: cosNick() || defaultName(), preset: PRESETS[0], color: COLORS[0], photo: null, sharePhoto: false };
    state = sanitizeOwn(o && typeof o === 'object' ? o : null, base);
    if (!(o && typeof o === 'object')) state.name = base.name;
  }
  function save() {
    var ok = true;
    try { root.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {
      ok = false;
      if (state.photo) { state.photo = null; state.sharePhoto = false; try { root.localStorage.setItem(KEY, JSON.stringify(state)); ok = true; } catch (e2) { /* memory only */ } }
    }
    return ok;
  }
  function get() { if (!state) load(); return { name: state.name, preset: state.preset, color: state.color, photo: state.photo, sharePhoto: state.sharePhoto }; }
  function set(patch) {
    try {
      if (!state) load();
      if (patch && typeof patch === 'object' && !Array.isArray(patch)) {
        var next = {}, cur = get();
        Object.keys(cur).forEach(function (k) { next[k] = cur[k]; });
        if ('name' in patch) { var r = validateName(patch.name); if (r.ok) next.name = r.name; }
        if ('preset' in patch && inList(PRESETS, patch.preset)) next.preset = patch.preset;
        if ('color' in patch && inList(COLORS, patch.color)) next.color = patch.color;
        if ('photo' in patch) next.photo = validPhoto(patch.photo) ? patch.photo : null;
        if ('sharePhoto' in patch) next.sharePhoto = patch.sharePhoto === true;
        var nameChanged = next.name !== state.name;
        state = next; save();
        if (nameChanged) safe(function () { var c = root.DDCosmetics; if (c && typeof c.set === 'function') c.set({ nickname: state.name }); });
        listeners.slice().forEach(function (f) { safe(function () { f(get()); }); });
      }
    } catch (e) { /* never throw */ }
    return get();
  }
  function onChange(f) { if (typeof f === 'function') listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; }

  function publicProfile(isPrivateRoom) {
    var s = get(), o = { name: s.name, preset: s.preset, color: s.color };
    if (isPrivateRoom === true && s.sharePhoto && validPhoto(s.photo)) o.photo = s.photo;
    return o;
  }
  function validatePeer(obj, isPrivateRoom) {
    var o = obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
    var r = { name: cleanName(o.name), preset: inList(PRESETS, o.preset) ? o.preset : PRESETS[0], color: inList(COLORS, o.color) ? o.color : COLORS[0] };
    if (isPrivateRoom === true && validPhoto(o.photo)) r.photo = o.photo;
    return r;
  }

  /* ---- drawing ---- */
  function glyphSvg(preset, color, size) {
    var s = Math.max(16, Math.min(256, Math.floor(Number(size)) || 40));
    var svg = sv('svg', { viewBox: '0 0 24 24', width: s, height: s, role: 'img', 'aria-label': PRESET_LABEL[preset] || 'Avatar' });
    svg.setAttribute('class', 'av-svg');
    svg.appendChild(sv('circle', { cx: 12, cy: 12, r: 12, fill: color }));
    var g = sv('g', { fill: '#17191e' });
    (GLYPH[preset] || GLYPH.gavel).forEach(function (p) {
      var a = {}; Object.keys(p[1]).forEach(function (k) { a[k] = p[1][k]; });
      if (a.fill === 'bg') a.fill = color;
      g.appendChild(sv(p[0], a));
    });
    var sc = sv('g', { transform: 'translate(3.6 3.6) scale(.7)' }); sc.appendChild(g); svg.appendChild(sc);
    return svg;
  }
  function avatarEl(profile, size) {
    try {
      var p = profile && typeof profile === 'object' ? profile : {};
      var preset = inList(PRESETS, p.preset) ? p.preset : PRESETS[0], color = inList(COLORS, p.color) ? p.color : COLORS[0];
      var s = Math.max(16, Math.min(256, Math.floor(Number(size)) || 40));
      var wrap = el('span', 'av');
      wrap.style.width = s + 'px'; wrap.style.height = s + 'px';
      if (validPhoto(p.photo)) {
        var img = el('img', 'av-photo'); img.setAttribute('src', p.photo); img.setAttribute('width', s); img.setAttribute('height', s);
        img.setAttribute('alt', typeof p.name === 'string' ? cleanName(p.name) + ' photo' : 'Player photo'); wrap.appendChild(img);
      } else wrap.appendChild(glyphSvg(preset, color, s));
      return wrap;
    } catch (e) { return doc() ? el('span', 'av') : null; }
  }

  /* ---- photo processing ---- */
  /* file -> cb(err, dataUrl). Rejects non-image types and > 8 MB. Output: 64x64 centre-cropped JPEG q0.7. */
  function processFile(file, cb) {
    var done = false; function fin(e, v) { if (done) return; done = true; try { cb(e, v); } catch (x) { /* ignore */ } }
    try {
      if (!file || typeof file !== 'object') return fin('No file chosen.');
      if (!/^image\/(png|jpeg|webp)$/.test(String(file.type))) return fin('Use a PNG, JPEG or WebP image.');
      if (!(Number(file.size) <= MAX_FILE)) return fin('That image is over 8 MB.');
      function draw(src, w, h) {
        var c = doc().createElement('canvas'); c.width = 64; c.height = 64;
        var ctx = c.getContext('2d'); if (!ctx || !(w > 0) || !(h > 0)) return fin('Could not read that image.');
        var m = Math.min(w, h); ctx.drawImage(src, (w - m) / 2, (h - m) / 2, m, m, 0, 0, 64, 64);
        var url = c.toDataURL('image/jpeg', 0.7);
        if (!validPhoto(url)) return fin('Could not shrink that image.');
        fin(null, url);
      }
      if (typeof root.createImageBitmap === 'function') {
        root.createImageBitmap(file).then(function (bm) { draw(bm, bm.width, bm.height); if (bm.close) safe(function () { bm.close(); }); }, function () { fin('Could not read that image.'); });
        return;
      }
      var fr = new root.FileReader();
      fr.onerror = function () { fin('Could not read that image.'); };
      fr.onload = function () {
        var im = new root.Image(); im.onerror = function () { fin('Could not read that image.'); };
        im.onload = function () { try { draw(im, im.naturalWidth || im.width, im.naturalHeight || im.height); } catch (e) { fin('Could not read that image.'); } };
        im.src = String(fr.result);
      };
      fr.readAsDataURL(file);
    } catch (e) { fin('Could not read that image.'); }
  }

  /* ---- editor ---- */
  function render(host, api) {
    try {
      var d = doc(); host = host || (d && d.getElementById && d.getElementById('avatar')); if (!host) return;
      host.textContent = '';
      var wrap = el('section', 'avatar-editor'); wrap.setAttribute('aria-label', 'Your player profile');
      wrap.appendChild(el('h2', 'av-title', 'Your player card'));
      var preview = el('div', 'av-preview');
      function drawPreview() { preview.textContent = ''; var s = get(); preview.appendChild(avatarEl(s, 72)); preview.appendChild(el('b', 'av-pname', s.name)); }
      wrap.appendChild(preview);

      var lab = el('label', 'av-label', 'Username'); lab.setAttribute('for', 'av-name'); wrap.appendChild(lab);
      var input = el('input', 'av-name'); input.id = 'av-name'; input.setAttribute('type', 'text'); input.setAttribute('maxlength', String(MAX + 8));
      input.setAttribute('autocomplete', 'off'); input.setAttribute('spellcheck', 'false'); input.setAttribute('aria-describedby', 'av-msg'); input.value = get().name;
      var msg = el('p', 'av-msg', '3-16 letters, digits, space or _ - .'); msg.id = 'av-msg'; msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
      function onName() {
        var r = validateName(input.value);
        input.setAttribute('aria-invalid', r.ok ? 'false' : 'true');
        msg.className = 'av-msg' + (r.ok ? ' ok' : ' bad'); msg.textContent = r.ok ? 'Looks good.' : r.reason;
        if (r.ok) { set({ name: r.name }); drawPreview(); }
      }
      input.addEventListener('input', onName); wrap.appendChild(input); wrap.appendChild(msg);

      wrap.appendChild(el('h3', 'av-sub', 'Avatar'));
      var grid = el('div', 'av-grid'); grid.setAttribute('role', 'radiogroup'); grid.setAttribute('aria-label', 'Preset avatar');
      var btns = [];
      function mark() { var s = get(); btns.forEach(function (b) { b.btn.setAttribute('aria-checked', b.id === s.preset ? 'true' : 'false'); b.btn.className = 'av-opt' + (b.id === s.preset ? ' on' : ''); }); }
      PRESETS.forEach(function (id) {
        var b = el('button', 'av-opt'); b.setAttribute('type', 'button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', PRESET_LABEL[id]);
        b.appendChild(glyphSvg(id, get().color, 40));
        b.addEventListener('click', function () { set({ preset: id }); mark(); drawPreview(); });
        grid.appendChild(b); btns.push({ id: id, btn: b });
      });
      wrap.appendChild(grid);
      var cols = el('div', 'av-colors'); cols.setAttribute('role', 'radiogroup'); cols.setAttribute('aria-label', 'Avatar colour');
      var cbtns = [];
      function markC() {
        var s = get(); cbtns.forEach(function (b) { b.btn.setAttribute('aria-checked', b.c === s.color ? 'true' : 'false'); b.btn.className = 'av-col' + (b.c === s.color ? ' on' : ''); });
        btns.forEach(function (b) { b.btn.textContent = ''; b.btn.appendChild(glyphSvg(b.id, s.color, 40)); });
      }
      COLORS.forEach(function (c, i) {
        var b = el('button', 'av-col'); b.setAttribute('type', 'button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', COLOR_LABEL[i]); b.style.background = c;
        b.addEventListener('click', function () { set({ color: c }); markC(); drawPreview(); });
        cols.appendChild(b); cbtns.push({ c: c, btn: b });
      });
      wrap.appendChild(cols);

      var photoRow = el('div', 'av-photo-row');
      var file = el('input', 'av-file'); file.setAttribute('type', 'file'); file.setAttribute('accept', 'image/png,image/jpeg,image/webp'); file.setAttribute('hidden', 'hidden'); file.setAttribute('aria-hidden', 'true'); file.setAttribute('tabindex', '-1');
      var up = el('button', 'av-btn', 'Upload photo'); up.setAttribute('type', 'button');
      var rm = el('button', 'av-btn', 'Remove photo'); rm.setAttribute('type', 'button');
      var pmsg = el('p', 'av-msg', ''); pmsg.setAttribute('role', 'status'); pmsg.setAttribute('aria-live', 'polite');
      function syncRm() { rm.style.display = get().photo ? '' : 'none'; }
      up.addEventListener('click', function () { safe(function () { file.click(); }); });
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        processFile(f, function (err, url) {
          if (err) { pmsg.className = 'av-msg bad'; pmsg.textContent = err; return; }
          set({ photo: url }); var kept = get().photo === url && safe(function () { return root.localStorage.getItem(KEY).indexOf('data:image') >= 0; }, false);
          pmsg.className = 'av-msg ' + (kept ? 'ok' : 'bad'); pmsg.textContent = kept ? 'Photo saved on this device.' : 'Could not store the photo here, so your preset is used.';
          if (!kept) set({ photo: null });
          syncRm(); syncShare(); drawPreview();
        });
        safe(function () { file.value = ''; });
      });
      rm.addEventListener('click', function () { set({ photo: null, sharePhoto: false }); pmsg.className = 'av-msg'; pmsg.textContent = 'Photo removed.'; syncRm(); syncShare(); drawPreview(); });
      photoRow.appendChild(file); photoRow.appendChild(up); photoRow.appendChild(rm); wrap.appendChild(photoRow); wrap.appendChild(pmsg);

      var shareLab = el('label', 'av-share'); var share = el('input', 'av-sharebox'); share.setAttribute('type', 'checkbox'); share.id = 'av-share';
      share.checked = !!get().sharePhoto;
      shareLab.appendChild(share); shareLab.appendChild(el('span', 'av-sharetxt', 'Share my photo with friends in private rooms'));
      share.addEventListener('change', function () { set({ sharePhoto: !!share.checked }); });
      function syncShare() { share.checked = !!get().sharePhoto; share.disabled = !get().photo; }
      wrap.appendChild(shareLab);
      wrap.appendChild(el('p', 'av-note', 'Off by default. Strangers in Quick Match never see your photo, only your preset avatar. Your photo is shrunk to 64x64 and stays on this device unless you share it.'));
      host.appendChild(wrap);
      mark(); markC(); syncRm(); syncShare(); drawPreview();
      if (api && typeof api.onSave === 'function') onChange(api.onSave);
    } catch (e) { /* never throw */ }
  }

  var api = { render: render, get: get, set: set, onChange: onChange, publicProfile: publicProfile, validatePeer: validatePeer, avatarEl: avatarEl, validateName: validateName, processFile: processFile, PRESETS: PRESETS.slice(), COLORS: COLORS.slice(), KEY: KEY };
  root.DDUI = root.DDUI || {}; root.DDUI.avatar = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Docket Dash New York - low-poly cars (game/cars.js).
   window.DD.cars
     kindToLivery     pure map: current driver kind -> DDLiveries id
     liveryFromSave(save)  reads save.livery, else kindToLivery[save.driver], else default id
     build(liveryId, opts?) / coupe / gt / wedge
       colours from DDLiveries body, accent, stripe (fallback table only if that id is absent)
   three.js r128. Closed cockpit, no driver mesh.
   Handle matches the kart placer: {g, body, wheels:[{g,r}], pivots, flames, tag, shout, head}.
   head is an empty steer target. wheels[].g.rotation.x rolls; pivots[].rotation.y steers. */
(function (root) {
  'use strict';

  var DEFAULT_ID = 'obiter-owl';

  /* Kinds are the six DRIVERS in game.js. Ids are the matching rows in liveries.js. */
  var KIND_TO_LIVERY = Object.freeze({
    owl: 'obiter-owl',
    raccoon: 'res-ipsa-rita',
    squirrel: 'stare-decisis-stan',
    pigeon: 'voir-dire-vera',
    bulldog: 'habeas-hal',
    cat: 'estoppel-elle'
  });

  /* Used only when DDLiveries has no row for the id. Live liveries.js wins when it does. */
  var FALLBACK = {
    'obiter-owl':         { id: 'obiter-owl', name: 'Obiter Owl', body: '#f6c433', accent: '#1b1d24', stripe: '#fff6e0' },
    'res-ipsa-rita':      { id: 'res-ipsa-rita', name: 'Res Ipsa Rita', body: '#e2532d', accent: '#fff6e0', stripe: '#1b1d24' },
    'stare-decisis-stan': { id: 'stare-decisis-stan', name: 'Stare Decisis Stan', body: '#3d8bfd', accent: '#10131c', stripe: '#ffffff' },
    'voir-dire-vera':     { id: 'voir-dire-vera', name: 'Voir Dire Vera', body: '#b56bff', accent: '#14101f', stripe: '#f6c433' },
    'habeas-hal':         { id: 'habeas-hal', name: 'Habeas Hal', body: '#19b3a6', accent: '#0d1a1a', stripe: '#fff6e0' },
    'estoppel-elle':      { id: 'estoppel-elle', name: 'Estoppel Elle', body: '#ff7ab0', accent: '#2a0f1c', stripe: '#ffffff' },
    'night-court':        { id: 'night-court', name: 'Night Court', body: '#1c2233', accent: '#ffd166', stripe: '#ff3b4e' },
    'bar-card':           { id: 'bar-card', name: 'Bar Card', body: '#f3efe2', accent: '#17191e', stripe: '#e2323d' }
  };

  var MODEL_NAMES = Object.freeze(['coupe', 'gt', 'wedge']);
  var MODELS = {
    coupe: { noseZ: 1.40, noseLen: 1.15, noseY: 0.46, noseH: 0.26, hoodPitch: 0.20, cabinZ: -0.08, cabinLen: 1.15, cabinH: 0.40, roofY: 1.08, deckZ: -1.30, deckLen: 0.95, wingZ: -1.98, wingW: 1.90, wingRise: 0.46, haunch: 0.16 },
    gt:    { noseZ: 1.55, noseLen: 1.40, noseY: 0.50, noseH: 0.34, hoodPitch: 0.12, cabinZ: -0.40, cabinLen: 1.00, cabinH: 0.40, roofY: 1.05, deckZ: -1.45, deckLen: 0.70, wingZ: -1.92, wingW: 1.50, wingRise: 0.20, haunch: 0.05 },
    wedge: { noseZ: 1.35, noseLen: 1.25, noseY: 0.36, noseH: 0.16, hoodPitch: 0.32, cabinZ:  0.20, cabinLen: 1.40, cabinH: 0.32, roofY: 0.90, deckZ: -1.15, deckLen: 1.20, wingZ: -2.05, wingW: 2.05, wingRise: 0.62, haunch: 0.30 }
  };

  var cache = null;

  function liveryFromSave(save) {
    if (save && typeof save.livery === 'string' && save.livery) return save.livery;
    var kind = save && save.driver;
    if (typeof kind === 'string' && Object.prototype.hasOwnProperty.call(KIND_TO_LIVERY, kind)) return KIND_TO_LIVERY[kind];
    return DEFAULT_ID;
  }

  function hex(c, d) {
    return (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c)) ? c : d;
  }

  function lookup(id) {
    var L = root.DDLiveries;
    var i, row;
    if (id && L && typeof L.byId === 'function') {
      row = L.byId(id);
      if (row && row.id === id) return row;
    }
    if (id && Array.isArray(L)) {
      for (i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i];
    }
    if (id && FALLBACK[id]) return FALLBACK[id];
    if (Array.isArray(L) && L.length && L[0]) return L[0];
    if (L && typeof L.byId === 'function') {
      row = L.byId(DEFAULT_ID);
      if (row) return row;
    }
    return FALLBACK[DEFAULT_ID];
  }

  function coloursOf(id) {
    var src = lookup(id) || FALLBACK[DEFAULT_ID];
    return {
      id: src.id || id || DEFAULT_ID,
      name: src.name || 'Car',
      body: hex(src.body, '#f6c433'),
      accent: hex(src.accent, '#1b1d24'),
      stripe: hex(src.stripe, '#fff6e0')
    };
  }

  function asId(v) {
    if (v && typeof v === 'object' && (typeof v.livery === 'string' || typeof v.driver === 'string')) return liveryFromSave(v);
    if (typeof v === 'string' && v) return v;
    return DEFAULT_ID;
  }

  function threeLib() {
    var T = root.THREE;
    if (!T || !T.Group || !T.BoxGeometry || !T.Mesh || !T.MeshToonMaterial) {
      throw new Error('DD.cars.build needs three.js r128 on window.THREE');
    }
    return T;
  }

  function assets(T) {
    if (cache) return cache;
    var cyl = new T.CylinderGeometry(1, 1, 1, 6);
    cyl.rotateZ(Math.PI / 2);
    var bytes = new Uint8Array([88, 88, 88, 255, 150, 150, 150, 255, 214, 214, 214, 255, 255, 255, 255, 255]);
    var grad = new T.DataTexture(bytes, 4, 1, T.RGBAFormat);
    grad.minFilter = T.NearestFilter;
    grad.magFilter = T.NearestFilter;
    grad.generateMipmaps = false;
    grad.needsUpdate = true;
    cache = {
      box: new T.BoxGeometry(1, 1, 1),
      cyl: cyl,
      disc: new T.CircleGeometry(1, 10),
      torus: new T.TorusGeometry(1, 0.18, 5, 8),
      flame: new T.ConeGeometry(0.18, 1.15, 5),
      grad: grad
    };
    return cache;
  }

  function toon(T, color, grad, extra) {
    var opt = { color: color, gradientMap: grad };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) opt[k] = extra[k];
    return new T.MeshToonMaterial(opt);
  }

  function piece(T, parent, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  function outline(T, mesh, mat) {
    var s = mesh.scale;
    var o = new T.Mesh(mesh.geometry, mat);
    o.scale.set(
      1 + 0.05 / Math.max(Math.abs(s.x), 0.08),
      1 + 0.05 / Math.max(Math.abs(s.y), 0.08),
      1 + 0.05 / Math.max(Math.abs(s.z), 0.08)
    );
    o.castShadow = false;
    mesh.add(o);
  }

  function panel(T, parent, geo, mat, ink, x, y, z, sx, sy, sz, rx, lined) {
    var m = piece(T, parent, geo, mat, x, y, z, sx, sy, sz, rx || 0, 0, 0);
    if (lined) outline(T, m, ink);
    return m;
  }

  function eachSide(fn) { fn(-1); fn(1); }

  function pickModel(id, opts) {
    var name = opts && opts.model;
    if (typeof name === 'string' && MODELS[name]) return name;
    var s = String(id || '');
    var h = 0;
    var i;
    for (i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * (i + 1)) % 997;
    return MODEL_NAMES[h % MODEL_NAMES.length];
  }

  function withModel(opts, model) {
    var o = { model: model };
    if (!opts || typeof opts === 'string') return o;
    for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k) && k !== 'model') o[k] = opts[k];
    return o;
  }

  function label(T, parent, text, y, bg, fg, w) {
    var doc = root.document;
    if (!doc || !doc.createElement || !T.CanvasTexture || !T.Sprite) return null;
    try {
      var c = doc.createElement('canvas');
      c.width = 256;
      c.height = 64;
      var cx = c.getContext('2d');
      if (!cx) return null;
      cx.font = '800 30px sans-serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      var tw = Math.min(240, cx.measureText(text).width + 28);
      cx.fillStyle = bg;
      cx.fillRect(128 - tw / 2, 10, tw, 44);
      cx.fillStyle = fg;
      cx.fillText(text, 128, 34);
      var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
      sp.scale.set(w, w / 4, 1);
      sp.position.y = y;
      parent.add(sp);
      return sp;
    } catch (err) {
      return null;
    }
  }

  function flag(T, parent, y) {
    var o = new T.Group();
    o.position.y = y;
    parent.add(o);
    return o;
  }

  function addWheel(T, G, body, mats, x, z, radius, width, front, wheels, pivots) {
    var pv = new T.Group();
    pv.position.set(x, radius, z);
    body.add(pv);
    var wh = new T.Group();
    pv.add(wh);
    piece(T, wh, G.cyl, mats.rubber, 0, 0, 0, width, radius, radius, 0, 0, 0);
    piece(T, wh, G.cyl, mats.accent, 0, 0, 0, width * 1.08, radius * 0.58, radius * 0.58, 0, 0, 0);
    piece(T, wh, G.box, mats.body, 0, 0, 0, width * 1.12, radius * 0.12, radius * 1.2, 0, 0, 0);
    piece(T, wh, G.box, mats.body, 0, 0, 0, width * 1.12, radius * 1.2, radius * 0.12, 0, 0, 0);
    piece(T, wh, G.cyl, mats.accent, 0, 0, 0, width * 1.16, radius * 0.18, radius * 0.18, 0, 0, 0);
    wheels.push({ g: wh, r: radius });
    if (front) pivots.push(pv);
  }

  function assemble(T, model, cols, opts) {
    var G = assets(T);
    var spec = MODELS[model];
    var g = new T.Group();
    var body = new T.Group();
    g.add(body);
    g.name = 'car';

    var mats = {
      body: toon(T, cols.body, G.grad),
      accent: toon(T, cols.accent, G.grad),
      stripe: toon(T, cols.stripe, G.grad),
      glass: toon(T, '#1a2333', G.grad),
      rubber: toon(T, '#14161c', G.grad),
      dark: toon(T, '#1b1d24', G.grad),
      ink: new T.MeshBasicMaterial({ color: '#15161a', side: T.BackSide }),
      lamp: new T.MeshBasicMaterial({ color: '#fff4d2' }),
      tail: new T.MeshBasicMaterial({ color: '#ff3b4e' }),
      flame: new T.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.95 }),
      shadow: new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.28, depthWrite: false })
    };

    var noseFront = spec.noseZ + spec.noseLen * 0.5;
    var tailBack = spec.deckZ - spec.deckLen * 0.5;
    var box = G.box;

    panel(T, body, box, mats.accent, mats.ink, 0, 0.28, 0.00, 1.50, 0.10, 3.50, 0, false);
    panel(T, body, box, mats.body, mats.ink, 0, 0.50, -0.05, 1.76, 0.36, 2.30, 0, true);
    panel(T, body, box, mats.body, mats.ink, 0, spec.noseY, spec.noseZ, 1.48, spec.noseH, spec.noseLen, spec.hoodPitch * 0.35, true);
    panel(T, body, box, mats.body, mats.ink, 0, spec.noseY + spec.noseH * 0.65, spec.noseZ - 0.02, 1.26, 0.07, spec.noseLen * 0.92, spec.hoodPitch, false);
    panel(T, body, box, mats.stripe, mats.ink, 0, spec.noseY + spec.noseH * 0.75, spec.noseZ, 0.10, 0.025, spec.noseLen * 0.78, spec.hoodPitch, false);
    panel(T, body, box, mats.body, mats.ink, 0, 0.66, spec.deckZ, 1.62, 0.22, spec.deckLen, 0, true);
    panel(T, body, box, mats.glass, mats.ink, 0, spec.roofY - spec.cabinH * 0.35, spec.cabinZ, 1.30, spec.cabinH, spec.cabinLen, 0, false);
    panel(T, body, box, mats.body, mats.ink, 0, spec.roofY, spec.cabinZ - 0.04, 1.20, 0.07, spec.cabinLen * 0.70, 0, true);
    panel(T, body, box, mats.glass, mats.ink, 0, spec.roofY - spec.cabinH * 0.42, spec.cabinZ + spec.cabinLen * 0.46, 1.18, spec.cabinH * 0.82, 0.05, -0.55, false);
    panel(T, body, box, mats.glass, mats.ink, 0, spec.roofY - spec.cabinH * 0.38, spec.cabinZ - spec.cabinLen * 0.46, 1.12, spec.cabinH * 0.68, 0.05, 0.42, false);
    panel(T, body, box, mats.accent, mats.ink, 0, spec.noseY, noseFront, 0.72, spec.noseH * 0.42, 0.05, 0, false);
    panel(T, body, box, mats.dark, mats.ink, 0, spec.noseY - spec.noseH * 0.08, noseFront - 0.02, 0.55, spec.noseH * 0.36, 0.06, 0, false);
    panel(T, body, box, mats.accent, mats.ink, 0, 0.20, noseFront - 0.08, 1.58, 0.045, 0.32, 0, false);
    panel(T, body, box, mats.dark, mats.ink, 0, 0.24, tailBack + 0.12, 1.15, 0.10, 0.36, 0, false);
    panel(T, body, box, mats.accent, mats.ink, 0, 0.78 + spec.wingRise, spec.wingZ, spec.wingW, 0.055, 0.28, 0, true);

    eachSide(function (s) {
      panel(T, body, box, mats.body, mats.ink, s * (0.78 + spec.haunch * 0.25), 0.58, spec.deckZ + 0.05, 0.40 + spec.haunch, 0.32, spec.deckLen * 0.82, 0, true);
      panel(T, body, box, mats.body, mats.ink, s * 0.96, 0.58, 1.22, 0.46, 0.28, 0.76, 0, false);
      panel(T, body, box, mats.stripe, mats.ink, s * 0.91, 0.52, 0.10, 0.035, 0.09, 1.70, 0, false);
      panel(T, body, box, mats.accent, mats.ink, s * 0.82, 0.26, 0.00, 0.10, 0.08, 2.55, 0, false);
      panel(T, body, box, mats.accent, mats.ink, s * 0.98, spec.roofY - spec.cabinH * 0.15, spec.cabinZ + spec.cabinLen * 0.32, 0.22, 0.07, 0.12, 0, false);
      panel(T, body, box, mats.glass, mats.ink, s * 0.67, spec.roofY - spec.cabinH * 0.32, spec.cabinZ, 0.045, spec.cabinH * 0.58, spec.cabinLen * 0.62, 0, false);
      panel(T, body, box, mats.lamp, mats.ink, s * 0.46, spec.noseY + spec.noseH * 0.12, noseFront + 0.01, 0.26, 0.07, 0.04, 0, false);
      panel(T, body, box, mats.tail, mats.ink, s * 0.52, 0.64, tailBack - 0.01, 0.30, 0.09, 0.04, 0, false);
      panel(T, body, box, mats.accent, mats.ink, s * 0.52, 0.78 + spec.wingRise * 0.45, spec.wingZ + 0.02, 0.05, spec.wingRise * 0.85, 0.06, 0, false);
      panel(T, body, box, mats.dark, mats.ink, s * 0.32, 0.36, tailBack - 0.06, 0.10, 0.10, 0.22, 0, false);
    });

    /* Seat and wheel only. The cabin stays empty. */
    panel(T, body, box, mats.dark, mats.ink, 0, 0.62, spec.cabinZ - 0.08, 0.62, 0.26, 0.42, 0.15, false);
    piece(T, body, G.torus, mats.dark, 0, spec.roofY - spec.cabinH * 0.95, spec.cabinZ + spec.cabinLen * 0.18, 0.22, 0.22, 0.22, -0.65, 0, 0);

    var wheels = [];
    var pivots = [];
    addWheel(T, G, body, mats,  1.02,  1.28, 0.50, 0.38, true, wheels, pivots);
    addWheel(T, G, body, mats, -1.02,  1.28, 0.50, 0.38, true, wheels, pivots);
    addWheel(T, G, body, mats,  1.08, -1.22, 0.56, 0.46, false, wheels, pivots);
    addWheel(T, G, body, mats, -1.08, -1.22, 0.56, 0.46, false, wheels, pivots);

    var flames = [];
    eachSide(function (s) {
      var f = new T.Mesh(G.flame, mats.flame);
      f.rotation.x = -Math.PI / 2 + 0.5;
      f.position.set(s * 0.32, 0.42, tailBack - 0.45);
      f.visible = false;
      f.castShadow = false;
      body.add(f);
      flames.push(f);
    });

    var blob = piece(T, g, G.disc, mats.shadow, 0, 0.03, 0, 1.35, 2.35, 1, -Math.PI / 2, 0, 0);
    blob.castShadow = false;

    var head = new T.Group();
    head.name = 'steer-target';
    head.position.set(0, spec.roofY - 0.08, spec.cabinZ);
    body.add(head);

    var tag = null;
    var shout = null;
    if (opts && opts.name) {
      var nm = String(opts.name);
      tag = label(T, g, nm, 4.6, 'rgba(23,25,30,.78)', '#f3efe2', 5.2) || flag(T, g, 4.6);
      shout = label(T, g, 'OBJECTION!', 6.1, '#f6c433', '#17191e', 9) || flag(T, g, 6.1);
      shout.visible = false;
    }

    g.userData.liveryId = cols.id;
    g.userData.model = model;

    function paint(id) {
      var next = coloursOf(asId(id));
      mats.body.color.set(next.body);
      mats.accent.color.set(next.accent);
      mats.stripe.color.set(next.stripe);
      cols = next;
      g.userData.liveryId = next.id;
      car.livery = next;
      return next;
    }

    function dispose() {
      var seen = [];
      g.traverse(function (o) {
        if (!o.material || typeof o.material.dispose !== 'function') return;
        if (seen.indexOf(o.material) >= 0) return;
        seen.push(o.material);
        o.material.dispose();
      });
    }

    var car = {
      g: g,
      body: body,
      wheels: wheels,
      pivots: pivots,
      flames: flames,
      tag: tag,
      shout: shout,
      head: head,
      model: model,
      livery: cols,
      driver: null,
      paint: paint,
      dispose: dispose
    };
    return car;
  }

  var BODY_MODEL = { coupe: 'coupe', hatch: 'gt', wedge: 'wedge' };

  function paintHex(id) {
    var C = root.DDCosmetics, i;
    if (!C || !Array.isArray(C.PAINTS)) return null;
    for (i = 0; i < C.PAINTS.length; i++) if (C.PAINTS[i].id === id && C.PAINTS[i].hex) return C.PAINTS[i].hex;
    return null;
  }

  function trailHex(id) {
    var C = root.DDCosmetics, i;
    if (!id || id === 'none' || !C || !Array.isArray(C.TRAILS)) return '';
    for (i = 0; i < C.TRAILS.length; i++) if (C.TRAILS[i].id === id) return C.TRAILS[i].hex || '';
    return '';
  }

  function coloursFromCosmetics(spec) {
    var body = hex(paintHex(spec.paint1), '#f6c433');
    var accent = hex(paintHex(spec.paint2), '#1b1d24');
    var stripe = spec.pattern === 'solid' ? body : accent;
    return { id: 'custom', name: spec.nickname || 'Counsel', body: body, accent: accent, stripe: stripe };
  }

  function decorate(car, spec) {
    var T = root.THREE, plate, canvas, ctx, tex, mesh, top, color;
    if (!T || !car || !car.g || !spec) return car;
    car.trail = trailHex(spec.trail);
    plate = String(spec.number == null ? '' : spec.number).replace(/\s/g, '').slice(0, 4);
    if (plate && T.CanvasTexture && root.document && root.document.createElement) {
      canvas = root.document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 64;
      ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#f3efe2';
        ctx.fillRect(0, 0, 128, 64);
        ctx.fillStyle = '#17191e';
        ctx.font = '700 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(plate, 64, 34);
        tex = new T.CanvasTexture(canvas);
        mesh = new T.Mesh(new T.PlaneGeometry(0.72, 0.36), new T.MeshBasicMaterial({ map: tex }));
        mesh.position.set(0, 0.72, 1.85);
        car.g.add(mesh);
      }
    }
    if (spec.topper && spec.topper !== 'none') {
      color = spec.topper === 'gavel' ? '#c4a574' : spec.topper === 'scales' ? '#d5dae4' : spec.topper === 'wig' ? '#f3efe2' : '#e2323d';
      top = new T.Mesh(new T.BoxGeometry(0.28, 0.36, 0.28), new T.MeshToonMaterial({ color: color }));
      top.position.set(0, 1.7, -0.15);
      car.g.add(top);
    }
    return car;
  }

  function build(liveryId, opts) {
    if (liveryId && typeof liveryId === 'object' && typeof liveryId.paint1 === 'string') {
      return decorate(assemble(threeLib(), BODY_MODEL[liveryId.body] || 'coupe', coloursFromCosmetics(liveryId), opts || {}), liveryId);
    }
    if (typeof opts === 'string') opts = { model: opts };
    var id = asId(liveryId);
    var model = pickModel(id, opts);
    return assemble(threeLib(), model, coloursOf(id), opts || {});
  }

  var DD = root.DD = root.DD || {};
  DD.cars = {
    kindToLivery: KIND_TO_LIVERY,
    liveryFromSave: liveryFromSave,
    defaultLiveryId: DEFAULT_ID,
    models: MODEL_NAMES,
    build: build,
    coupe: function (id, opts) { return build(id, withModel(opts, 'coupe')); },
    gt: function (id, opts) { return build(id, withModel(opts, 'gt')); },
    wedge: function (id, opts) { return build(id, withModel(opts, 'wedge')); }
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

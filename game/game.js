/* Docket Dash: 3D kart racer engine (three.js r128). Game rules live in the lower half; the world builder is first. */
(() => {
'use strict';
const T = window.THREE;
const D = window.BAR_DATA || {questions:[], facts:[], outline:{}, note:''};
const $ = s => document.querySelector(s);
const cv = $('#cv'), fx = $('#fx'), fxc = fx.getContext('2d');
const COARSE = window.matchMedia('(pointer:coarse)').matches;
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- tracks: one New York setting per subject ---------- */
const TRACKS = [
  {id:'civpro',    name:'Removal Raceway',        subject:'Civil Procedure',            place:'Courthouse square, midday', seed:11},
  {id:'conlaw',    name:'Commerce Clause Canyon', subject:'Constitutional Law',         place:'Midtown canyon, golden hour', seed:23},
  {id:'contracts', name:'Firm Offer Freeway',     subject:'Contracts',                  place:'Financial district, clear day', seed:37},
  {id:'crim',      name:'Miranda Mile',           subject:'Criminal Law and Procedure', place:'Downtown after midnight', seed:41},
  {id:'evidence',  name:'Hearsay Harbor',         subject:'Evidence',                   place:'The harbor at sunset', seed:53},
  {id:'property',  name:'Blackacre Bend',         subject:'Real Property',              place:'Brownstone blocks in autumn', seed:67},
  {id:'torts',     name:'Proximate Causeway',     subject:'Torts',                      place:'Under the elevated train', seed:79},
  {id:'ny',        name:'Empire Thruway',         subject:'New York distinctions',      place:'Neon avenue at night', seed:83},
  {id:'mixed',     name:'Grand Prix',             subject:'All subjects, interleaved',  place:'Five boroughs at dusk', seed:97}
];
const SUBJECT = Object.fromEntries(TRACKS.map(t => [t.id, t.subject]));
const TH = {
  civpro:   {top:'#1f7dff', hor:'#bfe9ff', sun:['#fff1d0', 1.0, [.5, .8, .3]],   hemi:['#e6f1ff', '#7d8f6a', .62],  ground:'grass', night:0,   pal:['#f4e4c4', '#f0cfa4', '#fbf1dc', '#e6c89a', '#f7b9a0'], kit:{court:.22, tower:.38, tree:.4}, h:[18, 55],  bloom:[.22, .92], accent:'#f6c433'},
  conlaw:   {top:'#2f4a8a', hor:'#ffb169', sun:['#ffc488', 1.1, [-.7, .32, .2]], hemi:['#ffd9b0', '#4a3a4a', .62], ground:'city',  night:.4,  pal:['#6d7791', '#8a7f8f', '#566079', '#a08b86', '#3f4a66'], kit:{tower:.86, tree:.14}, h:[70, 230], bloom:[.5, .78], accent:'#ff8a3d', spire:true, taxis:true, steam:true},
  contracts:{top:'#1a66d0', hor:'#c4e6ff', sun:['#ffffff', 1.1, [.4, .85, -.3]], hemi:['#e3f2ff', '#5a6a7a', .8],  ground:'city',  night:0,   pal:['#6fc0ff', '#a6dcff', '#4f9be8', '#e2f3ff', '#7fd6c8'], kit:{tower:.7, tree:.3}, h:[50, 190], bloom:[.25, .9], accent:'#22c1a4', taxis:true, steam:true},
  crim:     {top:'#04050d', hor:'#1a2346', sun:['#8fa8ff', .6, [.3, .7, -.4]],   hemi:['#5a68a8', '#1a1a2a', .95],  ground:'city',  night:1,   pal:['#1c2233', '#232a40', '#161b2a', '#2a2238'], kit:{tower:.72, lamp:.28}, h:[40, 170], bloom:[.6, .72], accent:'#ff3b4e', police:true, wet:true, taxis:true, steam:true, neon:true},
  evidence: {top:'#243c78', hor:'#ff9d6b', sun:['#ffb37a', 1.0, [-.8, .25, -.3]], hemi:['#ffc9a0', '#27506a', .68], ground:'water', night:.3,  pal:['#5a6684', '#776b80', '#49587a', '#8f7c7c'], kit:{boat:.55, lamp:.2, tree:.25}, h:[60, 200], bloom:[.55, .76], accent:'#ffd166', harbor:true},
  property: {top:'#4f93df', hor:'#f6e7c8', sun:['#ffe2b0', 1.0, [.6, .6, .4]],   hemi:['#fff1d6', '#6f7a4a', .62], ground:'grass', night:0,   pal:['#c2553a', '#d46f45', '#a84a36', '#e08a5a', '#e8a878'], kit:{brown:.55, tree:.45}, h:[12, 17],  bloom:[.22, .92], accent:'#e2532d', autumn:true},
  torts:    {top:'#2f86e6', hor:'#d2ecff', sun:['#fff6e0', 1.0, [.3, .85, .3]],  hemi:['#e9f4ff', '#6a6f66', .7],  ground:'city',  night:0,   pal:['#c9d2e0', '#ecd9b8', '#a9b8d0', '#f0c898', '#e8a090'], kit:{tower:.5, cone:.25, lamp:.1, tree:.15}, h:[25, 95],  bloom:[.2, .93], accent:'#ff7a1a', train:true, taxis:true, steam:true},
  ny:       {top:'#090720', hor:'#3a1f5a', sun:['#b9a8ff', .6, [-.3, .7, .4]],  hemi:['#7a66b8', '#1d1a2c', .95], ground:'city',  night:1,   pal:['#231d38', '#2c2444', '#1a1630', '#33284a'], kit:{tower:.78, lamp:.22}, h:[50, 210], bloom:[.7, .7], accent:'#ff4fd8', neon:true, spire:true, taxis:true, steam:true, wet:true},
  mixed:    {top:'#1a2c62', hor:'#ff8f6b', sun:['#ffb38a', .8, [.7, .3, -.3]],   hemi:['#ffc0a0', '#2a2a4a', .6],  ground:'city',  night:.75, pal:['#4a5270', '#5d5068', '#3a4260', '#6a5a5a', '#7a4a38'], kit:{tower:.55, tree:.15, court:.08, brown:.1, lamp:.12}, h:[30, 200], bloom:[.55, .74], accent:'#f6c433', spire:true, taxis:true, steam:true, neon:true, bridge:true}
};

/* ---------- saved progress (one browser only) ---------- */
const KEY = 'docketdash.v1';
let save = {q:{}, best:{}, mute:false};
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.q) save = Object.assign(save, s); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
save.tr = save.tr || {}; save.days = save.days || [];
/* spaced review: a rule is "held" only after a right first answer on a later day than it was first met */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), IVS = [1, 3, 7, 14, 30];
const isDue = r => !!r && (r.due === undefined || today() >= r.due);
const isHeld = q => { const r = save.q[q.id]; return !!(r && r.m >= 1 && !r.w); };
function schedule(r, ok) {
  const t = today();
  if (!ok) { r.w = true; r.iv = 0; r.due = t + 1; r.m = 0; }
  else if (r.due === undefined || t >= r.due) { if (r.last !== undefined && r.last < t) r.m = (r.m || 0) + 1; r.iv = r.w ? 1 : (IVS.find(v => v > (r.iv || 0)) || 30); r.due = t + r.iv; r.w = false; }
  r.last = t;
}

/* ---------- constants ---------- */
const HALF = 13, WALL = HALF + 1.6, LAPS = 3, GPL = 4, NS = 1400;
const CC = {50:{v:58, mph:60}, 100:{v:76, mph:80}, 150:{v:94, mph:100}};
let MAXS = 76, ACCEL = MAXS / 2.6, ccNow = 100;
const RB = {50:1.06, 100:1.09, 150:1.11};
function setCC(cc) { ccNow = CC[cc] ? +cc : 100; MAXS = CC[ccNow].v; ACCEL = MAXS / 2.6; }
const LANES = [-.62, 0, .62], UP = new T.Vector3(0, 1, 0);
const SLOTS = [{k:1.0, acc:.80}, {k:.985, acc:.70}, {k:.97, acc:.65}, {k:.955, acc:.55}, {k:.94, acc:.50}];
const RIVALS = [
  {name:'Res Ipsa Rita',      color:'#e2532d', kind:'raccoon',  k:1.0, acc:.80},
  {name:'Stare Decisis Stan', color:'#3d8bfd', kind:'squirrel', k:.985, acc:.70},
  {name:'Voir Dire Vera',     color:'#b56bff', kind:'pigeon',   k:.97, acc:.65},
  {name:'Habeas Hal',         color:'#19b3a6', kind:'bulldog',  k:.955, acc:.55},
  {name:'Estoppel Elle',      color:'#ff7ab0', kind:'cat',      k:.94, acc:.50}
];
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lerp = (a, b, p) => a + (b - a) * p, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const col = h => new T.Color(h);

/* ---------- renderer ---------- */
let renderer, scene, camera, composer = null, bloom = null, W = 1, H = 1;
try { renderer = new T.WebGLRenderer({canvas:cv, antialias:true, powerPreference:'high-performance'}); } catch (e) { renderer = null; }
if (!renderer) { $('#nogl').classList.remove('hidden'); return; }
renderer.shadowMap.enabled = !COARSE; renderer.shadowMap.type = T.PCFSoftShadowMap;
scene = new T.Scene();
camera = new T.PerspectiveCamera(62, 1, .5, 3200);
if (!COARSE && T.EffectComposer && T.UnrealBloomPass) {
  try {
    const gl2 = renderer.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget;
    const rt = gl2 ? new T.WebGLMultisampleRenderTarget(4, 4, {format:T.RGBAFormat}) : undefined;
    composer = new T.EffectComposer(renderer, rt);
    composer.addPass(new T.RenderPass(scene, camera));
    bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .5, .6, .8);
    composer.addPass(bloom);
  } catch (e) { composer = null; }
}
function resize() {
  const r = cv.getBoundingClientRect(); W = Math.max(320, r.width); H = Math.max(240, r.height);
  const dpr = Math.min(window.devicePixelRatio || 1, COARSE ? 1.5 : 2);
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
  if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); }
  camera.aspect = W / H; camera.updateProjectionMatrix();
  fx.width = Math.round(W * Math.min(dpr, 1.5)); fx.height = Math.round(H * Math.min(dpr, 1.5));
}
window.addEventListener('resize', resize);

/* ---------- geometry helpers ---------- */
const G = {
  box: new T.BoxGeometry(1, 1, 1).toNonIndexed(), cyl: new T.CylinderGeometry(1, 1, 1, 10).toNonIndexed(), cone: new T.ConeGeometry(1, 1, 8).toNonIndexed(),
  cone4: new T.ConeGeometry(1, 1, 4).toNonIndexed(), prism: new T.CylinderGeometry(1, 1, 1, 3).toNonIndexed(), ico: new T.IcosahedronGeometry(1, 0), sph: new T.SphereGeometry(1, 10, 8).toNonIndexed()
};
G.ks = new T.SphereGeometry(1, 22, 16); G.kc = new T.CylinderGeometry(1, 1, 1, 18); G.kcx = new T.CylinderGeometry(1, 1, 1, 14); G.kcx.rotateZ(Math.PI / 2);
G.kcone = new T.ConeGeometry(1, 1, 14); G.ktor = new T.TorusGeometry(1, .2, 10, 22); G.kbox = new T.BoxGeometry(1, 1, 1);
G.tire = new T.LatheGeometry([[.34, -.5], [.8, -.5], [.96, -.38], [1, -.2], [1, .2], [.96, .38], [.8, .5], [.34, .5]].map(p => new T.Vector2(p[0], p[1])), 22); G.tire.rotateZ(Math.PI / 2);
G.bagel = new T.TorusGeometry(.78, .36, 10, 20); G.arch = new T.TorusGeometry(WALL + 2.4, 1.25, 10, 30, Math.PI).toNonIndexed();
const gradT = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 238, 238, 238, 255, 255, 255, 255, 255]), 4, 1, T.RGBAFormat); gradT.minFilter = gradT.magFilter = T.NearestFilter; gradT.needsUpdate = true;
const toon = (color, o) => new T.MeshToonMaterial(Object.assign({color, gradientMap:gradT}, o || {}));
const inkM = new T.MeshBasicMaterial({color:'#15161a', side:T.BackSide});
const _v = new T.Vector3(), _m = new T.Matrix4(), _m2 = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _n = new T.Matrix3(), _c = new T.Color();
class Merger {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  geo(g, base, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) {
    _m2.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)); _m.multiplyMatrices(base, _m2); _n.getNormalMatrix(_m);
    const P = g.attributes.position, N = g.attributes.normal; _c.set(color);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.u.push(0, 0); this.c.push(_c.r, _c.g, _c.b);
    }
  }
  box(b, w, h, d, x, y, z, color, ry = 0) { this.geo(G.box, b, x, y + h / 2, z, w, h, d, color, 0, ry, 0); }
  cyl(b, r, h, x, y, z, color) { this.geo(G.cyl, b, x, y + h / 2, z, r, h, r, color); }
  quad(base, pts, n, uvs, color) {
    _c.set(color); _n.getNormalMatrix(base); const nn = new T.Vector3(n[0], n[1], n[2]).applyMatrix3(_n).normalize();
    for (const i of [0, 1, 2, 0, 2, 3]) { _v.set(pts[i][0], pts[i][1], pts[i][2]).applyMatrix4(base); this.p.push(_v.x, _v.y, _v.z); this.n.push(nn.x, nn.y, nn.z); this.u.push(uvs[i][0], uvs[i][1]); this.c.push(_c.r, _c.g, _c.b); }
  }
  /* a building: four window walls and a roof; uvs tile the shared window texture every 4 units */
  bld(base, w, h, d, x, z, y0, color, r) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y0 + h, U = 21, ou = Math.floor(r() * 8) / 8, ov = Math.floor(r() * 8) / 8;
    const side = (ax, az, bx, bz, n, len) => this.quad(base, [[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], n, [[ou, ov], [ou + len / U, ov], [ou + len / U, ov + h / U], [ou, ov + h / U]], color);
    side(x0, z1, x1, z1, [0, 0, 1], w); side(x1, z1, x1, z0, [1, 0, 0], d); side(x1, z0, x0, z0, [0, 0, -1], w); side(x0, z0, x0, z1, [-1, 0, 0], d);
    this.quad(base, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], [[.004, .004], [.004, .004], [.004, .004], [.004, .004]], color);
  }
  mesh(mat) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    return new T.Mesh(g, mat);
  }
}
function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; } t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
}

/* ---------- the path: a hand-drawn loop per track, with hills, jump ramps and a tunnel ---------- */
const LAY = {
  civpro:   {pts:[[-200,-280],[0,-280],[250,-280],[430,-240],[500,-100],[480,60],[380,140],[300,240],[140,290],[0,250],[-120,180],[-260,240],[-420,270],[-520,150],[-500,-40],[-430,-200],[-330,-270]], hills:[[.5,.1,9]], jumps:[.25,.68], tunnel:null},
  conlaw:   {pts:[[-350,-280],[-50,-290],[250,-280],[450,-220],[530,-90],[480,50],[340,110],[180,90],[60,150],[40,270],[-80,320],[-200,260],[-240,130],[-340,50],[-480,60],[-550,-60],[-520,-200],[-450,-260]], hills:[[.3,.09,12],[.74,.08,8]], jumps:[.45,.9], tunnel:[.56,.64]},
  contracts:{pts:[[-300,-260],[0,-270],[280,-260],[460,-190],[520,-40],[470,110],[330,190],[200,150],[120,60],[0,40],[-110,100],[-140,210],[-260,290],[-420,270],[-520,160],[-540,-40],[-480,-200]], hills:[[.64,.1,10]], jumps:[.22,.86], tunnel:[.4,.48]},
  crim:     {pts:[[-450,-250],[-150,-250],[150,-250],[420,-250],[520,-170],[500,-50],[400,10],[280,-40],[160,-60],[80,20],[130,130],[260,180],[300,270],[200,330],[0,300],[-150,220],[-300,260],[-450,240],[-530,120],[-520,-80],[-510,-190]], hills:[[.8,.08,7]], jumps:[.24,.68], tunnel:[.42,.52]},
  evidence: {pts:[[-250,-290],[50,-300],[330,-260],[500,-140],[520,40],[420,190],[230,250],[80,180],[-40,90],[-180,110],[-270,220],[-420,270],[-530,170],[-540,-20],[-470,-190],[-380,-260]], hills:[[.45,.13,16]], jumps:[.22,.9], tunnel:null},
  property: {pts:[[-300,-300],[0,-300],[300,-300],[450,-260],[500,-180],[450,-100],[300,-60],[0,-60],[-150,-45],[-225,30],[-150,105],[0,120],[300,125],[440,170],[480,240],[420,305],[250,325],[-100,325],[-380,300],[-500,200],[-520,0],[-500,-180],[-420,-270]], hills:[[.27,.06,7],[.5,.06,7],[.73,.06,7]], jumps:[.9], tunnel:null},
  torts:    {pts:[[-400,-300],[-100,-300],[200,-300],[430,-280],[520,-180],[500,-50],[390,10],[230,0],[110,40],[70,150],[90,270],[0,340],[-150,330],[-330,330],[-480,290],[-540,170],[-530,-30],[-520,-200],[-480,-280]], hills:[[.35,.09,10]], jumps:[.2,.5,.88], tunnel:[.62,.7]},
  ny:       {pts:[[-200,-300],[100,-300],[380,-290],[510,-200],[500,-60],[380,0],[220,-70],[90,-110],[-20,-40],[-10,80],[120,150],[300,140],[450,190],[490,280],[400,345],[200,330],[-50,300],[-300,330],[-470,270],[-540,130],[-520,-60],[-460,-220],[-360,-290]], hills:[[.28,.08,9],[.68,.1,13]], jumps:[.43,.92], tunnel:[.5,.58]},
  mixed:    {pts:[[-300,-310],[0,-310],[260,-300],[430,-240],[500,-120],[440,-10],[300,10],[180,-60],[60,-120],[-70,-90],[-110,20],[-20,110],[140,130],[300,160],[430,230],[420,330],[280,360],[60,330],[-150,280],[-330,320],[-480,270],[-550,130],[-540,-80],[-490,-230],[-400,-300]], hills:[[.33,.08,11],[.72,.09,14]], jumps:[.24,.48,.9], tunnel:[.56,.64]}
};
const S = {len:1, ds:1, P:[], Tn:[], R:[], K:[], minX:0, maxX:0, minZ:0, maxZ:0, jumps:[], tunnel:null};
function buildPath(t) {
  const L = LAY[t.id] || LAY.mixed, raw0 = L.pts, cps = []; for (let i = 0; i < raw0.length; i++) { const a = raw0[i], b = raw0[(i + 1) % raw0.length]; cps.push(new T.Vector3(a[0] * .75 + b[0] * .25, 0, a[1] * .75 + b[1] * .25), new T.Vector3(a[0] * .25 + b[0] * .75, 0, a[1] * .25 + b[1] * .75)); }
  let curve = new T.CatmullRomCurve3(cps, true, 'centripetal'); const sc = 3300 / curve.getLength(); cps.forEach(p => p.multiplyScalar(sc));
  curve = new T.CatmullRomCurve3(cps, true, 'centripetal'); const pts = curve.getSpacedPoints(NS); pts.pop();
  pts.forEach((p, i) => { const f = i / NS; let y = 0; for (const [c, w, h] of L.hills) { let df = Math.abs(f - c); df = Math.min(df, 1 - df); if (df < w) { const u = Math.cos(df / w * Math.PI / 2); y += h * u * u; } } p.y = y; });
  S.P = pts; S.len = curve.getLength(); S.ds = S.len / NS; S.Tn = []; S.R = []; S.K = [];
  for (let i = 0; i < NS; i++) { const t = pts[(i + 1) % NS].clone().sub(pts[(i + NS - 1) % NS]).normalize(); S.Tn.push(t); S.R.push(new T.Vector3().crossVectors(t, UP).normalize()); }
  const raw = []; for (let i = 0; i < NS; i++) { const a0 = S.Tn[(i + NS - 3) % NS], a1 = S.Tn[(i + 3) % NS]; raw.push((a0.x * a1.z - a0.z * a1.x) / (6 * S.ds)); }
  for (let i = 0; i < NS; i++) { let s = 0; for (let j = -6; j <= 6; j++) s += raw[(i + j + NS) % NS]; S.K.push(s / 13); }
  S.minX = Math.min(...pts.map(p => p.x)); S.maxX = Math.max(...pts.map(p => p.x)); S.minZ = Math.min(...pts.map(p => p.z)); S.maxZ = Math.max(...pts.map(p => p.z));
  S.tunnel = L.tunnel ? [L.tunnel[0] * S.len, L.tunnel[1] * S.len] : null;
  const kAt = s => S.K[Math.floor(((s % S.len) + S.len) % S.len / S.ds) % NS];
  S.jumps = L.jumps.map(f => { let best = f * S.len, bk = 1e9; for (let o = -.025; o <= .025; o += .0025) { const c = (f + o) * S.len; let kk = 0; for (let j = -2; j <= 6; j++) kk += Math.abs(kAt(c + j * 10)); if (inTun(c - 20) || inTun(c + 70)) kk += 1; if (kk < bk) { bk = kk; best = c; } } return best; });
}
const inTun = s => { if (!S.tunnel) return false; const m = ((s % S.len) + S.len) % S.len; return m > S.tunnel[0] && m < S.tunnel[1]; };
const AIR = .95, JLEN = 62, HOP = .16, GFORCE = .0095;
const jumpLift = z => { const m = ((z % S.len) + S.len) % S.len; for (const j of S.jumps) { const ds = m - j; if (ds > 0 && ds < JLEN) return Math.sin(ds / JLEN * Math.PI) * 4.2; } return 0; };
/* frame at distance s along the loop: position, tangent, right, curvature (positive = bends right) */
function frame(s, o) {
  const f = ((s % S.len) + S.len) % S.len / S.ds, i = Math.floor(f) % NS, j = (i + 1) % NS, t = f - Math.floor(f);
  o.p.lerpVectors(S.P[i], S.P[j], t); o.t.lerpVectors(S.Tn[i], S.Tn[j], t).normalize(); o.r.lerpVectors(S.R[i], S.R[j], t).normalize(); o.k = lerp(S.K[i], S.K[j], t);
  return o;
}
const mkF = () => ({p:new T.Vector3(), t:new T.Vector3(), r:new T.Vector3(), k:0});
const F0 = mkF(), F1 = mkF(), F2 = mkF();
const edge = (j, off, h) => new T.Vector3().copy(S.P[j]).addScaledVector(S.R[j], off).setY(S.P[j].y + h);
function distToTrack(x, z) { let m = 1e9; for (let i = 0; i < NS; i += 7) { const p = S.P[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) m = d; } return Math.sqrt(m); }
function ribbon(fa, fb, vs, mat) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NS; i++) { const j = i % NS, a = fa(j), b = fb(j); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); uv.push(0, i * S.ds / vs, 1, i * S.ds / vs); if (i < NS) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new T.Mesh(g, mat);
}

/* ---------- particles (steam, sparks, dust, confetti) ---------- */
const PN = 700, pp = {pos:new Float32Array(PN * 3), col:new Float32Array(PN * 4), size:new Float32Array(PN), vel:new Float32Array(PN * 3), life:new Float32Array(PN), max:new Float32Array(PN), grow:new Float32Array(PN), grav:new Float32Array(PN), a:new Float32Array(PN), next:0};
const pGeo = new T.BufferGeometry();
pGeo.setAttribute('position', new T.BufferAttribute(pp.pos, 3)); pGeo.setAttribute('col', new T.BufferAttribute(pp.col, 4)); pGeo.setAttribute('size', new T.BufferAttribute(pp.size, 1));
const pMat = new T.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{scale:{value:600}},
  vertexShader:'attribute vec4 col; attribute float size; varying vec4 vc; uniform float scale; void main(){ vc=col; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*scale/max(.1,-mv.z); gl_Position=projectionMatrix*mv; }',
  fragmentShader:'varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vc.rgb, vc.a*smoothstep(.5,.12,d)); }'});
const pts3 = new T.Points(pGeo, pMat); pts3.frustumCulled = false; pts3.renderOrder = 5;
function emit(p, vx, vy, vz, color, size, life, grav = 0, grow = 0, alpha = 1) {
  const i = pp.next; pp.next = (i + 1) % PN; _c.set(color);
  pp.pos[i * 3] = p.x; pp.pos[i * 3 + 1] = p.y; pp.pos[i * 3 + 2] = p.z; pp.vel[i * 3] = vx; pp.vel[i * 3 + 1] = vy; pp.vel[i * 3 + 2] = vz;
  pp.col[i * 4] = _c.r; pp.col[i * 4 + 1] = _c.g; pp.col[i * 4 + 2] = _c.b; pp.col[i * 4 + 3] = alpha; pp.a[i] = alpha;
  pp.size[i] = size; pp.life[i] = pp.max[i] = life; pp.grav[i] = grav; pp.grow[i] = grow;
}
function stepParticles(dt) {
  for (let i = 0; i < PN; i++) {
    if (pp.life[i] <= 0) continue;
    pp.life[i] -= dt; if (pp.life[i] <= 0) { pp.size[i] = 0; pp.col[i * 4 + 3] = 0; continue; }
    pp.vel[i * 3 + 1] -= pp.grav[i] * dt; pp.pos[i * 3] += pp.vel[i * 3] * dt; pp.pos[i * 3 + 1] += pp.vel[i * 3 + 1] * dt; pp.pos[i * 3 + 2] += pp.vel[i * 3 + 2] * dt;
    pp.size[i] += pp.grow[i] * dt; pp.col[i * 4 + 3] = pp.a[i] * Math.min(1, pp.life[i] / pp.max[i] * 2);
  }
  pGeo.attributes.position.needsUpdate = pGeo.attributes.col.needsUpdate = pGeo.attributes.size.needsUpdate = true;
}

/* ---------- karts ---------- */
const CAST = {
  owl:     {head:'#9a6a44', eye:'#fff6e0'}, raccoon: {head:'#9a9da8', eye:'#ffffff'}, squirrel:{head:'#e07f2e', eye:'#ffffff'},
  pigeon:  {head:'#8f9bb8', eye:'#ffb347'}, bulldog: {head:'#e0bb8e', eye:'#ffffff'}, cat:     {head:'#f39a3c', eye:'#d8ff8a'}
};
function buildKart(color, kind, name) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const ink = !COARSE;
  const add = (geo, m, x, y, z, sx, sy, sz, parent, line) => { const me = new T.Mesh(geo, m); me.position.set(x, y, z); me.scale.set(sx, sy, sz); me.castShadow = true; (parent || body).add(me); if (line && ink) { const o = new T.Mesh(geo, inkM); o.scale.set(1 + .075 / sx, 1 + .075 / sy, 1 + .075 / sz); me.add(o); } return me; };
  const paint = toon(color), dark = toon('#262931'), chrome = toon('#d5dae4'), cream = toon('#fff6e0'), tire = toon('#1c1d22');
  /* rounded pod body */
  add(G.ks, paint, 0, .8, -.1, 1.22, .52, 2.15, body, true); add(G.ks, paint, 0, .74, 1.8, .88, .44, 1.0, body, true);
  add(G.ks, cream, 0, .9, .7, .34, .46, 1.75); add(G.kc, cream, 0, 1.17, 1.75, .4, .05, .4);
  add(G.kcx, chrome, 0, .52, 2.78, 2.3, .17, .17, body, true); add(G.kcx, dark, 0, .62, -2.25, 2.6, .19, .19, body, true);
  for (const s of [-1, 1]) { add(G.ks, paint, s * 1.18, .64, -.15, .44, .4, 1.15, body, true); const e = add(G.kc, chrome, s * .5, 1.5, -2.0, .17, 1.1, .17, body, true); e.rotation.x = -.95; }
  const seatM = toon(new T.Color(color).multiplyScalar(.6)); add(G.ks, seatM, 0, 1.3, -1.1, .74, .62, .3, body, true); add(G.kc, dark, 0, .95, -1.75, .5, .6, .5, body, true); add(G.kbox, paint, 0, 2.0, -2.35, 2.5, .12, .7, body, true); for (const s2 of [-1, 1]) add(G.kbox, paint, s2 * 1.05, 1.5, -2.3, .12, 1.0, .5, body);
  const sw = add(G.ktor, dark, 0, 1.62, .5, .36, .36, .36); sw.rotation.x = -.6; const col = add(G.kc, dark, 0, 1.35, .72, .06, .7, .06); col.rotation.x = .95;
  const wheels = [], pivots = [];
  for (const [x, z, r, w, front] of [[1.32, 1.45, .64, .62, 1], [-1.32, 1.45, .64, .62, 1], [1.45, -1.38, .82, .86, 0], [-1.45, -1.38, .82, .86, 0]]) {
    const pv = new T.Group(); pv.position.set(x, r, z); body.add(pv); const wh = new T.Group(); pv.add(wh);
    add(G.tire, tire, 0, 0, 0, w, r, r, wh, true); add(G.kcx, paint, 0, 0, 0, w * 1.04, r * .46, r * .46, wh); add(G.kcx, cream, 0, 0, 0, w * 1.08, r * .2, r * .2, wh);
    add(G.kbox, cream, Math.sign(x) * w * .53, 0, 0, .03, r * .8, .13, wh);
    wheels.push({g:wh, r}); if (front) pivots.push(pv);
  }
  /* the driver: a New York animal with a big head */
  const c = CAST[kind], fur = toon(c.head), furD = toon(new T.Color(c.head).multiplyScalar(.62)), white = toon('#ffffff'), black = toon('#111216'), pink = toon('#ff9db0');
  const driver = new T.Group(); driver.position.set(0, 1.05, -.4); body.add(driver);
  add(G.ks, paint, 0, .55, 0, .62, .72, .52, driver, true);
  for (const s of [-1, 1]) { const arm = add(G.kc, fur, s * .58, .82, .48, .15, .95, .15, driver); arm.rotation.x = 1.15; arm.rotation.z = s * .25; add(G.ks, fur, s * .42, .62, .92, .2, .2, .2, driver); }
  const head = new T.Group(); head.position.set(0, 1.72, .02); driver.add(head);
  const H = (geo, m, x, y, z, sx, sy, sz, line) => add(geo, m, x, y, z, sx, sy, sz, head, line);
  H(G.ks, fur, 0, 0, 0, kind === 'bulldog' ? .92 : .8, .78, .78, true);
  const eyeM = toon(c.eye);
  for (const s of [-1, 1]) { H(G.ks, eyeM, s * .3, .12, .62, .23, .25, .16); H(G.ks, black, s * .3, .12, .75, .11, .13, .08); H(G.ks, white, s * .26, .18, .81, .04, .04, .03); }
  const tail = (pts, mats) => pts.forEach((p, i) => add(G.ks, mats[i % mats.length], p[0], p[1], p[2], p[3], p[3], p[3], driver, i === pts.length - 1));
  if (kind === 'owl') { for (const s of [-1, 1]) { H(G.ks, cream, s * .3, .1, .5, .36, .36, .2); const t = H(G.kcone, furD, s * .48, .72, .05, .18, .5, .18, true); t.rotation.z = -s * .45; } const b = H(G.kcone, toon('#ff9d2e'), 0, -.1, .82, .12, .34, .12); b.rotation.x = Math.PI / 2; H(G.kc, black, 0, .74, 0, .7, .09, .7); H(G.kbox, black, 0, .84, 0, 1.45, .09, 1.45, true); H(G.ks, toon('#f6c433'), 0, .9, 0, .12, .08, .12); const tas = new T.Group(); tas.position.set(-.55, .84, -.6); head.add(tas); add(G.kc, toon('#f6c433'), 0, -.3, 0, .04, .6, .04, tas); add(G.ks, toon('#f6c433'), 0, -.66, 0, .12, .2, .12, tas); g.userData.tassel = tas; for (const s of [-1, 1]) H(G.ks, furD, s * .34, -.05, -.62, .24, .3, .14); H(G.ks, cream, 0, -.3, -.66, .2, .16, .1); }
  if (kind === 'raccoon') { for (const s of [-1, 1]) { H(G.ks, black, s * .32, .12, .55, .34, .25, .2); H(G.ks, fur, s * .52, .68, 0, .26, .26, .16, true); H(G.ks, white, s * .52, .68, .08, .14, .14, .1); } H(G.ks, cream, 0, -.2, .62, .34, .26, .32); H(G.ks, black, 0, -.12, .93, .1, .08, .08); tail([[0, .7, -.95, .34], [0, 1.05, -1.3, .38], [0, 1.5, -1.5, .36], [0, 1.95, -1.45, .32], [0, 2.3, -1.25, .24]], [fur, black]); }
  if (kind === 'squirrel') { for (const s of [-1, 1]) { const e = H(G.kcone, fur, s * .42, .78, 0, .16, .4, .16, true); e.rotation.z = -s * .2; H(G.ks, cream, s * .36, -.22, .5, .3, .28, .28); } H(G.ks, black, 0, -.05, .8, .09, .07, .07); H(G.kbox, white, 0, -.32, .74, .16, .16, .05); tail([[0, .8, -1.0, .46], [0, 1.5, -1.4, .62], [0, 2.35, -1.3, .56], [0, 2.85, -.85, .4]], [fur]); }
  if (kind === 'pigeon') { const b = H(G.kcone, toon('#f0b0a8'), 0, -.08, .86, .13, .42, .13); b.rotation.x = Math.PI / 2; H(G.ks, white, 0, .06, .74, .12, .08, .08); const ring = add(G.ktor, toon('#3fd6a0'), 0, 1.18, .02, .46, .46, .5, driver); ring.rotation.x = Math.PI / 2; const ring2 = add(G.ktor, toon('#b06cff'), 0, 1.06, .02, .5, .5, .5, driver); ring2.rotation.x = Math.PI / 2; for (const s of [-1, 0, 1]) { const f = add(G.ks, furD, s * .3, .55, -.75, .16, .1, .6, driver); f.rotation.x = .5; f.rotation.y = s * .3; } }
  if (kind === 'bulldog') { for (const s of [-1, 1]) { H(G.ks, cream, s * .3, -.34, .55, .36, .32, .3); const e = H(G.ks, furD, s * .86, .3, 0, .16, .4, .28, true); e.rotation.z = s * .3; } H(G.ks, black, 0, -.1, .84, .13, .1, .09); H(G.kbox, white, .18, -.52, .72, .09, .13, .05); H(G.kbox, white, -.18, -.52, .72, .09, .13, .05); const collar = add(G.ktor, toon('#e2323d'), 0, 1.02, .02, .5, .5, .7, driver); collar.rotation.x = Math.PI / 2; }
  if (kind === 'cat') { for (const s of [-1, 1]) { const e = H(G.kcone, fur, s * .46, .78, 0, .26, .5, .2, true); e.rotation.z = -s * .25; const i2 = H(G.kcone, pink, s * .46, .74, .06, .14, .3, .1); i2.rotation.z = -s * .25; H(G.ks, white, s * .17, -.2, .66, .21, .18, .18); } H(G.ks, pink, 0, -.08, .84, .07, .06, .06); for (let i = 0; i < 3; i++) H(G.kbox, furD, 0, .5 - i * .0, -.1 - i * .25, .5, .08, .1); tail([[0, .75, -.95, .2], [0, 1.15, -1.2, .2], [0, 1.6, -1.3, .2], [0, 2.05, -1.2, .2], [0, 2.4, -.98, .22]], [fur, fur, fur, fur, cream]); }
  const plateT = tex(128, 64, (cx) => { cx.fillStyle = '#f3efe2'; cx.fillRect(0, 0, 128, 64); cx.strokeStyle = '#17191e'; cx.lineWidth = 6; cx.strokeRect(3, 3, 122, 58); cx.fillStyle = '#17191e'; cx.font = '400 34px Bungee, Arial Black, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(name ? String((name.length * 7) % 90 + 10) : 'ESQ', 64, 35); });
  const plate = new T.Mesh(new T.PlaneGeometry(1.25, .62), new T.MeshBasicMaterial({map:plateT})); plate.position.set(0, .98, -2.42); plate.rotation.y = Math.PI; body.add(plate);
  const scarf = new T.Group(); scarf.position.set(0, 1.25, -.3); driver.add(scarf); for (let i = 0; i < 3; i++) add(G.kbox, toon(i % 2 ? '#ffffff' : '#e2323d'), 0, .05 * i, -.35 - i * .42, .34, .07, .44, scarf); add(G.ktor, toon('#e2323d'), 0, 0, .3, .5, .5, .6, scarf).rotation.x = Math.PI / 2; g.userData.scarf = scarf;
  const flames = [];
  for (const s of [-1, 1]) { const f = new T.Mesh(new T.ConeGeometry(.3, 2.0, 10), new T.MeshBasicMaterial({color:'#ffd166', transparent:true, opacity:.95})); f.rotation.x = -Math.PI / 2 - .6; f.position.set(s * .5, 2.2, -3.1); f.visible = false; body.add(f); flames.push(f); }
  const blob = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({color:'#000', transparent:true, opacity:.3, depthWrite:false})); blob.rotation.x = -Math.PI / 2; blob.scale.set(2.1, 2.9, 1); blob.position.y = .07; g.add(blob);
  let tag = null, shout = null;
  const sprite = (text, bg, fg, w) => { const t = tex(256, 64, (cx) => { cx.font = '800 30px Overpass, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const tw = cx.measureText(text).width + 28; cx.fillStyle = bg; cx.fillRect(128 - tw / 2, 10, tw, 44); cx.fillStyle = fg; cx.fillText(text, 128, 34); }); const sp = new T.Sprite(new T.SpriteMaterial({map:t, transparent:true, depthWrite:false})); sp.scale.set(w, w / 4, 1); g.add(sp); return sp; };
  if (name) { tag = sprite(name, 'rgba(23,25,30,.78)', '#f3efe2', 5.2); tag.position.y = 5.2; shout = sprite('OBJECTION!', '#f6c433', '#17191e', 9); shout.position.y = 6.6; shout.visible = false; }
  return {g, body, wheels, pivots, flames, tag, shout, head};
}
function placeKart(k, s, d, yaw, roll, lift) {
  frame(s, F0);
  const f = _v.copy(F0.t).multiplyScalar(Math.cos(yaw)).addScaledVector(F0.r, Math.sin(yaw)).normalize();
  const fw = new T.Vector3().copy(f), up = new T.Vector3().crossVectors(F0.r, F0.t).normalize(), left = new T.Vector3().crossVectors(up, fw).normalize();
  _m.makeBasis(left, up, fw); k.g.quaternion.setFromRotationMatrix(_m);
  k.g.position.copy(F0.p).addScaledVector(F0.r, d * HALF).addScaledVector(up, .1 + (lift || 0));
  k.body.rotation.z = roll || 0;
}

/* ---------- world ---------- */
let world = null, track = TRACKS[8], th = TH.mixed, live = {};
function disposeWorld() {
  if (!world) return;
  world.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry) && o.geometry !== pGeo) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (m === pMat) return; for (const k of ['map', 'emissiveMap']) if (m[k]) m[k].dispose(); m.dispose(); }); });
  scene.remove(world);
}
function buildWorld(t) {
  disposeWorld();
  track = t; th = TH[t.id]; world = new T.Group(); scene.add(world); live = {boxes:[], pads:[], blink:[], clouds:[], steam:[], lights:[], bagels:[], train:null, blimp:null, padTex:null, water:null, karts:[]};
  const r = rng(t.seed * 7 + 3), night = th.night;
  buildPath(t);
  scene.fog = new T.Fog(th.hor, 140, night > .9 ? 1100 : 1500);
  if (bloom) { bloom.strength = night > .2 ? th.bloom[0] * .55 : .08; bloom.threshold = Math.min(.94, th.bloom[1] + .14); bloom.radius = .4; }

  /* sky dome, sun or moon, stars, clouds */
  const sunDir = new T.Vector3(...th.sun[2]).normalize();
  const sky = new T.Mesh(new T.SphereGeometry(2600, 32, 16), new T.ShaderMaterial({side:T.BackSide, fog:false, depthWrite:false, uniforms:{top:{value:col(th.top)}, hor:{value:col(th.hor)}, sun:{value:sunDir}, sc:{value:col(th.sun[0])}, glow:{value:night > .9 ? .25 : .7}},
    vertexShader:'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying vec3 d; uniform vec3 top; uniform vec3 hor; uniform vec3 sun; uniform vec3 sc; uniform float glow; void main(){ float h=pow(clamp(d.y,0.,1.),.55); vec3 c=mix(hor,top,h); float s=max(dot(normalize(d),sun),0.); c+=sc*glow*(pow(s,12.)*.35+pow(s,600.)*3.); gl_FragColor=vec4(c,1.); }'}));
  world.add(sky); live.sky = sky;
  if (night > .6) {
    const sp = []; for (let i = 0; i < 700; i++) { const a = r() * 6.28, e = .08 + r() * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 2400, Math.sin(e) * 2400, Math.sin(a) * Math.cos(e) * 2400); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    const st = new T.Points(sg, new T.PointsMaterial({color:'#ffffff', size:2.2, sizeAttenuation:false, fog:false, transparent:true, opacity:.85})); world.add(st); live.stars = st;
  } else {
    const cm = new T.MeshBasicMaterial({color:night > .2 ? '#ffc9a8' : '#ffffff', transparent:true, opacity:.9, fog:false});
    for (let i = 0; i < 14; i++) { const c = new T.Group(); for (let j = 0; j < 4; j++) { const b = new T.Mesh(G.sph, cm); b.position.set((j - 1.5) * 38 + r() * 14, r() * 10, r() * 20); b.scale.set(34 + r() * 26, 13 + r() * 8, 24 + r() * 14); c.add(b); } c.position.set((r() - .5) * 3200, 300 + r() * 200, (r() - .5) * 3200); world.add(c); live.clouds.push(c); }
  }

  /* light */
  world.add(new T.HemisphereLight(th.hemi[0], th.hemi[1], th.hemi[2] * (night > .6 ? .9 : .78)));
  const sun = new T.DirectionalLight(th.sun[0], th.sun[1] * (night > .6 ? 1 : .82)); sun.castShadow = renderer.shadowMap.enabled;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 500; sun.shadow.bias = -.0006;
  world.add(sun, sun.target); live.sun = sun; live.sunDir = sunDir;
  const fill = new T.DirectionalLight('#ffffff', night > .6 ? .26 : .16); world.add(fill, fill.target); live.fill = fill;
  if (night > .6) { const hl = new T.SpotLight('#fff2cc', .9, 85, .5, .7, 1.2); world.add(hl, hl.target); live.head = hl; }

  /* ground */
  let gm;
  if (th.ground === 'water') {
    const wt = tex(256, 256, (c, w, h) => { c.fillStyle = '#2d6f8f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(255,' + (190 + Math.random() * 60 | 0) + ',150,' + (.05 + Math.random() * .2) + ')'; c.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 1.5); } }, true); wt.repeat.set(60, 60);
    gm = new T.MeshPhongMaterial({map:wt, color:'#9fd3e6', specular:'#ffd9b0', shininess:90}); live.water = wt;
  } else if (th.ground === 'grass') {
    const gt = tex(128, 128, (c, w, h) => { c.fillStyle = th.autumn ? '#5f7436' : '#3d7038'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,255,200,.07)' : 'rgba(0,40,0,.1)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, true); gt.repeat.set(160, 160);
    gm = new T.MeshStandardMaterial({map:gt, roughness:1});
  } else {
    const ct = tex(256, 256, (c, w, h) => { c.fillStyle = night > .6 ? '#15171d' : '#4a4d55'; c.fillRect(0, 0, w, h); c.fillStyle = night > .6 ? '#22252d' : '#6a6d75'; c.fillRect(28, 28, w - 56, h - 56); c.fillStyle = night > .6 ? '#1b1e25' : '#5c5f67'; c.fillRect(36, 36, w - 72, h - 72); c.strokeStyle = 'rgba(246,196,51,.35)'; c.setLineDash([10, 10]); c.lineWidth = 2; c.strokeRect(13, 13, w - 26, h - 26); }, true); ct.repeat.set(50, 50);
    gm = new T.MeshStandardMaterial({map:ct, roughness:th.wet ? .45 : .95, metalness:th.wet ? .3 : 0});
  }
  const ground = new T.Mesh(new T.PlaneGeometry(5000, 5000), gm); ground.rotation.x = -Math.PI / 2; ground.position.y = th.ground === 'water' ? -1.6 : -.05; ground.receiveShadow = true; world.add(ground);

  /* road, kerbs, barrier, sidewalk, skirts */
  const roadT = tex(256, 256, (c, w, h) => { c.fillStyle = night > .6 ? '#2b2f3a' : '#3a3d46'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,255,255' : '0,0,0') + ',.05)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.fillStyle = '#f3efe2'; c.fillRect(5, 0, 5, h); c.fillRect(w - 10, 0, 5, h); c.fillStyle = '#e9e3d0'; c.fillRect(w / 3 - 2, 0, 4, h / 2); c.fillRect(w * 2 / 3 - 2, 0, 4, h / 2); }, true);
  const road = ribbon(j => edge(j, -HALF, .06), j => edge(j, HALF, .06), 14, new T.MeshStandardMaterial({map:roadT, roughness:th.wet ? .38 : .85, metalness:th.wet ? .12 : .05})); road.receiveShadow = true; world.add(road);
  const kerbT = tex(16, 64, (c, w, h) => { c.fillStyle = '#e2532d'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#f3efe2'; c.fillRect(0, h / 2, w, h / 2); }, true), kerbM = new T.MeshStandardMaterial({map:kerbT, roughness:.7});
  const wallT = tex(64, 64, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = th.accent; c.fillRect(0, 0, w / 2, h); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, h - 12, w, 12); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, w, 8); }, true), wallM = new T.MeshToonMaterial({map:wallT, gradientMap:gradT, side:T.DoubleSide});
  const walkM = new T.MeshStandardMaterial({color:th.ground === 'water' ? '#8a6a4a' : night > .6 ? '#2a2d36' : '#9a9aa0', roughness:.9}), neonM = new T.MeshBasicMaterial({color:th.accent, side:T.DoubleSide});
  for (const s of [-1, 1]) {
    const k = ribbon(j => edge(j, s < 0 ? -WALL : HALF, .1), j => edge(j, s < 0 ? -HALF : WALL, .1), 5, kerbM); k.receiveShadow = true; world.add(k);
    const w1 = ribbon(j => edge(j, s * WALL, 1.0), j => edge(j, s * WALL, .05), 6, wallM); w1.castShadow = true; world.add(w1);
    const wt2 = ribbon(j => edge(j, s < 0 ? -WALL - .5 : WALL, 1.0), j => edge(j, s < 0 ? -WALL : WALL + .5, 1.0), 6, wallM); world.add(wt2);
    if (night > .3) world.add(ribbon(j => edge(j, s * (WALL + .25), 1.22), j => edge(j, s * (WALL + .25), 1.04), 6, neonM));
    const sw = ribbon(j => edge(j, s < 0 ? -WALL - 7 : WALL + .5, .12), j => edge(j, s < 0 ? -WALL - .5 : WALL + 7, .12), 8, walkM); sw.receiveShadow = true; world.add(sw);
    world.add(ribbon(j => edge(j, s * (WALL + 7), .12), j => edge(j, s * (WALL + 7), 0).setY(-2.2), 8, new T.MeshStandardMaterial({color:night > .6 ? '#23262e' : '#77746c', roughness:.9, side:T.DoubleSide})));
  }
  frame(0, F0);
  const chk = tex(128, 32, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#17191e' : '#f3efe2'; c.fillRect(i * 8, j * 8, 8, 8); } });
  const line = new T.Mesh(new T.PlaneGeometry(HALF * 2, 4), new T.MeshStandardMaterial({map:chk, roughness:.7})); _m.makeBasis(F0.r, F0.t, new T.Vector3().crossVectors(F0.r, F0.t)); line.quaternion.setFromRotationMatrix(_m); line.position.copy(F0.p).setY(F0.p.y + .09); world.add(line);

  /* scenery, merged into three draw calls */
  const B = new Merger(), M = new Merger(), GL = new Merger();
  const baseAt = (pos, face) => { const z = face.clone().setY(0).normalize(), x = new T.Vector3().crossVectors(UP, z); return new T.Matrix4().makeBasis(x, UP, z).setPosition(pos); };
  const pick = a => a[Math.floor(r() * a.length)];
  const lampC = night > .25 ? '#ffe2a0' : '#e8e8e8', leaf = th.autumn ? ['#f0782b', '#f5b02d', '#d8472a', '#e89a2b'] : night > .6 ? ['#1f5a40', '#266a48'] : ['#35a852', '#4cc063', '#2c9447'];
  const awn = ['#e2532d', '#22c1a4', '#f6c433', '#3d8bfd', '#ff7ab0'], party = ['#ff4f5e', '#ffd23f', '#3ddc8f', '#3d8bfd', '#ff7ab0', '#ffffff'];
  const neonC = ['#ff4fd8', '#39e5ff', '#f6c433', '#7cff6b', '#ff5b3d', '#9d7bff'];
  const tower = (b, w, h, d, x, z) => {
    const c = pick(th.pal), steps = h > 90 && r() < .6 ? 3 : h > 50 && r() < .5 ? 2 : 1; let y = 0, ww = w, dd = d;
    const fr = steps === 1 ? [1] : steps === 2 ? [.62, .38] : [.5, .3, .2];
    for (let i = 0; i < steps; i++) { const hh = h * fr[i]; B.bld(b, ww, hh, dd, x, z, y, c, r); y += hh; ww *= .72; dd *= .72; }
    if (steps > 1 && r() < .5) { M.box(b, .6, h * .12, .6, x, y, z, '#8d929e'); GL.box(b, 1, 1, 1, x, y + h * .12, z, '#ff5b3d'); }
    else if (h < 120 && r() < .5) { const tx = x + (r() - .5) * ww * .5, tz = z + (r() - .5) * dd * .5; for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(b, .25, 2.4, .25, tx + sx * 1.3, y, tz + sz * 1.3, '#3b3f49'); M.cyl(b, 2.1, 3.4, tx, y + 2.4, tz, '#9a6238'); M.geo(G.cone, b, tx, y + 6.6, tz, 2.4, 1.7, 2.4, '#6a4428'); }
    if (w < 26) { M.box(b, w * .94, 3.8, .5, x, 0, z + d / 2 + .15, '#2a2d36'); GL.box(b, w * .7, 2.2, .1, x, .8, z + d / 2 + .42, night > .3 ? '#ffe2a0' : '#bfe9ff'); const ac = pick(awn); M.geo(G.box, b, x, 4.3, z + d / 2 + 1.3, w * .9, .22, 2.7, ac, .32, 0, 0); for (let i = 0; i < 4; i++) M.geo(G.box, b, x - w * .34 + i * w * .225, 4.34, z + d / 2 + 1.3, w * .1, .22, 2.72, '#ffffff', .32, 0, 0); }
    if (th.neon && r() < .55) GL.box(b, .5, 6 + r() * 14, 2.2, x - w / 2 - .4, 8 + r() * 16, z + (r() - .5) * d * .5, pick(neonC));
    if (th.neon && r() < .4) GL.box(b, w * .7, 2.4, .5, x, 6 + r() * 8, z + d / 2 + .3, pick(neonC));
  };
  const tree = (b, x, z, sc) => { M.cyl(b, .4 * sc, 3.2 * sc, x, 0, z, '#6a4428'); const c1 = pick(leaf); M.geo(G.sph, b, x, 5.2 * sc, z, 2.7 * sc, 2.6 * sc, 2.7 * sc, c1); M.geo(G.sph, b, x + 1.3 * sc, 6.6 * sc, z - .4 * sc, 1.9 * sc, 1.8 * sc, 1.9 * sc, pick(leaf)); M.geo(G.sph, b, x - 1.2 * sc, 6.9 * sc, z + .5 * sc, 1.7 * sc, 1.6 * sc, 1.7 * sc, c1); };
  const lamp = (b, x, z) => { M.cyl(b, .16, 8.5, x, 0, z, '#3b3f49'); M.box(b, .2, .2, 3.2, x, 8.3, z + 1.6, '#3b3f49'); GL.geo(G.sph, b, x, 8.1, z + 3.0, .55, .35, .55, lampC); };
  const taxi = (b, x, z, c2) => { M.box(b, 2.1, .9, 4.6, x, .45, z, c2 || '#f6c433'); M.box(b, 1.9, .75, 2.3, x, 1.35, z - .2, '#23262d'); M.box(b, 2.12, .2, 4.62, x, .75, z, '#17191e'); for (const s of [-1, 1]) for (const e of [-1.4, 1.4]) M.geo(G.cyl, b, x + s * 1.05, .45, z + e, .45, .3, .45, '#111', 0, 0, Math.PI / 2); if (!c2) GL.box(b, .7, .25, .35, x, 2.1, z - .2, '#fff3b0'); GL.box(b, 1.6, .2, .1, x, .8, z + 2.32, night > .3 ? '#fff6d0' : '#ddd'); GL.box(b, 1.6, .2, .1, x, .8, z - 2.32, '#ff3b3b'); };
  const court = (b) => { M.box(b, 36, 1.2, 22, 0, 0, 0, '#d9d4c6'); M.box(b, 30, .6, 4, 0, 0, 12, '#cfc9ba'); M.box(b, 26, .6, 3, 0, .6, 11.5, '#cfc9ba'); M.box(b, 30, 13, 16, 0, 1.2, -2, '#e6e1d4'); for (let i = 0; i < 8; i++) M.cyl(b, .85, 11, -12.6 + i * 3.6, 1.2, 8.2, '#f1eee4'); M.box(b, 32, 1.6, 20, 0, 12.2, 0, '#dcd7c9'); M.geo(G.prism, b, 0, 15.5, 8.4, 18.5, 3, 3.4, '#e6e1d4', -Math.PI / 2, 0, 0); M.box(b, 10, 3.2, 12, 0, 13.8, -3, '#cfc9ba'); GL.box(b, 3, 5, .2, 0, 2.2, 6.05, night > .3 ? '#ffd38a' : '#3a2d20'); };
  const brown = (b, x) => { const c = pick(th.pal), h = th.h[0] + r() * (th.h[1] - th.h[0]); B.bld(b, 9.6, h, 13, x, -6.5, 0, c, r); M.box(b, 10, .7, 13.4, x, h, -6.5, '#3a2a22'); M.box(b, 3, 1.6, 3.4, x - 2, 0, 1.4, '#6a5a50'); M.box(b, 3, .8, 1.6, x - 2, 0, 3.6, '#6a5a50'); M.box(b, 1.4, 2.6, .2, x - 2, 1.6, .05, '#2a1a14'); M.box(b, .15, 1.1, 3.2, x - 3.5, 1.6, 1.6, '#17191e'); M.box(b, .15, 1.1, 3.2, x - .5, 1.6, 1.6, '#17191e'); };
  const boat = (b, x, z) => { M.box(b, 2.6, 1.2, 8, x, -1.5, z, '#f1eee4'); M.box(b, 2.7, .3, 8.1, x, -.5, z, '#7a2e22'); M.cyl(b, .1, 11, x, -.3, z + .6, '#e9e3d2'); M.geo(G.cone4, b, x, 5.6, z - 1.0, 2.6, 9.4, .08, '#fbf7ea', 0, Math.PI / 4, 0); };
  const cone = (b, x, z) => { M.geo(G.cone, b, x, .75, z, .38, 1.3, .38, '#ff7a1a'); M.box(b, .9, .1, .9, x, .1, z, '#ff7a1a'); GL.box(b, .5, .14, .5, x, .75, z, '#fff'); };
  const kit = Object.entries(th.kit), kitPick = () => { let v = r(); for (const [k, w] of kit) { if ((v -= w) <= 0) return k; } return kit[0][0]; };
  const trainZ = th.train ? S.P[0].z : null;
  for (const side of [-1, 1]) {
    let skip = 0;
    for (let s = 14; s < S.len - 10; s += 12 + r() * 5) {
      frame(s, F1); const out = F1.r.clone().multiplyScalar(side), face = out.clone().negate();
      const at = off => new T.Vector3().copy(F1.p).addScaledVector(out, off).setY(th.ground === 'water' ? 0 : 0);
      const clear = (p, need) => distToTrack(p.x, p.z) >= need && (trainZ === null || Math.abs(p.z - trainZ) > 16);
      if (Math.floor(s / 17) % 4 === 0) { const p = at(WALL + 1.4).setY(F1.p.y + .12); lamp(baseAt(p, face), 0, 0); }
      if (th.ground !== 'water' && Math.floor(s / 13) % 3 === 1 && th.kit.tree) { const p = at(WALL + 4.2).setY(F1.p.y + .12); tree(baseAt(p, face), 0, 0, .8); }
      if (th.taxis && r() < .12 && F1.p.y < .5) { const p = at(WALL + 9.5), b = baseAt(p, F1.t); if (clear(p, WALL + 8)) { if (th.police && r() < .5) { taxi(b, 0, 0, '#e9edf2'); live.blink.push({p:p.clone().setY(2.2), ph:r() * 6}); } else taxi(b, 0, 0); } }
      if (th.steam && r() < .07) live.steam.push(at(WALL + 3).setY(F1.p.y + .3));
      if (skip > 0) { skip--; continue; }
      const kind = kitPick();
      if (kind === 'tower') {
        const w = 13 + r() * 9, d = 13 + r() * 9, h = th.h[0] + r() * r() * (th.h[1] - th.h[0]) + r() * 10, p = at(WALL + 14 + d / 2 + r() * 5);
        if (clear(p, WALL + 12 + d / 2)) tower(baseAt(p, face), w, h, d, 0, 0);
        const p2 = at(WALL + 46 + r() * 22); if (clear(p2, WALL + 40)) tower(baseAt(p2, face), 16 + r() * 12, h * (1.1 + r() * .7), 16 + r() * 12, 0, 0);
      } else if (kind === 'brown') { const p = at(WALL + 12.5); if (clear(p.clone().addScaledVector(out, 8), WALL + 16)) { const b = baseAt(p, face); brown(b, 0); brown(b, 9.7); skip = 1; } }
      else if (kind === 'court') { const p = at(WALL + 30); if (clear(p, WALL + 26) && F1.p.y < 1) { court(baseAt(p, face)); skip = 3; } }
      else if (kind === 'tree') { const p = at(WALL + 10 + r() * 16); if (clear(p, WALL + 9)) tree(baseAt(p, face), 0, 0, 1 + r() * .8); }
      else if (kind === 'lamp') { const p = at(WALL + 8); if (clear(p, WALL + 7)) lamp(baseAt(p, face), 0, 0); }
      else if (kind === 'cone') { const p = at(WALL + 2.2 + r() * 3).setY(F1.p.y + .12); cone(baseAt(p, face), 0, 0); if (r() < .4) M.box(baseAt(p, face), 3.4, 1.1, .3, 2.5, 0, 0, '#f3efe2'); }
      else if (kind === 'boat') { const p = at(WALL + 26 + r() * 80); if (clear(p, WALL + 22)) boat(baseAt(p, new T.Vector3(r() - .5, 0, r() - .5)), 0, 0); }
    }
  }
  /* tunnel: walls, chamfered roof, light strips and a portal at each end */
  if (S.tunnel) {
    const j0 = Math.floor(S.tunnel[0] / S.ds), j1 = Math.floor(S.tunnel[1] / S.ds), TW = WALL + 1.4;
    const strip = (fa, fb, mat) => { const pos = [], idx = []; for (let j = j0; j <= j1; j++) { const a = fa(j % NS), b = fb(j % NS); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); if (j < j1) { const k = (j - j0) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); world.add(m); return m; };
    const tunM = new T.MeshToonMaterial({color:night > .6 ? '#2a2540' : '#4a4658', gradientMap:gradT, side:T.DoubleSide}), outM = new T.MeshToonMaterial({color:night > .6 ? '#3a3350' : '#8d8a84', gradientMap:gradT, side:T.DoubleSide}), litM = new T.MeshBasicMaterial({color:th.accent, side:T.DoubleSide}), whiteM = new T.MeshBasicMaterial({color:'#fff6d8', side:T.DoubleSide});
    for (const sd of [-1, 1]) { strip(j => edge(j, sd * TW, 0), j => edge(j, sd * TW, 6.6), tunM); strip(j => edge(j, sd * TW, 6.6), j => edge(j, sd * (TW - 4), 10.2), tunM); strip(j => edge(j, sd * (TW - .05), 2.6), j => edge(j, sd * (TW - .05), 3.1), litM); strip(j => edge(j, sd * (TW - 3.6), 9.8), j => edge(j, sd * (TW - 4.6), 10.15), whiteM); strip(j => edge(j, sd * (TW + .5), 0), j => edge(j, sd * (TW + .5), 11), outM); }
    strip(j => edge(j, -(TW - 4), 10.2), j => edge(j, TW - 4, 10.2), tunM).castShadow = true; strip(j => edge(j, -(TW + .5), 11), j => edge(j, TW + .5, 11), outM);
    for (const [ss, dir] of [[S.tunnel[0], 1], [S.tunnel[1], -1]]) { frame(ss, F1); const b = baseAt(F1.p.clone(), F1.t.clone().multiplyScalar(dir)); for (const sd of [-1, 1]) M.box(b, 3.4, 13, 3, sd * (TW + .6), 0, 0, '#f3efe2'); M.box(b, TW * 2 + 5, 3.4, 3, 0, 11, 0, th.accent); M.box(b, TW * 2 + 6.4, .8, 3.6, 0, 14.4, 0, '#f3efe2'); for (let i = -4; i <= 4; i++) GL.box(b, 1.5, 1.5, .3, i * 3.2, 12, -1.6, i % 2 ? '#ffffff' : '#ffe27a'); }
    for (let ss = S.tunnel[0] + 18; ss < S.tunnel[1] - 10; ss += 26) { frame(ss, F1); const b = baseAt(F1.p.clone(), F1.t); for (const sd of [-1, 1]) M.box(b, .7, 6.6, 1.1, sd * (TW - .4), 0, 0, th.accent); M.box(b, TW * 2 - 8, .5, 1.1, 0, 9.7, 0, th.accent); }
  }
  /* jump ramp lips and flags */
  for (const js of S.jumps) { frame(js, F1); const b = baseAt(F1.p.clone(), F1.t); M.box(b, HALF * 2, 1.75, .5, 0, 0, 5, th.accent); for (const sd of [-1, 1]) { M.cyl(b, .22, 7.5, sd * (WALL + .9), 0, 5, '#f3efe2'); M.geo(G.cone4, b, sd * (WALL + .9), 8.6, 5, 1.6, 2.4, 1.6, th.accent, Math.PI, Math.PI / 4, 0); } }
  /* race dressing: bunting, inflatable arches, grandstands, balloons */
  for (let s = 90; s < S.len - 60; s += 150 + r() * 40) {
    frame(s, F1); if (F1.p.y > 1.2 || inTun(s - 6) || inTun(s + 6)) continue; const b = baseAt(F1.p.clone().setY(F1.p.y + .1), F1.t), wdt = WALL + .9;
    for (const sd of [-1, 1]) { M.cyl(b, .18, 9.6, sd * wdt, 0, 0, '#f3efe2'); M.geo(G.sph, b, sd * wdt, 9.8, 0, .4, .4, .4, th.accent); }
    for (let i = 1; i < 19; i++) { const t = i / 19, x = lerp(-wdt, wdt, t), y = 9.4 - Math.sin(t * Math.PI) * 2.2; M.geo(G.cone4, b, x, y - .55, 0, .46, 1.0, .06, party[i % party.length], Math.PI, Math.PI / 4, 0); }
  }
  for (const f of [.3, .52, .78]) {
    frame(f * S.len, F1); if (F1.p.y > .6 || inTun(f * S.len - 8) || inTun(f * S.len + 8)) continue; const b = baseAt(F1.p.clone().setY(F1.p.y), F1.t);
    M.geo(G.arch, b, 0, 0, 0, 1, 1, 1, th.accent); M.geo(G.arch, b, 0, 0, .9, .985, .985, .7, '#ffffff'); M.geo(G.arch, b, 0, 0, -.9, .985, .985, .7, '#ffffff');
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const bx = sd * (WALL + 5 + (i % 2) * 1.2), by = 8 + i * 1.5; M.box(b, .06, by, .06, bx, 0, i * .6 - 1, '#f3efe2'); M.geo(G.sph, b, bx, by + .9, i * .6 - 1, .95, 1.15, .95, party[(i + (sd > 0 ? 2 : 0)) % 5]); }
  }
  for (const sd of [-1, 1]) {
    frame(46, F1); const p = F1.p.clone().addScaledVector(F1.r, sd * (WALL + 15)); if (distToTrack(p.x, p.z) < WALL + 12) continue;
    const b = baseAt(p.setY(0), F1.r.clone().multiplyScalar(-sd));
    for (let i = 0; i < 5; i++) { M.box(b, 50, 1.3 * (i + 1), 2.6, 0, 0, -i * 2.6, i % 2 ? '#dfe3ea' : '#c9ced8'); for (let j = 0; j < 22; j++) if (r() < .85) { const cx2 = -23 + j * 2.2 + r() * .5, cy = 1.3 * (i + 1); M.geo(G.sph, b, cx2, cy + .75, -i * 2.6, .5, .72, .45, pick(party)); M.geo(G.sph, b, cx2, cy + 1.75, -i * 2.6, .36, .36, .36, pick(['#f1c9a5', '#c98f6a', '#8a5a3c', '#f6dcc0'])); } }
    for (const ex of [-24, 24]) M.box(b, .5, 13, .5, ex, 0, -12.4, '#3b3f49'); M.geo(G.box, b, 0, 12.6, -5.5, 52, .5, 15, th.accent, .12, 0, 0);
  }
  if (night < .6) { const bl = new T.Group(), bm2 = new Merger(), I = new T.Matrix4(); bm2.geo(G.sph, I, 0, 0, 0, 30, 9, 9, th.accent); bm2.geo(G.sph, I, 0, 0, 0, 30.2, 2.4, 9.2, '#ffffff'); bm2.box(I, 9, 3, 4, 0, -11.5, 0, '#3b3f49'); for (const a of [0, 1.57, 3.14, 4.71]) bm2.geo(G.box, I, -26, Math.sin(a) * 5.5, Math.cos(a) * 5.5, 8, 6.5, .5, '#ffffff', a, 0, 0); const bme = bm2.mesh(new T.MeshToonMaterial({vertexColors:true, gradientMap:gradT, fog:false})); bl.add(bme); world.add(bl); live.blimp = bl; }
  /* the inside of the loop and the far skyline */
  const cx = (S.minX + S.maxX) / 2, cz = (S.minZ + S.maxZ) / 2, I4 = new T.Matrix4();
  for (let i = 0; i < 260; i++) {
    const far = i < 150, a = r() * 6.28, rad = far ? 700 + r() * 500 : r() * 420, x = cx + Math.cos(a) * rad * (far ? 1 : 1), z = cz + Math.sin(a) * rad * (far ? .85 : .6);
    if (distToTrack(x, z) < 95 || (trainZ !== null && Math.abs(z - trainZ) < 22)) continue;
    I4.makeTranslation(x, th.ground === 'water' && !far ? -1.6 : 0, z);
    if (!far && (th.ground === 'grass')) { if (r() < .8) tree(I4, 0, 0, 1.2 + r()); else tower(I4, 14, 14 + r() * 20, 14, 0, 0); }
    else if (!far && th.ground === 'water') { if (r() < .5) boat(I4.makeTranslation(x, 0, z), 0, 0); }
    else tower(I4, 20 + r() * 26, (far ? 90 + r() * r() * 300 : th.h[0] + r() * (th.h[1] - th.h[0])), 20 + r() * 26, 0, 0);
  }
  if (th.spire) { I4.makeTranslation(cx, 0, cz); const c = '#8f8a9c'; let y = 0; for (const [w, h] of [[70, 60], [54, 130], [40, 70], [26, 40], [14, 26]]) { B.bld(I4, w, h, w * .8, 0, 0, y, c, r); y += h; } M.geo(G.cone, I4, 0, y + 22, 0, 4, 44, 4, '#c9c4d6'); GL.box(I4, 1.2, 46, 1.2, 0, y + 30, 0, th.accent); }
  if (th.harbor) { /* a harbor statue on a star-shaped base */
    I4.makeTranslation(cx + 60, -1.6, cz - 30); M.box(I4, 34, 6, 34, 0, 0, 0, '#b9b3a3'); M.box(I4, 16, 26, 16, 0, 6, 0, '#cfc9ba'); M.geo(G.cone, I4, 0, 52, 0, 7, 40, 7, '#6fb8a4'); M.geo(G.sph, I4, 0, 74, 0, 3.4, 4, 3.4, '#6fb8a4'); M.box(I4, 2, 18, 2, 5, 68, 0, '#6fb8a4'); GL.geo(G.sph, I4, 5, 88, 0, 2.2, 3, 2.2, '#ffd166');
  }
  if (th.harbor || th.bridge) { /* suspension bridge pylons over the highest hump */
    let hi = 0; for (let i = 0; i < NS; i++) if (S.P[i].y > S.P[hi].y) hi = i;
    const b = baseAt(S.P[hi].clone().setY(0), S.Tn[hi]), stone = th.harbor ? '#8a6f5c' : '#6a6f7b';
    for (const s of [-1, 1]) { M.box(b, 5, 64, 7, s * (WALL + 10), -2, 0, stone); GL.box(b, 1, 1, 1, s * (WALL + 10), 62.5, 0, '#ff5b3d'); for (const dz of [-1, 1]) for (let k = 1; k < 9; k++) M.box(b, .35, 60 - k * 6.4, .35, s * (WALL + 9), 9, dz * k * 13, '#d9d4c6'); for (const dz of [-1, 1]) M.geo(G.box, b, s * (WALL + 9), 35, dz * 55, .6, .6, 122, '#d9d4c6', dz * .47, 0, 0); }
    M.box(b, (WALL + 10) * 2 + 5, 5, 6, 0, 44, 0, stone); M.box(b, (WALL + 10) * 2 + 5, 4, 6, 0, 58, 0, stone);
  }
  if (th.train) { /* elevated line crossing the start straight, with a train */
    I4.identity(); for (let x = -1000; x <= 1000; x += 40) { if (distToTrack(x, trainZ) > WALL + 10) { M.box(I4, 2, 17, 2, x, 0, trainZ - 5, '#4a4f3f'); M.box(I4, 2, 17, 2, x, 0, trainZ + 5, '#4a4f3f'); M.box(I4, 2, 1.6, 12, x, 15.4, trainZ, '#4a4f3f'); } }
    M.box(I4, 2040, 1.4, 1.2, 0, 17, trainZ - 4, '#565c49'); M.box(I4, 2040, 1.4, 1.2, 0, 17, trainZ + 4, '#565c49'); M.box(I4, 2040, .3, 9, 0, 18.3, trainZ, '#3f4436');
    const tg = new T.Group(), tm = new Merger(), tgw = new Merger(), I = new T.Matrix4();
    for (let i = 0; i < 6; i++) { tm.box(I, 24, 5, 6, i * 25.4, 0, 0, '#aeb6c2'); tm.box(I, 24.1, .7, 6.1, i * 25.4, 1, 0, '#2d5fb8'); tgw.box(I, 20, 1.5, 6.15, i * 25.4, 2.6, 0, night > .3 ? '#ffe9a6' : '#39455a'); }
    const tb = tm.mesh(new T.MeshStandardMaterial({vertexColors:true, metalness:.6, roughness:.35})); tb.castShadow = true; tg.add(tb, tgw.mesh(new T.MeshBasicMaterial({vertexColors:true}))); tg.position.set(-900, 18.5, trainZ); world.add(tg); live.train = tg;
  }
  const winT = tex(512, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const g = c.createLinearGradient(0, j * 64, 0, j * 64 + 64); g.addColorStop(0, night > .6 ? '#1c2230' : '#46546a'); g.addColorStop(1, night > .6 ? '#121722' : '#2e3a4e'); c.fillStyle = g; c.fillRect(i * 64 + 12, j * 64 + 10, 40, 42); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(i * 64 + 12, j * 64 + 10, 40, 6); } }, true);
  const lr = rng(t.seed + 99), litT = tex(512, 512, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (lr() < .2 + night * .2) { c.fillStyle = lr() < .7 ? '#ffd98a' : lr() < .5 ? '#bfe3ff' : '#fff1d0'; c.globalAlpha = .5 + lr() * .5; c.fillRect(i * 64 + 12, j * 64 + 10, 40, 42); } c.globalAlpha = 1; }, true);
  const bm = B.mesh(new T.MeshToonMaterial({map:winT, emissiveMap:litT, emissive:'#ffffff', emissiveIntensity:night * .62, vertexColors:true, gradientMap:gradT})); bm.receiveShadow = true; world.add(bm);
  const sm = M.mesh(new T.MeshToonMaterial({vertexColors:true, gradientMap:gradT})); sm.castShadow = true; sm.receiveShadow = true; world.add(sm);
  world.add(GL.mesh(new T.MeshBasicMaterial({vertexColors:true})));

  /* billboards: the official topic headings for this subject */
  const boards = (D.outline && D.outline[t.id]) || [t.subject];
  for (let i = 0, n = Math.max(6, Math.min(12, boards.length * 2)); i < n; i++) {
    const s = (i + .35) / n * S.len, side = i % 2 ? 1 : -1; frame(s, F1); if (F1.p.y > 1.5) continue;
    const text = boards[i % boards.length].toUpperCase(), bt = tex(512, 224, (c, w, h) => { c.fillStyle = '#f3f1e7'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a6a45'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#f3f1e7'; c.textAlign = 'center'; c.textBaseline = 'middle'; const words = text.split(' '), lines = ['']; words.forEach(wd => { if ((lines[lines.length - 1] + ' ' + wd).trim().length > 15 && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + wd).trim(); }); const fs = Math.min(170 / lines.length, 760 / Math.max(...lines.map(l => l.length))); c.font = '800 ' + fs + 'px Overpass, Arial, sans-serif'; lines.forEach((l, k) => c.fillText(l, w / 2, h / 2 + (k - (lines.length - 1) / 2) * fs * 1.05)); });
    const bd = new T.Mesh(new T.PlaneGeometry(18, 7.9), new T.MeshBasicMaterial({map:bt})), pos = F1.p.clone().addScaledVector(F1.r, side * (WALL + 11)).setY(F1.p.y + 11);
    bd.position.copy(pos); bd.lookAt(pos.clone().sub(F1.t).addScaledVector(F1.r, -side * .25)); world.add(bd);
    const bb = baseAt(pos.clone().setY(F1.p.y), F1.t); const pm = new Merger(); pm.box(bb, .5, 7.2, .5, -6, 0, .4, '#6a6f7b'); pm.box(bb, .5, 7.2, .5, 6, 0, .4, '#6a6f7b'); pm.box(bb, 18.6, 8.5, .3, 0, 6.8, .3, '#3b3f49'); world.add(pm.mesh(new T.MeshStandardMaterial({vertexColors:true, roughness:.8})));
  }

  /* start gantry with its three lights */
  frame(0, F0); const gb = baseAt(F0.p.clone(), F0.t), gmr = new Merger();
  for (const s of [-1, 1]) gmr.box(gb, 1, 11, 1, s * (WALL + 1), 0, 0, '#3b3f49'); gmr.box(gb, (WALL + 1) * 2 + 1, 3.4, 1, 0, 9, 0, '#17191e');
  world.add(gmr.mesh(new T.MeshStandardMaterial({vertexColors:true, roughness:.6})));
  const banT = tex(1024, 128, (c, w, h) => { c.fillStyle = '#17191e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6c433'; c.font = '76px Bungee, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.name.toUpperCase(), w / 2, h / 2 + 4); });
  const ban = new T.Mesh(new T.PlaneGeometry(26, 3.2), new T.MeshBasicMaterial({map:banT})); ban.position.copy(F0.p).setY(F0.p.y + 10.7).addScaledVector(F0.t, -.56); ban.lookAt(ban.position.clone().sub(F0.t)); world.add(ban);
  for (let i = 0; i < 3; i++) { const l = new T.Mesh(G.sph, new T.MeshBasicMaterial({color:'#33363f'})); l.scale.setScalar(.75); l.position.copy(F0.p).setY(F0.p.y + 8.2).addScaledVector(F0.r, (i - 1) * 2.4).addScaledVector(F0.t, -.7); world.add(l); live.lights.push(l); }

  /* docket boxes and boost pads */
  const boxT = tex(128, 128, (c, w, h) => { c.fillStyle = '#f6c433'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17191e'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(10, 10, w - 20, 22); c.fillStyle = '#17191e'; c.font = '800 92px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('§', w / 2, h / 2 + 8); });
  const boxM = new T.MeshStandardMaterial({map:boxT, emissive:'#f6c433', emissiveMap:boxT, emissiveIntensity:.55, transparent:true, opacity:.93, roughness:.3});
  for (let i = 0; i < GPL; i++) { let s = (.14 + i * .215) * S.len, bestK = 1e9; for (let o = -.04; o <= .04; o += .004) { const c = (.14 + i * .215 + o) * S.len; let kk = 0; for (let j = -3; j <= 3; j++) { frame(c + j * 9, F1); kk += Math.abs(F1.k) + Math.max(0, F1.p.y) * .02; } for (const jp of S.jumps) if (c > jp - 90 && c < jp + 110) kk += 1; if (kk < bestK) { bestK = kk; s = c; } } const row = {s, m:[], hideT:0}; frame(s, F1); for (const l of LANES) { const b = new T.Mesh(new T.BoxGeometry(2.8, 2.8, 2.8), boxM); b.position.copy(F1.p).addScaledVector(F1.r, l * HALF).setY(F1.p.y + 2.5); b.castShadow = true; world.add(b); row.m.push(b); } live.boxes.push(row); }
  const padT = tex(64, 128, (c, w, h) => { c.fillStyle = '#12151c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#39e5ff'; c.lineWidth = 9; for (let y = 0; y < 5; y++) { c.beginPath(); c.moveTo(6, h - y * 32 + 10); c.lineTo(w / 2, h - y * 32 - 14); c.lineTo(w - 6, h - y * 32 + 10); c.stroke(); } }, true); live.padTex = padT;
  for (let i = 0; i < GPL; i++) { const s = (i + .2) / GPL * S.len, d = (i % 2 ? .5 : -.5); frame(s, F1); if (F1.p.y > .3) continue; const p = new T.Mesh(new T.PlaneGeometry(6.5, 11), new T.MeshBasicMaterial({map:padT})); _m.makeBasis(F1.r, F1.t, new T.Vector3().crossVectors(F1.r, F1.t)); p.quaternion.setFromRotationMatrix(_m); p.position.copy(F1.p).addScaledVector(F1.r, d * HALF).setY(F1.p.y + .1); world.add(p); live.pads.push({s, d}); }

  /* arrow boards on the outside of tight corners */
  { const arT = tex(64, 64, (c) => { c.fillStyle = '#17191e'; c.fillRect(0, 0, 64, 64); c.fillStyle = th.accent; c.fillRect(4, 4, 56, 56); c.fillStyle = '#17191e'; c.beginPath(); c.moveTo(14, 10); c.lineTo(34, 10); c.lineTo(52, 32); c.lineTo(34, 54); c.lineTo(14, 54); c.lineTo(32, 32); c.closePath(); c.fill(); }), arM = new T.MeshBasicMaterial({map:arT, side:T.DoubleSide}), arG = new T.PlaneGeometry(3.4, 3.4); let n = 0;
    for (let ss = 0; ss < S.len && n < 90; ss += 9) { frame(ss, F1); if (Math.abs(F1.k) < .0085 || inTun(ss)) continue; const out = F1.k > 0 ? -1 : 1, m = new T.Mesh(arG, arM); m.position.copy(F1.p).addScaledVector(F1.r, out * (WALL + 2.2)).setY(F1.p.y + 3.1); m.lookAt(m.position.clone().sub(F1.t).addScaledVector(F1.r, -out * .5)); if (F1.k < 0) m.scale.x = -1; world.add(m); n++;
      const post = new T.Mesh(G.kc, toon('#3b3f49')); post.scale.set(.14, 1.6, .14); post.position.copy(m.position).setY(F1.p.y + .8); world.add(post); } }
  /* jump ramp surfaces */
  for (const js of S.jumps) { frame(js, F1); const ang = Math.atan2(1.7, 10), up = F1.t.clone().multiplyScalar(Math.cos(ang)).addScaledVector(UP, Math.sin(ang)), nz = new T.Vector3().crossVectors(F1.r, up), rm = new T.MeshBasicMaterial({map:padT, side:T.DoubleSide});
    for (const o of [-8.7, 0, 8.7]) { const pm = new T.Mesh(new T.PlaneGeometry(8.5, 10.2), rm); _m.makeBasis(F1.r, up, nz); pm.quaternion.setFromRotationMatrix(_m); pm.position.copy(F1.p).addScaledVector(F1.r, o).setY(F1.p.y + .95); world.add(pm); } }
  /* bagels: collect five for a free boost */
  const bagM = toon('#e0a85c', {emissive:'#7a4a10', emissiveIntensity:.35}), seedM = toon('#fff3d0');
  for (let i = 0; i < GPL * 2; i++) { const s0 = (i + .42) / (GPL * 2) * S.len, lane = [-.55, 0, .55][Math.floor(r() * 3)]; for (let j = 0; j < 4; j++) { const s = s0 + j * 5.5, m = new T.Mesh(G.bagel, bagM); const sd = new T.Mesh(G.bagel, seedM); sd.scale.set(1.01, 1.01, .55); m.add(sd); m.castShadow = true; world.add(m); live.bagels.push({s, d:lane, m, gone:false, ph:j}); } }
  /* karts */
  const me = DRIVERS.find(x => x.kind === save.driver) || DRIVERS[0], pk = buildKart(me.color, me.kind, null); world.add(pk.g); live.player = pk; live.driver = me.kind;
  field().forEach(rv => { const k = buildKart(rv.color, rv.kind, rv.name); world.add(k.g); live.karts.push(k); });
  world.add(pts3); pp.life.fill(0); pp.size.fill(0);
}

/* ---------- game state ---------- */
const DRIVERS = [{name:'Obiter Owl', color:'#f6c433', kind:'owl'}].concat(RIVALS.map(r => ({name:r.name, color:r.color, kind:r.kind})));
const field = () => DRIVERS.filter(x => x.kind !== (save.driver || 'owl')).map((x, i) => Object.assign({}, x, SLOTS[i]));
let attacks = 0, incomingT = 0, incomingFrom = '', spinP = 0, trick = false;
let raceDaily = false, introT = 0, startPress = 0, slipT = 0, reviewList = null, reviewI = 0, reviewCounts = false, reviewBack = 'menu';
let state = 'menu', clock = 0, raceT = 0, countT = 0, finT = 0;
let dist = 0, d = 0, speed = 0, boostT = 0, stunT = 0, steerV = 0, driftDir = 0, driftT = 0, hop = 0, slip = 0;
let bagels = 0, finalPlace = 0, airT = -1, jumpIdx = 0;
const jumpS = i => S.jumps.length ? Math.floor(i / S.jumps.length) * S.len + S.jumps[i % S.jumps.length] - 4 : 1e12; const seen = new Set();
let rivals = [], queue = [], log = [], gateIdx = 0, padIdx = 0, qPtr = 0, cur = null, quizT = 0, streak = 0, items = [], lastLap = 1, camInit = false;
const keys = {left:false, right:false, brake:false, drift:false};
const ansBtns = [...document.querySelectorAll('.ans')];
const gateS = i => Math.floor(i / GPL) * S.len + live.boxes[i % GPL].s;
const padS = i => live.pads.length ? Math.floor(i / live.pads.length) * S.len + live.pads[i % live.pads.length].s : 1e12;
const finishS = () => LAPS * S.len;

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function poolFor(t) { return D.questions.filter(q => t.id === 'mixed' || q.t === t.id); }
function prio(q) { const r = save.q[q.id]; if (!r) return 2; const due = isDue(r); return r.w && due ? 0 : due ? 1 : r.w ? 3 : 4; }
const byId = {}; D.questions.forEach(q => byId[q.id] = q);
const dueList = () => D.questions.filter(q => isDue(save.q[q.id])).sort((a, b) => prio(a) - prio(b));
function dailyIds() {
  const t = today(), N = GPL * LAPS; if (save.daily && save.daily.day === t && save.daily.ids && save.daily.ids.every(id => byId[id])) return save.daily.ids;
  const all = shuffle(D.questions.slice()), A = all.filter(q => isDue(save.q[q.id])).sort((a, b) => prio(a) - prio(b)), B = all.filter(q => !save.q[q.id]), C = all.filter(q => save.q[q.id] && !isDue(save.q[q.id]));
  const pick = [].concat(A.slice(0, 6), B.slice(0, 4), C.slice(0, 2)); for (const src of [A, B, C]) for (const q of src) if (pick.length < N && !pick.includes(q)) pick.push(q);
  save.daily = {day:t, ids:shuffle(pick.slice(0, N)).map(q => q.id), done:false}; persist(); return save.daily.ids;
}
function buildQueue(t) {
  let pool = shuffle(poolFor(t).slice()).sort((a, b) => prio(a) - prio(b));
  if (t.id === 'mixed') { const by = {}; pool.forEach(q => (by[q.t] = by[q.t] || []).push(q)); const ks = shuffle(Object.keys(by)); pool = []; for (let i = 0; pool.length < GPL * LAPS && ks.some(k => by[k][i]); i++) ks.forEach(k => by[k][i] && pool.push(by[k][i])); }
  const out = []; for (let i = 0; out.length < GPL * LAPS && pool.length; i++) out.push({q:pool[i % pool.length], rematch:false});
  return out;
}
function startRace(t, daily) {
  if (track !== t || !world || live.driver !== (save.driver || 'owl')) buildWorld(t);
  raceDaily = !!daily; reviewList = null; slipT = 0; attacks = 0; incomingT = 0; spinP = 0; trick = false;
  dist = -30; d = .3; speed = 0; boostT = 0; stunT = 0; steerV = 0; driftDir = 0; driftT = 0; hop = 0; slip = 0; raceT = 0; gateIdx = 0; padIdx = 0; qPtr = 0; streak = 0; items = []; log = []; cur = null; lastLap = 1; finT = 0; bagels = 0; finalPlace = 0; airT = -1; jumpIdx = 0; seen.clear(); live.bagels.forEach(b => b.gone = false);
  queue = raceDaily ? dailyIds().map(id => ({q:byId[id], rematch:false})) : buildQueue(t);
  rivals = field().map((r, i) => ({...r, slot:i, steer:0, z:-5 - i * 5, off:i % 2 ? .3 : -.3, lane:i % 3, speed:0, boostT:0, slowT:0, spinT:0, next:0, done:0, kart:live.karts[i]}));
  live.boxes.forEach(b => b.hideT = 0);
  ['#menu', '#results', '#quiz', '#hud', '#touch', '#count', '#fx'].forEach(s => show(s, false));
  $('#introname').textContent = raceDaily ? "Today's Docket" : t.name; $('#introsub').textContent = (raceDaily ? 'All subjects on ' + t.name : t.subject) + ' · ' + ccNow + ' cc';
  show('#intro', true); state = 'intro'; introT = 0; camInit = false;
  audio(); Music.start(t.id); soundLabel();
}
function beginCount() {
  if (state !== 'intro') return;
  show('#intro', false); state = 'count'; countT = 4.2; camInit = false; startPress = 0;
  show('#hud', true); show('#touch', true); show('#count', true); show('#fx', true); $('#count').textContent = ''; hud(true);
}
function present(q, first, tag) {
  cur = {q, first, done:false, ok:false, boost:0, quick:Math.round(10 + (q.q.length + q.a.length + q.d.join('').length) / 25), opts:shuffle([{text:q.a, ok:true}].concat(q.d.map(text => ({text, ok:false}))))};
  quizT = 0; state = 'quiz'; keys.left = keys.right = keys.brake = keys.drift = false; driftDir = 0; driftT = 0; steerV = 0; hop = 0; slip = 0; airT = -1;
  $('#quiztag').textContent = tag; $('#quizq').textContent = q.q; $('#quizq').className = q.q.length > 180 ? 'long' : '';
  ansBtns.forEach((b, i) => { b.className = 'ans'; b.disabled = false; b.firstElementChild.textContent = 'ABCD'[i]; b.lastElementChild.textContent = cur.opts[i].text; });
  $('#quizcard').className = 'card ask'; $('#quizbar i').style.transform = 'scaleX(1)';
  show('#quizout', false); show('#quizbonus', !reviewList); show('#quizbar', !reviewList); show('#quizexit', !!reviewList); show('#toast', false); show('#quiz', true);
  $('#quiz').scrollTop = 0; beep(600, .07); if (!reviewList) Music.duck(true);
}
function askQuestion() {
  const item = queue[qPtr]; if (!item) return;
  const q = item.q, first = !seen.has(q.id); seen.add(q.id);
  present(q, first, 'Question ' + (qPtr + 1) + ' of ' + GPL * LAPS + ' · ' + SUBJECT[q.t] + (first ? '' : ' · rematch'));
}
/* review without racing: due rules from the menu (counts toward the schedule) or this race's misses (practice only) */
function startReview(list, counts, back) {
  if (!list.length) return;
  reviewList = list; reviewI = 0; reviewCounts = counts; reviewBack = back; audio();
  ['#menu', '#results', '#hud', '#touch'].forEach(s => show(s, false)); reviewNext();
}
function reviewNext() {
  if (!reviewList || reviewI >= reviewList.length) return endReview();
  const q = reviewList[reviewI++]; present(q, true, 'Review ' + reviewI + ' of ' + reviewList.length + ' · ' + SUBJECT[q.t]);
}
function endReview() {
  reviewList = null; cur = null; show('#quiz', false);
  if (reviewBack === 'results') { show('#results', true); state = 'results'; $('#again').focus(); } else toMenu();
}
function answer(i) {
  if (state !== 'quiz' || !cur || cur.done) return;
  cur.done = true;
  const q = cur.q, okI = cur.opts.findIndex(o => o.ok), ok = i === okI, quick = quizT <= cur.quick;
  const s = save.q[q.id] || (save.q[q.id] = {s:0, c:0, w:false});
  s.s++; if (ok) s.c++;
  if (!reviewList || reviewCounts) { if (cur.first) schedule(s, ok); else if (!ok) { s.w = true; s.iv = 0; s.due = today() + 1; } }
  persist();
  if (!reviewList) log.push({q, ok, first:cur.first, rematch:!cur.first, chose:cur.opts[i].text});
  ansBtns.forEach((b, j) => { b.disabled = true; b.classList.add(j === okI ? 'right' : j === i ? 'wrong' : 'dim'); if (j === okI) b.firstElementChild.textContent = '✓'; else if (j === i) b.firstElementChild.textContent = '✗'; });
  if (!reviewList) qPtr++; cur.ok = ok;
  let head;
  if (reviewList) { head = ok ? 'Sustained.' : 'Overruled. Read the rule below.'; beep(ok ? 660 : 330, .1); }
  else if (ok) {
    streak++; cur.boost = quick ? 2.2 : 1.5;
    const it = Math.random() < .5 ? 'Nitro' : 'Objection', room = items.length < 3;
    if (room) items.push(it);
    head = 'Sustained. ' + (room ? 'You win ' + (it === 'Nitro' ? 'a Nitro' : 'an Objection') : 'Your item slots are full') + (quick ? ', plus a quick launch.' : '.');
    beep(660, .09); setTimeout(() => beep(990, .14), 90);
  } else {
    streak = 0; const back = qPtr + 3 < GPL * LAPS; queue.splice(Math.min(qPtr + 3, queue.length), 0, {q, rematch:true});
    head = back ? 'Overruled. This rule comes back later in the race.' : 'Overruled. This rule will open your next race.'; beep(330, .12); setTimeout(() => beep(262, .18), 110);
  }
  $('#quizhead').textContent = head; $('#quizwhy').textContent = q.why;
  const xi = q.d.indexOf(cur.opts[i].text); show('#quizx', !!reviewList && !ok && !!q.x && xi >= 0); if (reviewList && !ok && q.x && xi >= 0) $('#quizx').textContent = 'Your answer: ' + q.x[xi];
  const a = $('#quizsrc'); a.textContent = q.src; a.href = q.url;
  $('#quizcard').className = 'card ' + (ok ? 'good' : 'bad');
  show('#quizbonus', false); show('#quizbar', false); show('#quizout', true);
  state = 'quizdone'; $('#quizgo').textContent = reviewList ? (reviewI >= reviewList.length ? 'Finish review' : 'Next rule') : 'Back to the race'; $('#quizgo').focus(); if (!reviewList) hud(true);
}
/* a rival who answers right may object to whoever is just ahead; holding an Objection of your own blocks it */
function rivalObjection(r) {
  const cands = rivals.filter(o => o !== r && !o.done && o.z - r.z > 4 && o.z - r.z < 70).map(o => ({o, gap:o.z - r.z})); const pg = dist - r.z;
  if (pg > 4 && pg < 70 && ccNow >= 100 && attacks < 2 && incomingT <= 0 && spinP <= 0 && dist < finishS() - 250) cands.push({o:null, gap:pg});
  if (!cands.length) return; cands.sort((a, b) => a.gap - b.gap); const tg = cands[0].o;
  if (tg) { tg.slowT = 2.2; tg.spinT = 1.1; tg.boostT = 0; } else { attacks++; incomingT = 1.1; incomingFrom = r.name; banner('Objection incoming'); beep(980, .09, 'square'); setTimeout(() => beep(980, .09, 'square'), 180); }
}
function addBoost(t) { boostT = Math.min(boostT + t, 5); }
function resume() {
  if (state !== 'quizdone') return;
  if (reviewList) return reviewNext();
  show('#quiz', false); state = 'race'; Music.duck(false);
  if (cur.ok) { addBoost(cur.boost); if (streak >= 3) banner(streak + ' in a row'); }
  cur = null;
}
function useItem() {
  if (state !== 'race' || !items.length) return;
  const it = items.shift(), ahead = rivals.filter(r => r.z > dist && !r.done).sort((a, b) => a.z - b.z)[0];
  if (it === 'Nitro') { addBoost(3); toast('Nitro', ''); }
  else if (ahead) { ahead.slowT = 2.6; ahead.spinT = 1.1; ahead.boostT = 0; toast('Objection', ahead.name + ' spins out'); }
  else { addBoost(1.6); toast('Objection', 'Clear road: boost'); }
  beep(520, .08, 'square'); hud(true);
}
function finish() {
  state = 'finish'; finT = 0;
  const place = finalPlace = rivals.filter(r => r.done).length + 1;
  const ids = [...new Set(log.map(l => l.q.id))], stat = {}; ids.forEach(id => { const ls = log.filter(l => l.q.id === id); stat[id] = ls[0].ok ? 'first' : ls.some(l => l.ok) ? 'recovered' : 'missed'; });
  const first = ids.filter(id => stat[id] === 'first').length, rec = ids.filter(id => stat[id] === 'recovered').length, miss = ids.filter(id => stat[id] === 'missed').length;
  const t = today(); if (!save.days.includes(t)) save.days.push(t); save.days = save.days.filter(x => x > t - 14);
  let newBest = false;
  if (raceDaily) { if (save.daily) save.daily.done = true; }
  else { const best = save.best[track.id]; if (!best || place < best) { save.best[track.id] = place; newBest = !!best; } const tr = save.tr[track.id] || (save.tr[track.id] = {}); if (place <= 3) tr.p = 1; if (place === 1) tr.w = 1; if (ids.length >= 6 && first / ids.length >= .8) tr.a = 1; }
  persist();
  banner(place === 1 ? 'You win' : 'Finish'); beep(880, .15); setTimeout(() => beep(1320, .3), 150);
  setTimeout(() => {
    if (state !== 'finish') return;
    ['#hud', '#touch', '#toast', '#quiz', '#fx'].forEach(s => show(s, false));
    $('#rplace').textContent = ord(place); $('#racc').textContent = first + '/' + ids.length;
    $('#rtime').textContent = Math.floor(raceT / 60) + ':' + String(Math.floor(raceT % 60)).padStart(2, '0'); $('#rtrack').textContent = raceDaily ? "Today's Docket" : track.name;
    $('#rsum').textContent = (newBest ? 'New best finish. ' : '') + first + ' right first time, ' + rec + ' recovered on the rematch, ' + miss + ' still to review. Missed rules return tomorrow; a rule counts as held once you get it right on a later day.';
    const todo = ids.filter(id => stat[id] !== 'first').map(id => byId[id]); show('#rreview', todo.length > 0); $('#rreview').onclick = () => startReview(todo, false, 'results');
    const rep = $('#report'); rep.textContent = '';
    if (!ids.length) rep.append(el('p', 'note', 'You did not reach any docket boxes this race, so there are no rules to review.'));
    const row = id => { const q = byId[id], st = stat[id], picks = log.filter(x => x.q.id === id && !x.ok).map(x => x.chose);
      const r = el('div', 'rep'); r.append(el('span', 'chip ' + (st === 'missed' ? 'miss' : st === 'recovered' ? 'rec' : 'ok'), st === 'missed' ? 'Review' : st === 'recovered' ? 'Recovered' : 'First try'));
      const b = el('div'); b.append(el('h4', '', q.q), el('p', '', (q.app ? '' : q.a + '. ') + q.why));
      const sr = el('p', 'src', SUBJECT[q.t] + ' · '), a = el('a', '', q.src); a.href = q.url; a.target = '_blank'; a.rel = 'noopener'; sr.append(a); b.append(sr);
      if (q.x) { const ul = el('ul', 'opts'); const li = (mark, cls, text, note, mine) => { const i = el('li', cls); i.append(el('b', '', mark), el('span', '', text)); if (mine) i.append(el('em', '', 'your answer')); if (note) i.append(el('small', '', note)); ul.append(i); };
        li('✓', 'yes', q.a, '', false); q.d.forEach((d, k) => li('✗', 'no', d, q.x[k], picks.includes(d)));
        if (st === 'first') b.append(ul); else { const dt = el('details', 'whynot'); dt.open = true; dt.append(el('summary', '', 'Why the other options are wrong'), ul); b.append(dt); } }
      else if (picks.length) sr.append(' · you chose: ' + picks[0]);
      r.append(b); return r; };
    ids.filter(id => stat[id] === 'missed').forEach(id => rep.append(row(id))); ids.filter(id => stat[id] === 'recovered').forEach(id => rep.append(row(id)));
    const okIds = ids.filter(id => stat[id] === 'first'); if (okIds.length) { const dt = el('details', 'okrules'); dt.append(el('summary', '', 'Right first time: ' + okIds.length + ' rules')); okIds.forEach(id => dt.append(row(id))); rep.append(dt); }
    show('#results', true); $('#results').scrollTop = 0; $('#again').focus(); state = 'results'; Music.stop();
  }, 3600);
}

/* ---------- update ---------- */
const tmpP = new T.Vector3();
function ambient(dt) {
  live.boxes.forEach((row, i) => { row.hideT = Math.max(0, row.hideT - dt); row.m.forEach((b, j) => { b.visible = row.hideT <= 0; b.rotation.y = clock * 1.6 + j; b.rotation.x = clock * .9 + i; b.position.y = frame(row.s, F2).p.y + 2.5 + Math.sin(clock * 3 + j * 2) * .35; }); });
  if (live.padTex) live.padTex.offset.y = (clock * 1.6) % 1;
  for (const b of live.bagels) { b.m.visible = !b.gone; if (!b.gone) { frame(b.s, F2); b.m.position.copy(F2.p).addScaledVector(F2.r, b.d * HALF).setY(F2.p.y + 1.7 + Math.sin(clock * 3 + b.ph) * .18); b.m.rotation.y = clock * 2.4 + b.ph * .5; } }
  if (live.blimp) { const a = clock * .03; live.blimp.position.set((S.minX + S.maxX) / 2 + Math.cos(a) * 520, 230, (S.minZ + S.maxZ) / 2 + Math.sin(a) * 380); live.blimp.rotation.y = -a + Math.PI; }
  if (live.water) { live.water.offset.x = clock * .004; live.water.offset.y = clock * .007; }
  live.clouds.forEach(c => { c.position.x += dt * 6; if (c.position.x > 1700) c.position.x = -1700; });
  if (live.train) { live.train.position.x += dt * 78; if (live.train.position.x > 1000) live.train.position.x = -1150; }
  if (live.stars) live.stars.material.opacity = .7 + Math.sin(clock * 2) * .15;
  for (const s of live.steam) if (Math.random() < dt * 4) emit(s, (Math.random() - .5) * .8, 2.2 + Math.random() * 1.5, (Math.random() - .5) * .8, th.night > .6 ? '#4a5068' : '#c9ccd2', 1.8, 2.4, -.2, 2.2, .07);
  for (const b of live.blink) if (Math.random() < dt * 14) emit(b.p, 0, 0, 0, Math.sin(clock * 9 + b.ph) > 0 ? '#ff2a3d' : '#2a6bff', 5, .12, 0, 0, .9);
  stepParticles(dt);
}
function update(dt) {
  clock += dt; if (!world) return;
  if (state === 'quiz') { quizT += dt; $('#quizbar i').style.transform = 'scaleX(' + Math.max(0, 1 - quizT / cur.quick) + ')'; if (quizT > cur.quick) show('#quizbonus', false); return; }
  if (state === 'menu' || state === 'results' || state === 'quizdone') return;
  if (state === 'intro') { introT += dt; if (introT >= 3.3) beginCount(); return; }
  if (state === 'count') {
    if (keys.drift && !startPress) startPress = countT;
    const before = Math.ceil(countT); countT -= dt; const now = Math.ceil(countT);
    if (now !== before && now > 0 && now <= 3) beep(440, .08);
    $('#count').textContent = countT > 3 ? '' : Math.max(1, now);
    live.lights.forEach((l, i) => l.material.color.set(countT <= 3 - i ? '#ff3b3b' : '#33363f'));
    if (countT <= 0) { state = 'race'; show('#count', false); beep(880, .25); live.lights.forEach(l => l.material.color.set('#3ddc8f')); if (startPress && startPress <= .5) { addBoost(1.3); banner('Rocket start'); setTimeout(() => beep(1180, .2), 120); } else banner('Go'); }
    return;
  }
  const racing = state === 'race';
  if (racing) raceT += dt; else finT += dt;
  frame(dist, F0); const sp = speed / MAXS, steer = racing ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0;
  /* drift: hop in (Shift/Z or trail-brake), hold a slide to charge mini-turbo, release to snap out. Boost is earned, not given. */
  const wantDrift = racing && airT < 0 && sp > .38 && (keys.drift || (keys.brake && steer && sp > .5));
  if (wantDrift) { if (!driftDir && steer) { driftDir = steer; driftT = 0; hop = HOP; slip += steer * .22; } }
  else if (driftDir) {
    if (driftT > 2.05) { addBoost(1.45); beep(1080, .14); toast('Super mini-turbo', ''); }
    else if (driftT > 1.25) { addBoost(1.05); beep(900, .12); }
    else if (driftT > .58) { addBoost(.48); beep(760, .1); }
    slip -= driftDir * .35; driftDir = 0; driftT = 0;
  }
  if (driftDir) {
    const was = driftT, sliding = Math.abs(d) < (WALL - 1.6) / HALF && (Math.abs(F0.k) > .0035 || steer === driftDir || (steer && steer !== driftDir));
    if (sliding) driftT += dt; else driftT = Math.max(0, driftT - dt * .35);
    if (was <= .58 && driftT > .58) beep(1040, .05, 'square');
    if (was <= 1.25 && driftT > 1.25) beep(1400, .07, 'square');
    if (was <= 2.05 && driftT > 2.05) beep(1680, .09, 'square');
  }
  const eff = (driftDir ? driftDir * .52 + steer * .62 : steer) * (airT >= 0 ? .32 : 1);
  if (airT >= 0) {
    airT += dt;
    if (keys.drift && !trick && airT < AIR - .1) { trick = true; beep(1250, .07, 'square'); setTimeout(() => beep(1560, .09, 'square'), 70); }
    if (airT >= AIR) {
      airT = -1;
      if (racing) {
        if (trick) { addBoost(1.15); toast('Trick landing', ''); beep(520, .08, 'square'); for (let i = 0; i < 14; i++) { worldPos(dist - 1, d + (Math.random() - .5) * .25, .3, tmpP); emit(tmpP, (Math.random() - .5) * 9, 2 + Math.random() * 4, (Math.random() - .5) * 9, '#f3efe2', .6, .45, 8); } }
        else { speed *= .97; beep(400, .05); }
      }
    }
  }
  /* weight: steering bites slowly, unwinds faster; high speed understeers unless you drift */
  const bite = driftDir ? 7.2 : (Math.abs(eff) < Math.abs(steerV) ? 8.5 : 4.2);
  steerV = lerp(steerV, eff, 1 - Math.exp(-dt * bite));
  const grip = driftDir ? .52 : Math.max(.34, .9 - .42 * sp * sp);
  const yaw = steerV * (driftDir ? 1.08 : .68) * grip;
  const gOut = F0.k * speed * speed * GFORCE;
  const wantSlip = yaw * 1.15 - gOut + (driftDir ? driftDir * (.18 + .22 * Math.min(sp, 1)) : 0);
  const slipK = airT >= 0 ? 1.6 : (driftDir ? 3.4 : (keys.brake ? 5.5 : 7.8));
  slip = lerp(slip, wantSlip, 1 - Math.exp(-dt * slipK));
  if (airT >= 0) slip *= Math.exp(-dt * .8);
  d += slip * dt;
  const lim = (WALL - 1.5) / HALF;
  if (Math.abs(d) > lim) {
    d = Math.sign(d) * lim; slip *= .15;
    if (speed > MAXS * .4) {
      speed -= MAXS * (1.35 + .9 * sp) * dt;
      if (Math.random() < dt * 48) { worldPos(dist, d + Math.sign(d) * .1, .6, tmpP); emit(tmpP, (Math.random() - .5) * 6, 3 + Math.random() * 4, (Math.random() - .5) * 6, '#ffd166', .5, .4, 14); }
    }
  }
  stunT = Math.max(0, stunT - dt); boostT = Math.max(0, boostT - dt); hop = Math.max(0, hop - dt);
  const cap = MAXS * (boostT > 0 ? 1.26 : 1);
  if (!racing) speed = Math.max(MAXS * .25, speed - MAXS * .4 * dt);
  else if (keys.brake && airT < 0) { speed = Math.max(0, speed - MAXS * (1.55 + .35 * sp) * dt); slip += steer * dt * 1.1; }
  else if (speed > cap) speed = Math.max(cap, speed - ACCEL * 1.35 * dt);
  else if (stunT <= 0 && airT < 0) {
    const load = 1 - Math.pow(Math.min(speed / Math.max(cap, 1), 1), 2.15);
    speed = Math.min(cap, speed + ACCEL * (boostT > 0 ? 1.85 : 1) * (.38 + .62 * load) * dt);
    if (driftDir) speed -= MAXS * .12 * dt;
  } else if (airT >= 0) speed = Math.max(speed * (1 - dt * .08), speed - ACCEL * .15 * dt);
  const prev = dist; dist += speed * dt;

  rivals.forEach(r => {
    r.boostT = Math.max(0, r.boostT - dt); r.slowT = Math.max(0, r.slowT - dt); r.spinT = Math.max(0, r.spinT - dt);
    const gap = (r.z - dist) / S.len, rubber = clamp(1 - gap * .8, .94, 1.06);
    const straight = r.slot === 3 ? (Math.abs(r.kA || 0) < .003 ? 1.02 : .985) : 1, target = MAXS * r.k * RB[ccNow] * rubber * straight * (r.slowT > 0 ? .5 : r.boostT > 0 ? 1.24 : 1) * (r.done ? .6 : 1);
    r.speed += Math.sign(target - r.speed) * Math.min(Math.abs(target - r.speed), ACCEL * 1.1 * dt);
    r.z += r.speed * dt;
    { frame(r.z + 28, F2); r.kA = F2.k; const style = r.slot; let tgt = LANES[r.lane] * .55 + clamp(F2.k * (style === 0 ? 70 : style === 2 ? 30 : 48), -.5, .5);
      if (style === 1 && live.pads.length) { const pd = live.pads.find(p => { const ds = ((p.s - r.z) % S.len + S.len) % S.len; return ds < 70; }); if (pd) tgt = pd.d; }
      if (Math.abs(r.z - dist) < 9 && Math.abs(r.off - d) * HALF < 3.4) tgt += (r.off >= d ? 1 : -1) * .35;
      tgt = clamp(tgt, -.72, .72); r.off += Math.sign(tgt - r.off) * Math.min(Math.abs(tgt - r.off), dt * .55); r.steer = lerp(r.steer || 0, clamp((tgt - r.off) * 6, -1, 1), 1 - Math.exp(-dt * 6)); }
    if (r.next < GPL * LAPS && r.z >= gateS(r.next)) { if (Math.random() < r.acc) { r.boostT = 2.2 + (r.slot === 4 && Math.random() < .3 ? 1.2 : 0); if (racing && Math.random() < .3) rivalObjection(r); } else r.slowT = .6; r.next++; r.lane = Math.floor(Math.random() * 3); }
    if (!r.done && r.z >= finishS()) r.done = raceT || .001;
    if (racing && Math.abs(r.z - dist) < 3.8 && Math.abs(r.off - d) * HALF < 2.5) { const bump = (d < r.off ? -1 : 1); d += bump * dt * .9; slip += bump * .85; if (r.z > dist && speed > r.speed) speed = r.speed * .96; }
  });

  if (incomingT > 0) { incomingT -= dt; if (incomingT <= 0 && racing) { const i = items.indexOf('Objection'); if (i >= 0) { items.splice(i, 1); toast('Overruled', 'Your Objection blocked ' + incomingFrom); beep(880, .12); hud(true); } else { spinP = .9; speed *= .55; boostT = 0; toast('Sustained', incomingFrom + ' spun you out'); beep(200, .25, 'sawtooth'); } } }
  spinP = Math.max(0, spinP - dt);
  if (racing) {
    const lead = rivals.find(r => r.z - dist > 5 && r.z - dist < 22 && Math.abs(r.off - d) * HALF < 2.4); slipT = lead && boostT <= 0 ? slipT + dt : Math.max(0, slipT - dt * 2);
    if (slipT > 1.45) { slipT = 0; addBoost(.85); toast('Slipstream', ''); beep(700, .08); }
    if (gateIdx < GPL * LAPS && dist >= gateS(gateIdx)) {
      const row = live.boxes[gateIdx % GPL]; let hit = 0; LANES.forEach((l, i) => { if (Math.abs(l - d) < Math.abs(LANES[hit] - d)) hit = i; }); gateIdx++;
      { row.hideT = 2.5; const p = row.m[hit].position; for (let i = 0; i < 46; i++) emit(p, (Math.random() - .5) * 16, Math.random() * 14, (Math.random() - .5) * 16, Math.random() < .6 ? '#f6c433' : '#ffffff', .6 + Math.random() * .5, .9, 20); askQuestion(); }
    }
    for (const b of live.bagels) { const ds = ((dist - b.s) % S.len + S.len) % S.len; if (b.gone) { if (ds > 120 && ds < S.len - 60) b.gone = false; } else if (((b.s - prev) % S.len + S.len) % S.len <= dist - prev + 1.6 && Math.abs(b.d - d) * HALF < 2.5) { b.gone = true; bagels++; beep(880 + bagels * 90, .07, 'square'); for (let i = 0; i < 8; i++) emit(b.m.position, (Math.random() - .5) * 8, 3 + Math.random() * 5, (Math.random() - .5) * 8, '#ffe2a0', .45, .5, 14); if (bagels >= 5) { bagels = 0; addBoost(1.2); banner('Bagel boost'); } } }
    if (dist >= jumpS(jumpIdx)) { jumpIdx++; if (speed > MAXS * .45) { airT = 0; trick = false; keys.drift = false; beep(640, .12); setTimeout(() => beep(960, .16), 90); } }
    if (dist >= padS(padIdx)) { const p = live.pads[padIdx % live.pads.length]; padIdx++; if (Math.abs(p.d - d) * HALF < 3.6) { addBoost(1.0); beep(820, .1); } }
    const lap = Math.min(LAPS, Math.floor(Math.max(0, dist) / S.len) + 1);
    if (lap !== lastLap) { lastLap = lap; banner(lap === LAPS ? 'Final lap' : 'Lap ' + lap); beep(700, .12); if (lap === LAPS) Music.faster(); }
    if (state === 'race' && dist >= finishS()) finish();
  } else if (Math.random() < dt * 60) { worldPos(dist + 10, (Math.random() - .5) * 2, 12 + Math.random() * 6, tmpP); emit(tmpP, (Math.random() - .5) * 8, -2, (Math.random() - .5) * 8, ['#f6c433', '#e2532d', '#3ddc8f', '#3d8bfd', '#ffffff'][Math.random() * 5 | 0], .7, 3, 6); }

  /* trail effects */
  if (driftDir) for (const s of [-1, 1]) if (Math.random() < dt * 50) { worldPos(dist - 1.6, d + s * 1.2 / HALF, .3, tmpP); emit(tmpP, (Math.random() - .5) * 4, 2 + Math.random() * 3, (Math.random() - .5) * 4, driftT > 2.05 ? '#c77dff' : driftT > 1.25 ? '#ff8a3d' : driftT > .58 ? '#39e5ff' : '#f3efe2', driftT > .58 ? .7 : .4, .35, 9); }
  if (boostT > 0 && Math.random() < dt * 40) { worldPos(dist - 3.2, d, .9, tmpP); emit(tmpP, (Math.random() - .5) * 2, Math.random() * 2, (Math.random() - .5) * 2, Math.random() < .5 ? '#ffd166' : '#ff7a1a', 1, .35, 0, -2); }
  Music.engine(Math.min(1.3, speed / MAXS), racing && state === 'race');
  hud(false);
}
function worldPos(s, dd, h, out) { frame(s, F2); return out.copy(F2.p).addScaledVector(F2.r, dd * HALF).setY(F2.p.y + h); }

/* ---------- camera and per-frame placement ---------- */
const camP = new T.Vector3(), camL = new T.Vector3(), wantP = new T.Vector3(), wantL = new T.Vector3();
let fov = 62, camLat = 0, camOrb = 0, camBack = 8.6;
function placeAll(dt) {
  const base = camera.aspect < 1 ? 78 : 62;
  if (state === 'intro') {
    const seg = Math.min(2, Math.floor(introT / 1.1)), spots = [S.jumps[0] - 90, S.tunnel ? S.tunnel[0] - 80 : S.len * .5, S.jumps[S.jumps.length - 1] - 150], s = spots[seg] + (introT - seg * 1.1) * 75;
    frame(s, F1); camP.copy(F1.p).addScaledVector(F1.r, seg % 2 ? -19 : 19).setY(F1.p.y + 11 + seg * 3); frame(s + 70, F1); camL.copy(F1.p).setY(F1.p.y + 3);
    live.player.g.visible = false; live.karts.forEach(k => k.g.visible = false); camInit = true; fov = base + 6;
  } else if (state === 'menu' || state === 'results') {
    const s = clock * 26; frame(s, F1); wantP.copy(F1.p).addScaledVector(F1.r, 26).setY(F1.p.y + 24 + Math.sin(clock * .2) * 6); frame(s + 70, F1); wantL.copy(F1.p).setY(F1.p.y + 6);
    live.player.g.visible = false; live.karts.forEach(k => k.g.visible = false);
    camP.lerp(wantP, camInit ? 1 - Math.exp(-dt * 2) : 1); camL.lerp(wantL, camInit ? 1 - Math.exp(-dt * 2) : 1); camInit = true; fov = lerp(fov, base, .05);
  } else {
    const sp = speed / MAXS, pk = live.player; pk.g.visible = true;
    const air = airT >= 0 ? airT / AIR : 0, yaw = steerV * .16 + driftDir * .38 + clamp(slip, -1.4, 1.4) * .26 + (air ? air * air * (3 - 2 * air) * Math.PI * (trick ? 4 : 2) : 0) + (spinP > 0 ? (1 - spinP / .9) * Math.PI * 4 : 0), lift = (hop > 0 ? Math.sin((1 - hop / HOP) * Math.PI) * .35 : 0) + (air ? Math.sin(air * Math.PI) * 4.6 : 0);
    const blink = stunT > 0 && Math.floor(clock * 14) % 2; pk.body.visible = !blink;
    placeKart(pk, dist, d, yaw, -steerV * .05 - driftDir * .08 - clamp(slip, -1.2, 1.2) * .11, lift + (speed > 1 ? Math.sin(clock * 38) * .015 : 0) + (state === 'finish' && finalPlace <= 3 ? Math.abs(Math.sin(finT * 7)) * .9 : 0));
    pk.wheels.forEach(w => w.g.rotation.x += speed * dt / w.r); pk.pivots.forEach(p => p.rotation.y = -steerV * .4); pk.head.rotation.y = -steerV * .45; pk.head.rotation.z = steerV * .12; if (pk.g.userData.tassel) pk.g.userData.tassel.rotation.z = Math.sin(clock * 9) * .25 * sp + steerV * .5; if (pk.g.userData.scarf) { pk.g.userData.scarf.rotation.x = -.15 - Math.min(1.2, sp) * .28 + Math.sin(clock * 16) * .06 * sp; pk.g.userData.scarf.rotation.y = steerV * .4; }
    pk.flames.forEach(f => { f.visible = boostT > 0; f.scale.set(1, .7 + Math.random() * .7, 1); });
    rivals.forEach(r => { const k = r.kart; k.g.visible = true; placeKart(k, r.z, r.off, r.spinT > 0 ? (1.1 - r.spinT) / 1.1 * Math.PI * 4 : 0, 0, (r.spinT > 0 ? Math.sin(r.spinT * 3) * .4 + .3 : 0) + jumpLift(r.z)); k.wheels.forEach(w => w.g.rotation.x += r.speed * dt / w.r); k.head.rotation.y = -(r.steer || 0) * .5 + Math.sin(clock * 1.3 + r.k * 40) * .12; k.pivots.forEach(pv => pv.rotation.y = -(r.steer || 0) * .4); k.body.rotation.z = -(r.steer || 0) * .06; k.flames.forEach(f => { f.visible = r.boostT > 0; f.scale.set(1, .7 + Math.random() * .7, 1); }); k.shout.visible = r.spinT > 0; k.tag.visible = false; }); { const near = rivals.filter(r => r.z - dist > 10 && r.z - dist < 60 && r.spinT <= 0).sort((a, b) => a.z - b.z)[0]; if (near && state === 'race') near.kart.tag.visible = true; }
    const kp = pk.g.position;
    if (state === 'count') { const p = clamp((4.2 - countT) / 3.6, 0, 1), e = p * p * (3 - 2 * p), ang = lerp(2.6, 0, e), rad = lerp(15, camera.aspect < 1 ? 12.5 : 10.4, e); frame(dist, F1); wantP.copy(kp).addScaledVector(F1.t, -Math.cos(ang) * rad).addScaledVector(F1.r, Math.sin(ang) * rad).setY(kp.y + lerp(2.2, 4.4, e)); wantL.copy(kp).addScaledVector(F1.t, lerp(0, 12, e)).setY(kp.y + lerp(1.4, 1.8, e)); camP.copy(wantP); camL.copy(wantL); camInit = true; camLat = d * HALF * .9; camOrb = 0; camBack = camera.aspect < 1 ? 12.5 : 10.4; fov = base; }
    else if (state === 'finish') { const ang = Math.PI + finT * .9, rad = lerp(camBack, 13, Math.min(1, finT)); frame(dist, F1); wantP.copy(kp).addScaledVector(F1.t, Math.cos(ang) * rad).addScaledVector(F1.r, Math.sin(ang) * rad).setY(kp.y + 4.2); wantL.copy(kp).setY(kp.y + 1.5); camP.copy(wantP); camL.copy(wantL); fov = lerp(fov, base - 6, .05); }
    else {
      const back = (camera.aspect < 1 ? 12.5 : 10.4) + (boostT > 0 ? .8 : 0), orbit = 0;
      camLat = lerp(camLat, d * HALF * .9 - driftDir * 1.2 - clamp(slip, -1, 1) * 1.4, 1 - Math.exp(-dt * 3.4)); camOrb = lerp(camOrb, orbit, 1 - Math.exp(-dt * 3)); camBack = lerp(camBack, back, 1 - Math.exp(-dt * 4));
      frame(dist - camBack, F1); camP.copy(F1.p).addScaledVector(F1.r, camLat + camOrb * 9).setY(F1.p.y + 4.5 + camOrb * camOrb * 3);
      frame(dist + 16 + (ccNow - 50) * .05, F1); camL.copy(F1.p).addScaledVector(F1.r, lerp(camLat, d * HALF, .5)).setY(F1.p.y + 1.9); camInit = true;
      fov = lerp(fov, base + Math.min(sp, 1) * (5 + ccNow * .035) + (boostT > 0 ? 6 : 0), 1 - Math.exp(-dt * 4));
    }
  }
  camera.position.copy(camP); if (boostT > 0 && state === 'race' && !REDUCE) { camera.position.x += (Math.random() - .5) * .04; camera.position.y += (Math.random() - .5) * .04; }
  camera.up.set(0, 1, 0); camera.lookAt(camL); if (state === 'race') camera.rotateZ(-steerV * .01 - driftDir * .018 - clamp(slip, -1.2, 1.2) * .02);
  if (Math.abs(camera.fov - fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  live.sky.position.copy(camP); if (live.stars) live.stars.position.copy(camP);
  live.sun.target.position.copy(camL); live.sun.position.copy(camL).addScaledVector(live.sunDir, 220);
  live.fill.position.copy(camP); live.fill.target.position.copy(camL);
  if (live.head) { const kp = live.player.g.position; frame(dist + 2, F1); live.head.position.copy(kp).setY(kp.y + 1.6); frame(dist + 30, F1); live.head.target.position.copy(F1.p).addScaledVector(F1.r, d * HALF); live.head.visible = live.player.g.visible; }
  pMat.uniforms.scale.value = H * renderer.getPixelRatio() * .9;
}

/* ---------- 2D overlay: minimap and speed lines ---------- */
function overlay() {
  const w = fx.width, h = fx.height, k = w / W; fxc.clearRect(0, 0, w, h);
  if (state === 'menu' || state === 'results') return;
  if (boostT > 0 && state === 'race' && !REDUCE) { fxc.strokeStyle = 'rgba(255,255,255,.4)'; fxc.lineWidth = 2 * k; for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, r1 = Math.min(w, h) * (.36 + Math.random() * .2), r2 = r1 + 90 * k; fxc.beginPath(); fxc.moveTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1 * .8); fxc.lineTo(w / 2 + Math.cos(a) * r2, h / 2 + Math.sin(a) * r2 * .8); fxc.stroke(); } }
  const size = (COARSE ? 92 : 150) * k, pad = 14 * k, ox = COARSE ? pad : w - size - pad, oy = COARSE ? 96 * k : h - size - pad - (COARSE ? 0 : 46 * k);
  const sc = size / Math.max(S.maxX - S.minX, S.maxZ - S.minZ), mx = p => ox + size / 2 + (p.x - (S.minX + S.maxX) / 2) * sc, my = p => oy + size / 2 + (p.z - (S.minZ + S.maxZ) / 2) * sc;
  fxc.lineJoin = 'round'; fxc.beginPath(); for (let i = 0; i <= NS; i += 10) { const p = S.P[i % NS]; i ? fxc.lineTo(mx(p), my(p)) : fxc.moveTo(mx(p), my(p)); } fxc.closePath();
  fxc.strokeStyle = 'rgba(23,25,30,.85)'; fxc.lineWidth = 9 * k; fxc.stroke(); fxc.strokeStyle = '#f3efe2'; fxc.lineWidth = 3.5 * k; fxc.stroke();
  live.boxes.forEach(b => { frame(b.s, F2); fxc.fillStyle = '#f6c433'; fxc.fillRect(mx(F2.p) - 3 * k, my(F2.p) - 3 * k, 6 * k, 6 * k); });
  rivals.forEach(r => { frame(r.z, F2); fxc.fillStyle = r.color; fxc.beginPath(); fxc.arc(mx(F2.p), my(F2.p), 4 * k, 0, 7); fxc.fill(); });
  frame(dist, F2); fxc.fillStyle = '#f6c433'; fxc.strokeStyle = '#17191e'; fxc.lineWidth = 2 * k; fxc.beginPath(); fxc.arc(mx(F2.p), my(F2.p), 6 * k, 0, 7); fxc.fill(); fxc.stroke();
}

/* ---------- HUD helpers ---------- */
const ord = n => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || Math.floor(n % 100 / 10) === 1 ? 0 : n % 10]);
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function show(sel, on) { $(sel).classList.toggle('hidden', !on); }
let hudLast = '', toastT = 0, bannerT = 0;
const ICON = {
  Nitro:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M26 4c2 8-6 11-6 19 0 2 1 4 2 5-5-1-8-6-7-11C9 21 7 27 7 31c0 8 7 14 17 14s17-6 17-14c0-11-9-14-15-27z" fill="#ff7a1a"/><path d="M24 24c1 5-4 6-4 11 0 3 2 6 5 6s6-3 6-7c0-5-5-6-7-10z" fill="#ffd166"/></svg>',
  Objection:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l5 8 9-4-1 10 10 2-7 7 7 7-10 2 1 10-9-4-5 8-5-8-9 4 1-10-10-2 7-7-7-7 10-2-1-10 9 4z" fill="#e2323d"/><rect x="21" y="12" width="6" height="15" rx="3" fill="#fff"/><circle cx="24" cy="33" r="3.4" fill="#fff"/></svg>'
};
function hud(force) {
  const pos = finalPlace || 1 + rivals.filter(r => r.z > dist).length, lap = Math.min(LAPS, Math.floor(Math.max(0, dist) / S.len) + 1), mph = Math.round(speed / MAXS * CC[ccNow].mph);
  const sig = pos + '|' + lap + '|' + streak + '|' + items.join() + '|' + mph + '|' + bagels;
  if (!force && sig === hudLast) return; hudLast = sig;
  if (hud.pos !== pos) { const up = hud.pos && pos < hud.pos; hud.pos = pos; const bp = $('#bigpos'); bp.classList.remove('up', 'down'); void bp.offsetWidth; if (up !== undefined && state === 'race') bp.classList.add(up ? 'up' : 'down'); } $('#pos').textContent = pos; $('#posn').textContent = ord(pos).replace(/\d+/, ''); $('#lap').textContent = lap; $('#streak').textContent = streak; $('#mph').textContent = mph; $('#bagels').textContent = bagels;
  const key = items.join();
  if (key !== hud.items) { const first = !hud.items || items.length > (hud.items ? hud.items.split(',').length : 0); hud.items = key; const it = $('#item'); it.classList.toggle('empty', !items.length); $('#itemicon').innerHTML = items.length ? ICON[items[0]] : ''; $('#itemname').textContent = items.length ? items[0] : 'No item'; $('#itemmore').textContent = items.length > 1 ? '+' + (items.length - 1) : ''; if (items.length && first) { it.classList.remove('win'); void it.offsetWidth; it.classList.add('win'); } }
}
function toast(head, body) { const t = $('#toast'); t.textContent = ''; t.append(el('b', '', head), body); show('#toast', true); clearTimeout(toastT); toastT = setTimeout(() => show('#toast', false), 2600); }
function banner(text) { const b = $('#banner'); b.textContent = text; b.classList.remove('hidden', 'go'); void b.offsetWidth; b.classList.add('go'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.add('hidden'), 1500); }

/* ---------- sound: effects, engine note and an original looping soundtrack ---------- */
let ac = null;
function audio() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { unlock(); const pr = ac.resume(); if (pr && pr.catch) pr.catch(() => {}); } } catch (e) {} }
/* a silent clip played from the click also unlocks audio on phones and in embedded frames */
let unlockEl = null;
function unlock() {
  try {
    if (!unlockEl) { const n = 2205, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); unlockEl = new Audio(URL.createObjectURL(new Blob([buf], {type:'audio/wav'}))); unlockEl.setAttribute('playsinline', ''); }
    const pr = unlockEl.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
function soundLabel() { const b = $('#snd'); if (!b) return; b.textContent = save.mute ? 'Sound off' : !ac ? 'Sound unavailable' : ac.state === 'running' ? 'Sound on' : 'Tap for sound'; }
for (const ev of ['click', 'pointerup', 'keydown', 'touchend']) window.addEventListener(ev, () => { if (ac && ac.state !== 'running') { unlock(); const pr = ac.resume(); if (pr && pr.then) pr.then(soundLabel, soundLabel); } }, true);
setInterval(soundLabel, 1000);
function beep(f, dur, type) {
  if (!ac || save.mute) return;
  try { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.07, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur); } catch (e) {}
}
const Music = (() => {
  const CH = {maj:{C:[48, 52, 55], Am:[45, 48, 52], F:[41, 45, 48], G:[43, 47, 50], Em:[40, 43, 47]}, min:{C:[48, 51, 55], Am:[44, 48, 51], F:[41, 44, 48], G:[43, 46, 50], Em:[39, 43, 46]}};
  const PROG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'];
  const A1 = [[0, 76, 2], [2, 79, 2], [4, 84, 3], [8, 79, 2], [10, 76, 2], [12, 74, 2], [14, 76, 2]], A2 = [[0, 72, 3], [4, 69, 2], [6, 72, 2], [8, 76, 4], [12, 74, 2], [14, 72, 2]], A3 = [[0, 77, 2], [2, 81, 2], [4, 84, 3], [8, 81, 2], [10, 77, 2], [12, 76, 2], [14, 77, 2]];
  const MEL = [A1, A2, A3, [[0, 79, 3], [4, 74, 2], [6, 79, 2], [8, 83, 4], [12, 81, 2], [14, 79, 2]], A1, A2, A3, [[0, 79, 2], [2, 81, 2], [4, 83, 2], [6, 86, 2], [8, 84, 6]],
    [[0, 81, 4], [4, 77, 2], [6, 81, 2], [8, 84, 4], [12, 81, 4]], [[0, 83, 4], [4, 79, 2], [6, 83, 2], [8, 86, 4], [12, 83, 4]], [[0, 79, 2], [2, 76, 2], [4, 79, 2], [6, 83, 2], [8, 88, 4], [12, 86, 2], [14, 83, 2]], [[0, 84, 6], [8, 81, 2], [10, 84, 2], [12, 88, 4]],
    [[0, 89, 2], [2, 88, 2], [4, 84, 2], [6, 81, 2], [8, 84, 4], [12, 81, 2], [14, 77, 2]], [[0, 86, 2], [2, 83, 2], [4, 79, 2], [6, 83, 2], [8, 86, 4], [12, 88, 2], [14, 86, 2]], [[0, 84, 8], [8, 79, 2], [10, 84, 2], [12, 88, 4]], [[0, 86, 4], [4, 83, 4], [8, 79, 2], [10, 81, 2], [12, 83, 2], [14, 86, 2]]];
  const CFG = {civpro:[150, 'maj', 0, 'square'], conlaw:[144, 'maj', -2, 'square'], contracts:[156, 'maj', 2, 'square'], crim:[132, 'min', 0, 'sawtooth'], evidence:[138, 'maj', 5, 'triangle'], property:[146, 'maj', -3, 'triangle'], torts:[152, 'maj', 3, 'square'], ny:[140, 'min', 2, 'sawtooth'], mixed:[150, 'maj', 0, 'square']};
  let timer = null, step = 0, nextT = 0, out = null, bus = null, filt = null, soft = null, noise = null, eng = null, engG = null, bpm = 150, mode = 'maj', tr = 0, wave = 'square', fast = 1;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function setup() {
    if (out) return; out = ac.createGain(); out.gain.value = save.mute ? 0 : .8; out.connect(ac.destination);
    filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 14000; filt.connect(out); bus = ac.createGain(); bus.connect(filt);
    soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2600; soft.connect(bus);
    const len = ac.sampleRate * .5; noise = ac.createBuffer(1, len, ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    eng = ac.createOscillator(); eng.type = 'sawtooth'; eng.frequency.value = 50; const ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 420; engG = ac.createGain(); engG.gain.value = 0; eng.connect(ef).connect(engG).connect(out); eng.start();
  }
  function tone(t, m, len, type, vol, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + len * .6); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(dest); o.start(t); o.stop(t + len + .03); }
  function hit(t, type, freq, vol, len) { const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(f).connect(g).connect(bus); n.start(t); n.stop(t + len + .02); }
  function kick(t) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.0001, t + .17); o.connect(g).connect(bus); o.start(t); o.stop(t + .2); }
  function play(st, t) {
    const bar = Math.floor(st / 16) % 16, s = st % 16, sd = 60 / (bpm * fast) / 4, ch = CH[mode][PROG[bar]];
    if (s % 8 === 0 || (bar % 4 === 3 && s === 14)) kick(t);
    if (s % 8 === 4) hit(t, 'bandpass', 1900, .22, .13);
    if (s % 2 === 0) hit(t, 'highpass', 7500, s % 4 === 2 ? .07 : .04, s % 4 === 2 ? .09 : .035);
    if (bar % 8 === 7 && s >= 12) hit(t, 'bandpass', 900 + s * 120, .16, .09);
    if (s % 2 === 0) tone(t, ch[0] - 12 + tr + (s % 4 === 2 ? 12 : 0) + (s === 12 ? 7 : 0), sd * 1.8, 'triangle', .2, bus);
    if (s % 4 === 2) for (const n of ch) tone(t, n + 12 + tr, sd * 1.3, 'square', .028, soft);
    for (const n of MEL[bar]) if (n[0] === s) { let m = n[1]; if (mode === 'min' && [4, 9, 11].includes(m % 12)) m--; tone(t, m + tr - 12, n[2] * sd * .95, wave, .075, soft); if (bar >= 8) tone(t, m + tr, n[2] * sd * .6, 'triangle', .03, soft); }
  }
  function tick() { if (!ac || ac.state !== 'running') return; if (nextT < ac.currentTime) nextT = ac.currentTime + .05; while (nextT < ac.currentTime + .16) { play(step, nextT); nextT += 60 / (bpm * fast) / 4; step = (step + 1) % 256; } }
  return {
    start(id) { if (!ac) return; setup(); const c = CFG[id] || CFG.mixed; bpm = c[0]; mode = c[1]; tr = c[2]; wave = c[3]; fast = 1; step = 0; nextT = ac.currentTime + .15; clearInterval(timer); timer = setInterval(tick, 25); this.duck(false); },
    stop() { clearInterval(timer); timer = null; if (engG) engG.gain.setTargetAtTime(0, ac.currentTime, .1); },
    duck(on) { if (!out) return; filt.frequency.setTargetAtTime(on ? 520 : 14000, ac.currentTime, .12); bus.gain.setTargetAtTime(on ? .5 : 1, ac.currentTime, .12); if (on) engG.gain.setTargetAtTime(0, ac.currentTime, .1); },
    faster() { fast = 1.1; },
    mute() { if (out) out.gain.setTargetAtTime(save.mute ? 0 : .8, ac.currentTime, .05); },
    engine(sp, on) { if (!engG) return; eng.frequency.setTargetAtTime(48 + sp * 105, ac.currentTime, .08); engG.gain.setTargetAtTime(on ? .035 + sp * .03 : 0, ac.currentTime, .1); }
  };
})();
save.mute = false; setCC(save.cc || 100);
function toggleSound() { save.mute = !save.mute; persist(); audio(); Music.mute(); soundLabel(); }

/* ---------- menu ---------- */
let previewT = 0;
function preview(t) { clearTimeout(previewT); if (state !== 'menu' || t === track) return; previewT = setTimeout(() => { if (state === 'menu' && t !== track) { buildWorld(t); camInit = false; $('#scene').textContent = t.place; } }, 160); }
function drawMenu() {
  const ccBox = $('#cc'); ccBox.textContent = '';
  for (const c of [50, 100, 150]) { const b = el('button', 'cc' + (c === ccNow ? ' on' : ''), c + ' cc'); b.type = 'button'; b.setAttribute('aria-pressed', c === ccNow); b.append(el('small', '', c === 50 ? 'Relaxed' : c === 100 ? 'Standard' : 'Fast')); b.addEventListener('click', () => { setCC(c); save.cc = c; persist(); drawMenu(); }); ccBox.append(b); }
  const dv = $('#drivers'); dv.textContent = '';
  DRIVERS.forEach(x => { const on = x.kind === (save.driver || 'owl'), b = el('button', 'drv' + (on ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', on); const dot = el('i'); dot.style.background = x.color; b.append(dot, x.name); b.addEventListener('click', () => { save.driver = x.kind; persist(); buildWorld(track); camInit = false; drawMenu(); }); dv.append(b); });
  const due = dueList(), t0 = today(), dl = $('#daily'); dl.textContent = '';
  const fresh = D.questions.filter(q => !save.q[q.id]).length, done = save.daily && save.daily.day === t0 && save.daily.done, week = save.days.filter(x => x > t0 - 7).length;
  const dh = el('div'); dh.append(el('h2', '', "Today's Docket"), el('p', '', (done ? 'Done for today. Race it again or pick a track. ' : '') + GPL * LAPS + ' questions from every subject: ' + due.length + ' due for review, ' + fresh + ' not met yet. Practised ' + week + ' of the last 7 days.'));
  const da = el('div', 'actions'), go = el('button', 'btn', done ? 'Race it again' : 'Race now'); go.type = 'button'; go.addEventListener('click', () => startRace(TRACKS[t0 % (TRACKS.length - 1)], true));
  const qr = el('button', 'btn alt', due.length ? 'Review ' + Math.min(10, due.length) + ' due rules, no race' : 'No rules due for review yet'); qr.type = 'button'; qr.disabled = !due.length; qr.addEventListener('click', () => startReview(due.slice(0, 10), true, 'menu'));
  da.append(go, qr); dl.append(dh, da);
  const box = $('#tracks'); box.textContent = '';
  TRACKS.forEach((t, i) => {
    const pool = poolFor(t), held = pool.filter(isHeld).length, tr = save.tr[t.id] || {};
    const b = el('button', 'track' + (t.id === 'mixed' ? ' mixed' : '')); b.type = 'button';
    b.append(el('span', 'no', String(i + 1)), el('span', 'nm', t.name), el('span', 'sub', t.subject + ' · ' + t.place));
    const h = el('span', 'held'); h.append(el('span', '', held + ' of ' + pool.length + ' rules held'), el('span', '', save.best[t.id] ? 'Best ' + ord(save.best[t.id]) : 'Not raced')); b.append(h);
    const tp = el('span', 'troph'); [['p', 'Podium'], ['w', 'Win'], ['a', '80% first try']].forEach(([k, label]) => tp.append(el('span', tr[k] ? 'on' : '', (tr[k] ? '★ ' : '☆ ') + label))); b.append(tp);
    if (!pool.length) b.disabled = true;
    b.addEventListener('click', () => startRace(t)); b.addEventListener('pointerenter', () => preview(t)); b.addEventListener('focus', () => preview(t));
    box.append(b);
  });
  const f = $('#facts'); f.textContent = '';
  (D.facts || []).forEach(x => { const dv = el('div', 'fact'); dv.append(el('dt', '', x.k)); const dd = el('dd', '', x.v + ' '), a = el('a', '', x.src); a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; dd.append(a); dv.append(dd); f.append(dv); });
  $('#note').textContent = D.note || ''; $('#scene').textContent = track.place;
}
function toMenu() { Music.stop(); state = 'menu'; rivals = []; camInit = false; ['#hud', '#touch', '#count', '#quiz', '#results', '#toast', '#banner', '#fx', '#intro'].forEach(s => show(s, false)); show('#menu', true); drawMenu(); }

/* ---------- input ---------- */
const MAP = {ArrowLeft:'left', a:'left', A:'left', ArrowRight:'right', d:'right', D:'right', ArrowDown:'brake', s:'brake', S:'brake', Shift:'drift', z:'drift', Z:'drift'};
window.addEventListener('keydown', e => {
  if (state === 'menu' || state === 'results') return;
  if (state === 'intro') { e.preventDefault(); beginCount(); return; }
  if (reviewList && e.key === 'Escape') { endReview(); return; }
  if (state === 'count' && (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && !startPress) startPress = countT;
  if (state === 'quiz') { const k = e.key.toLowerCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k); if (k.length === 1 && i >= 0) { answer(i); e.preventDefault(); } return; }
  if (state === 'quizdone') { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); resume(); } return; }
  if (MAP[e.key]) { keys[MAP[e.key]] = true; e.preventDefault(); }
  else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) useItem(); }
  else if (e.key === 'm' || e.key === 'M') toggleSound();
});
window.addEventListener('keyup', e => { if (MAP[e.key]) keys[MAP[e.key]] = false; });
window.addEventListener('blur', () => { keys.left = keys.right = keys.brake = keys.drift = false; });
ansBtns.forEach((b, i) => b.addEventListener('click', () => answer(i)));
document.querySelectorAll('#touch button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 'item') useItem(); else keys[k] = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => { if (k !== 'item') keys[k] = false; }));
});
$('#quizgo').addEventListener('click', resume); $('#quit').addEventListener('click', toMenu); $('#snd').addEventListener('click', toggleSound);
$('#again').addEventListener('click', () => startRace(track, raceDaily)); $('#quizexit').addEventListener('click', endReview); $('#intro').addEventListener('click', beginCount); $('#back').addEventListener('click', toMenu);

/* ---------- boot ---------- */
resize(); buildWorld(TRACKS[8]); toMenu();
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); ambient(dt); placeAll(dt);
  if (composer) composer.render(); else renderer.render(scene, camera);
  overlay(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__dd = {startRace, TRACKS, setCC, S,
  info() { const i = renderer.info; return {calls:i.render.calls, tris:i.render.triangles, geos:i.memory.geometries, tex:i.memory.textures}; },
  askNow(id) { qPtr = Math.min(qPtr, queue.length - 1); if (id) queue[qPtr] = {q:byId[id], rematch:false}; askQuestion(); },
  answerWrong() { if (state === 'quiz') answer(cur.opts.findIndex(o => !o.ok)); }, back() { $('#quizgo').click(); },
  answerRight() { if (state === 'quiz') answer(cur.opts.findIndex(o => o.ok)); },
  warp(f) { show('#intro', false); show('#hud', true); show('#fx', true); state = 'race'; countT = 0; dist = f * S.len; speed = MAXS; gateIdx = 99; jumpIdx = S.jumps.filter(j => j - 4 <= dist).length; padIdx = 99; rivals.forEach((r, i) => { r.z = dist + 14 + i * 9; r.next = 99; }); $('#count').classList.add('hidden'); },
  stats() { let mk = 0, sep = 1e9, cross = 0; for (let i = 0; i < NS; i++) mk = Math.max(mk, Math.abs(S.K[i])); for (let i = 0; i < NS; i += 4) for (let j = i + 60; j < NS; j += 4) { if (NS - j + i < 60) continue; const a = S.P[i], b = S.P[j], dd = Math.hypot(a.x - b.x, a.z - b.z); if (dd < sep) sep = dd; } return {len:Math.round(S.len), minRadius:Math.round(1 / mk), minSep:Math.round(sep), jumps:S.jumps.map(j => +(j / S.len).toFixed(3)), gates:live.boxes.map(b => +(b.s / S.len).toFixed(3))}; }, get state() { return state; },
  /* test hook: run the rules n steps with a perfect steerer that answers right with probability pOk */
  sim(n, pOk) { for (let i = 0; i < n && state !== 'finish' && state !== 'results'; i++) { if (state === 'quiz') { const ok = cur.opts.findIndex(o => o.ok); answer(Math.random() < pOk ? ok : (ok + 1) % 4); } if (state === 'quizdone') resume(); if (state === 'race' && items.length && Math.random() < .01) useItem(); d = 0; slip = 0; update(1 / 60); } return {state, place:1 + rivals.filter(r => r.done).length, t:Math.round(raceT), first:log.filter(l => l.ok && !l.rematch).length, asked:log.length}; },
  hold(k, on) { keys[k] = on; },
  /* a keyboard driver with human-like reaction time, for play testing */
  RB,
  bot(n, pOk, react, noDrift) { let wall = 0, f = 0, drifts = 0, air = 0; const lim = (WALL - 1.5) / HALF - .001; react = react || 7;
    for (let i = 0; i < n && state !== 'finish' && state !== 'results'; i++) {
      if (state === 'quiz') { const ok = cur.opts.findIndex(o => o.ok); answer(Math.random() < pOk ? ok : (ok + 1) % 4); } if (state === 'quizdone') resume();
      if (state === 'race') { if (items.length && Math.random() < .01) useItem();
        if (f++ % react === 0) { let ka = 0; for (let j = 0; j < 6; j++) { frame(dist + speed * (.1 + j * .1), F2); ka += F2.k; } ka /= 6; frame(dist, F2);
          const pull = F2.k * speed * speed * GFORCE, target = clamp(ka * 48, -.5, .5), pred = d + slip * .3, err = target - pred + (Math.random() - .5) * .05;
          keys.right = err > .06; keys.left = err < -.06; const need = Math.abs(pull) > .28 || Math.abs(ka) > .006; if (need && !keys.drift) drifts++; keys.drift = need && !noDrift; keys.brake = need && speed / MAXS > .72 && Math.abs(ka) > .006; }
        if (Math.abs(d) >= lim) wall++; if (airT >= 0) air++; }
      update(1 / 60); }
    keys.left = keys.right = keys.drift = keys.brake = false;
    return {state, place:finalPlace || 1 + rivals.filter(r => r.done).length, t:Math.round(raceT), wallSec:+(wall / 60).toFixed(1), drifts, airSec:+(air / 60).toFixed(1)}; }};
})();

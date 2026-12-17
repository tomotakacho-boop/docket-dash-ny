/* Docket Dash world. Track path, scenery, and karts. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
DD.renderer, DD.scene, DD.camera, DD.composer = null, DD.bloom = null, DD.W = 1, DD.H = 1;
try { DD.renderer = new DD.T.WebGLRenderer({canvas:DD.cv, antialias:true, powerPreference:'high-performance'}); } catch (e) { DD.renderer = null; }
if (!DD.renderer) { DD.$('#nogl').classList.remove('hidden'); DD.noGl = true; }
if (!DD.noGl) {
DD.renderer.shadowMap.enabled = !DD.COARSE;
DD.renderer.shadowMap.type = DD.T.PCFSoftShadowMap;
DD.scene = new DD.T.Scene();
DD.camera = new DD.T.PerspectiveCamera(62, 1, .5, 3200);
if (!DD.COARSE && DD.T.EffectComposer && DD.T.UnrealBloomPass) {
  try {
    const gl2 = DD.renderer.capabilities.isWebGL2 && DD.T.WebGLMultisampleRenderTarget;
    const rt = gl2 ? new DD.T.WebGLMultisampleRenderTarget(4, 4, {format:DD.T.RGBAFormat}) : undefined;
    DD.composer = new DD.T.EffectComposer(DD.renderer, rt);
    DD.composer.addPass(new DD.T.RenderPass(DD.scene, DD.camera));
    DD.bloom = new DD.T.UnrealBloomPass(new DD.T.Vector2(256, 256), .5, .6, .8);
    DD.composer.addPass(DD.bloom);
  } catch (e) { DD.composer = null; }
}
DD.resize = function resize() {
  const r = DD.cv.getBoundingClientRect(); DD.W = Math.max(320, r.width); DD.H = Math.max(240, r.height);
  const dpr = Math.min(window.devicePixelRatio || 1, DD.COARSE ? 1.5 : 2);
  DD.renderer.setPixelRatio(dpr); DD.renderer.setSize(DD.W, DD.H, false);
  if (DD.composer) { DD.composer.setPixelRatio(dpr); DD.composer.setSize(DD.W, DD.H); }
  DD.camera.aspect = DD.W / DD.H; DD.camera.updateProjectionMatrix();
  DD.fx.width = Math.round(DD.W * Math.min(dpr, 1.5)); DD.fx.height = Math.round(DD.H * Math.min(dpr, 1.5));
}
window.addEventListener('resize', DD.resize);
DD.G = {
  box: new DD.T.BoxGeometry(1, 1, 1).toNonIndexed(), cyl: new DD.T.CylinderGeometry(1, 1, 1, 10).toNonIndexed(), cone: new DD.T.ConeGeometry(1, 1, 8).toNonIndexed(),
  cone4: new DD.T.ConeGeometry(1, 1, 4).toNonIndexed(), prism: new DD.T.CylinderGeometry(1, 1, 1, 3).toNonIndexed(), ico: new DD.T.IcosahedronGeometry(1, 0), sph: new DD.T.SphereGeometry(1, 10, 8).toNonIndexed()
};
DD.G.ks = new DD.T.SphereGeometry(1, 22, 16);
DD.G.kc = new DD.T.CylinderGeometry(1, 1, 1, 18);
DD.G.kcx = new DD.T.CylinderGeometry(1, 1, 1, 14);
DD.G.kcx.rotateZ(Math.PI / 2);
DD.G.kcone = new DD.T.ConeGeometry(1, 1, 14);
DD.G.ktor = new DD.T.TorusGeometry(1, .2, 10, 22);
DD.G.kbox = new DD.T.BoxGeometry(1, 1, 1);
DD.G.tire = new DD.T.LatheGeometry([[.34, -.5], [.8, -.5], [.96, -.38], [1, -.2], [1, .2], [.96, .38], [.8, .5], [.34, .5]].map(p => new DD.T.Vector2(p[0], p[1])), 22);
DD.G.tire.rotateZ(Math.PI / 2);
DD.G.bagel = new DD.T.TorusGeometry(.78, .36, 10, 20);
DD.G.arch = new DD.T.TorusGeometry(DD.WALL + 2.4, 1.25, 10, 30, Math.PI).toNonIndexed();
DD.gradT = new DD.T.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 238, 238, 238, 255, 255, 255, 255, 255]), 4, 1, DD.T.RGBAFormat);
DD.gradT.minFilter = DD.gradT.magFilter = DD.T.NearestFilter;
DD.gradT.needsUpdate = true;
DD.toon = (color, o) => new DD.T.MeshToonMaterial(Object.assign({color, gradientMap:DD.gradT}, o || {}));
DD.inkM = new DD.T.MeshBasicMaterial({color:'#15161a', side:DD.T.BackSide});
DD._v = new DD.T.Vector3(), DD._m = new DD.T.Matrix4(), DD._m2 = new DD.T.Matrix4(), DD._q = new DD.T.Quaternion(), DD._e = new DD.T.Euler(), DD._n = new DD.T.Matrix3(), DD._c = new DD.T.Color();
DD.Merger = class Merger {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  geo(g, base, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) {
    DD._m2.compose(DD._v.set(x, y, z), DD._q.setFromEuler(DD._e.set(rx, ry, rz)), new DD.T.Vector3(sx, sy, sz)); DD._m.multiplyMatrices(base, DD._m2); DD._n.getNormalMatrix(DD._m);
    const P = g.attributes.position, N = g.attributes.normal; DD._c.set(color);
    for (let i = 0; i < P.count; i++) {
      DD._v.fromBufferAttribute(P, i).applyMatrix4(DD._m); this.p.push(DD._v.x, DD._v.y, DD._v.z);
      DD._v.fromBufferAttribute(N, i).applyMatrix3(DD._n).normalize(); this.n.push(DD._v.x, DD._v.y, DD._v.z);
      this.u.push(0, 0); this.c.push(DD._c.r, DD._c.g, DD._c.b);
    }
  }
  box(b, w, h, d, x, y, z, color, ry = 0) { this.geo(DD.G.box, b, x, y + h / 2, z, w, h, d, color, 0, ry, 0); }
  cyl(b, r, h, x, y, z, color) { this.geo(DD.G.cyl, b, x, y + h / 2, z, r, h, r, color); }
  quad(base, pts, n, uvs, color) {
    DD._c.set(color); DD._n.getNormalMatrix(base); const nn = new DD.T.Vector3(n[0], n[1], n[2]).applyMatrix3(DD._n).normalize();
    for (const i of [0, 1, 2, 0, 2, 3]) { DD._v.set(pts[i][0], pts[i][1], pts[i][2]).applyMatrix4(base); this.p.push(DD._v.x, DD._v.y, DD._v.z); this.n.push(nn.x, nn.y, nn.z); this.u.push(uvs[i][0], uvs[i][1]); this.c.push(DD._c.r, DD._c.g, DD._c.b); }
  }
  /* a building: four window walls and a roof; uvs tile the shared window texture every 4 units */
  bld(base, w, h, d, x, z, y0, color, r) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y0 + h, U = 21, ou = Math.floor(r() * 8) / 8, ov = Math.floor(r() * 8) / 8;
    const side = (ax, az, bx, bz, n, len) => this.quad(base, [[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], n, [[ou, ov], [ou + len / U, ov], [ou + len / U, ov + h / U], [ou, ov + h / U]], color);
    side(x0, z1, x1, z1, [0, 0, 1], w); side(x1, z1, x1, z0, [1, 0, 0], d); side(x1, z0, x0, z0, [0, 0, -1], w); side(x0, z0, x0, z1, [-1, 0, 0], d);
    this.quad(base, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], [[.004, .004], [.004, .004], [.004, .004], [.004, .004]], color);
  }
  mesh(mat) {
    const g = new DD.T.BufferGeometry();
    g.setAttribute('position', new DD.T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new DD.T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new DD.T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new DD.T.Float32BufferAttribute(this.c, 3));
    return new DD.T.Mesh(g, mat);
  }
}
DD.tex = function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new DD.T.CanvasTexture(c); if (repeat) { t.wrapS = t.wrapT = DD.T.RepeatWrapping; } t.anisotropy = Math.min(8, DD.renderer.capabilities.getMaxAnisotropy()); return t;
}
DD.LAY = {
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
DD.S = {len:1, ds:1, P:[], Tn:[], R:[], K:[], minX:0, maxX:0, minZ:0, maxZ:0, jumps:[], tunnel:null};
DD.buildPath = function buildPath(t) {
  const packed = t && t.id && window.DDTracks && DDTracks[t.id] && DDTracks[t.id].pts ? DDTracks[t.id] : null;
  const L = packed || (t && DD.LAY[t.id]) || DD.LAY.mixed, raw0 = L.pts, cps = []; for (let i = 0; i < raw0.length; i++) { const a = raw0[i], b = raw0[(i + 1) % raw0.length]; cps.push(new DD.T.Vector3(a[0] * .75 + b[0] * .25, 0, a[1] * .75 + b[1] * .25), new DD.T.Vector3(a[0] * .25 + b[0] * .75, 0, a[1] * .25 + b[1] * .75)); }
  let curve = new DD.T.CatmullRomCurve3(cps, true, 'centripetal'); const lenScale = packed && packed.lesson && +packed.lesson.lengthScale > 0 ? +packed.lesson.lengthScale : 1; const sc = 3300 * lenScale / curve.getLength(); cps.forEach(p => p.multiplyScalar(sc));
  curve = new DD.T.CatmullRomCurve3(cps, true, 'centripetal'); const pts = curve.getSpacedPoints(DD.NS); pts.pop();
  pts.forEach((p, i) => { const f = i / DD.NS; let y = 0; for (const [c, w, h] of L.hills) { let df = Math.abs(f - c); df = Math.min(df, 1 - df); if (df < w) { const u = Math.cos(df / w * Math.PI / 2); y += h * u * u; } } p.y = y; });
  DD.S.P = pts; DD.S.len = curve.getLength(); DD.S.ds = DD.S.len / DD.NS; DD.S.Tn = []; DD.S.R = []; DD.S.K = [];
  for (let i = 0; i < DD.NS; i++) { const t = pts[(i + 1) % DD.NS].clone().sub(pts[(i + DD.NS - 1) % DD.NS]).normalize(); DD.S.Tn.push(t); DD.S.R.push(new DD.T.Vector3().crossVectors(t, DD.UP).normalize()); }
  const raw = []; for (let i = 0; i < DD.NS; i++) { const a0 = DD.S.Tn[(i + DD.NS - 3) % DD.NS], a1 = DD.S.Tn[(i + 3) % DD.NS]; raw.push((a0.x * a1.z - a0.z * a1.x) / (6 * DD.S.ds)); }
  for (let i = 0; i < DD.NS; i++) { let s = 0; for (let j = -6; j <= 6; j++) s += raw[(i + j + DD.NS) % DD.NS]; DD.S.K.push(s / 13); }
  DD.S.minX = Math.min(...pts.map(p => p.x)); DD.S.maxX = Math.max(...pts.map(p => p.x)); DD.S.minZ = Math.min(...pts.map(p => p.z)); DD.S.maxZ = Math.max(...pts.map(p => p.z));
  DD.S.tunnel = L.tunnel ? [L.tunnel[0] * DD.S.len, L.tunnel[1] * DD.S.len] : null;
  const kAt = s => DD.S.K[Math.floor(((s % DD.S.len) + DD.S.len) % DD.S.len / DD.S.ds) % DD.NS];
  DD.S.jumps = (L.jumps || []).map(f => { let best = f * DD.S.len, bk = 1e9; for (let o = -.025; o <= .025; o += .0025) { const c = (f + o) * DD.S.len; let kk = 0; for (let j = -2; j <= 6; j++) kk += Math.abs(kAt(c + j * 10)); if (DD.inTun(c - 20) || DD.inTun(c + 70)) kk += 1; if (kk < bk) { bk = kk; best = c; } } return best; });
  DD.S.lesson = packed && packed.lesson ? packed.lesson : null;
}
DD.inTun = s => { if (!DD.S.tunnel) return false; const m = ((s % DD.S.len) + DD.S.len) % DD.S.len; return m > DD.S.tunnel[0] && m < DD.S.tunnel[1]; };
DD.AIR = .95, DD.JLEN = 62, DD.HOP = .16, DD.GFORCE = .0095;
DD.jumpLift = z => { const m = ((z % DD.S.len) + DD.S.len) % DD.S.len; for (const j of DD.S.jumps) { const ds = m - j; if (ds > 0 && ds < DD.JLEN) return Math.sin(ds / DD.JLEN * Math.PI) * 4.2; } return 0; };
DD.frame = function frame(s, o) {
  const f = ((s % DD.S.len) + DD.S.len) % DD.S.len / DD.S.ds, i = Math.floor(f) % DD.NS, j = (i + 1) % DD.NS, t = f - Math.floor(f);
  o.p.lerpVectors(DD.S.P[i], DD.S.P[j], t); o.t.lerpVectors(DD.S.Tn[i], DD.S.Tn[j], t).normalize(); o.r.lerpVectors(DD.S.R[i], DD.S.R[j], t).normalize(); o.k = DD.lerp(DD.S.K[i], DD.S.K[j], t);
  return o;
}
DD.mkF = () => ({p:new DD.T.Vector3(), t:new DD.T.Vector3(), r:new DD.T.Vector3(), k:0});
DD.F0 = DD.mkF(), DD.F1 = DD.mkF(), DD.F2 = DD.mkF();
DD.edge = (j, off, h) => new DD.T.Vector3().copy(DD.S.P[j]).addScaledVector(DD.S.R[j], off).setY(DD.S.P[j].y + h);
DD.distToTrack = function distToTrack(x, z) { let m = 1e9; for (let i = 0; i < DD.NS; i += 7) { const p = DD.S.P[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) m = d; } return Math.sqrt(m); }
DD.ribbon = function ribbon(fa, fb, vs, mat) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= DD.NS; i++) { const j = i % DD.NS, a = fa(j), b = fb(j); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); uv.push(0, i * DD.S.ds / vs, 1, i * DD.S.ds / vs); if (i < DD.NS) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new DD.T.BufferGeometry(); g.setAttribute('position', new DD.T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new DD.T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new DD.T.Mesh(g, mat);
}
DD.PN = 700, DD.pp = {pos:new Float32Array(DD.PN * 3), col:new Float32Array(DD.PN * 4), size:new Float32Array(DD.PN), vel:new Float32Array(DD.PN * 3), life:new Float32Array(DD.PN), max:new Float32Array(DD.PN), grow:new Float32Array(DD.PN), grav:new Float32Array(DD.PN), a:new Float32Array(DD.PN), next:0};
DD.pGeo = new DD.T.BufferGeometry();
DD.pGeo.setAttribute('position', new DD.T.BufferAttribute(DD.pp.pos, 3));
DD.pGeo.setAttribute('col', new DD.T.BufferAttribute(DD.pp.col, 4));
DD.pGeo.setAttribute('size', new DD.T.BufferAttribute(DD.pp.size, 1));
DD.pMat = new DD.T.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{scale:{value:600}},
  vertexShader:'attribute vec4 col; attribute float size; varying vec4 vc; uniform float scale; void main(){ vc=col; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*scale/max(.1,-mv.z); gl_Position=projectionMatrix*mv; }',
  fragmentShader:'varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vc.rgb, vc.a*smoothstep(.5,.12,d)); }'});
DD.pts3 = new DD.T.Points(DD.pGeo, DD.pMat);
DD.pts3.frustumCulled = false;
DD.pts3.renderOrder = 5;
DD.emit = function emit(p, vx, vy, vz, color, size, life, grav = 0, grow = 0, alpha = 1) {
  const i = DD.pp.next; DD.pp.next = (i + 1) % DD.PN; DD._c.set(color);
  DD.pp.pos[i * 3] = p.x; DD.pp.pos[i * 3 + 1] = p.y; DD.pp.pos[i * 3 + 2] = p.z; DD.pp.vel[i * 3] = vx; DD.pp.vel[i * 3 + 1] = vy; DD.pp.vel[i * 3 + 2] = vz;
  DD.pp.col[i * 4] = DD._c.r; DD.pp.col[i * 4 + 1] = DD._c.g; DD.pp.col[i * 4 + 2] = DD._c.b; DD.pp.col[i * 4 + 3] = alpha; DD.pp.a[i] = alpha;
  DD.pp.size[i] = size; DD.pp.life[i] = DD.pp.max[i] = life; DD.pp.grav[i] = grav; DD.pp.grow[i] = grow;
}
DD.stepParticles = function stepParticles(dt) {
  for (let i = 0; i < DD.PN; i++) {
    if (DD.pp.life[i] <= 0) continue;
    DD.pp.life[i] -= dt; if (DD.pp.life[i] <= 0) { DD.pp.size[i] = 0; DD.pp.col[i * 4 + 3] = 0; continue; }
    DD.pp.vel[i * 3 + 1] -= DD.pp.grav[i] * dt; DD.pp.pos[i * 3] += DD.pp.vel[i * 3] * dt; DD.pp.pos[i * 3 + 1] += DD.pp.vel[i * 3 + 1] * dt; DD.pp.pos[i * 3 + 2] += DD.pp.vel[i * 3 + 2] * dt;
    DD.pp.size[i] += DD.pp.grow[i] * dt; DD.pp.col[i * 4 + 3] = DD.pp.a[i] * Math.min(1, DD.pp.life[i] / DD.pp.max[i] * 2);
  }
  DD.pGeo.attributes.position.needsUpdate = DD.pGeo.attributes.col.needsUpdate = DD.pGeo.attributes.size.needsUpdate = true;
}
DD.CAST = {
  owl:     {head:'#9a6a44', eye:'#fff6e0'}, raccoon: {head:'#9a9da8', eye:'#ffffff'}, squirrel:{head:'#e07f2e', eye:'#ffffff'},
  pigeon:  {head:'#8f9bb8', eye:'#ffb347'}, bulldog: {head:'#e0bb8e', eye:'#ffffff'}, cat:     {head:'#f39a3c', eye:'#d8ff8a'}
};
DD.buildKart = function buildKart(color, kind, name) {
  const g = new DD.T.Group(), body = new DD.T.Group(); g.add(body);
  const ink = !DD.COARSE;
  const add = (geo, m, x, y, z, sx, sy, sz, parent, line) => { const me = new DD.T.Mesh(geo, m); me.position.set(x, y, z); me.scale.set(sx, sy, sz); me.castShadow = true; (parent || body).add(me); if (line && ink) { const o = new DD.T.Mesh(geo, DD.inkM); o.scale.set(1 + .075 / sx, 1 + .075 / sy, 1 + .075 / sz); me.add(o); } return me; };
  const paint = DD.toon(color), dark = DD.toon('#262931'), chrome = DD.toon('#d5dae4'), cream = DD.toon('#fff6e0'), tire = DD.toon('#1c1d22');
  /* rounded pod body */
  add(DD.G.ks, paint, 0, .8, -.1, 1.22, .52, 2.15, body, true); add(DD.G.ks, paint, 0, .74, 1.8, .88, .44, 1.0, body, true);
  add(DD.G.ks, cream, 0, .9, .7, .34, .46, 1.75); add(DD.G.kc, cream, 0, 1.17, 1.75, .4, .05, .4);
  add(DD.G.kcx, chrome, 0, .52, 2.78, 2.3, .17, .17, body, true); add(DD.G.kcx, dark, 0, .62, -2.25, 2.6, .19, .19, body, true);
  for (const s of [-1, 1]) { add(DD.G.ks, paint, s * 1.18, .64, -.15, .44, .4, 1.15, body, true); const e = add(DD.G.kc, chrome, s * .5, 1.5, -2.0, .17, 1.1, .17, body, true); e.rotation.x = -.95; }
  const seatM = DD.toon(new DD.T.Color(color).multiplyScalar(.6)); add(DD.G.ks, seatM, 0, 1.3, -1.1, .74, .62, .3, body, true); add(DD.G.kc, dark, 0, .95, -1.75, .5, .6, .5, body, true); add(DD.G.kbox, paint, 0, 2.0, -2.35, 2.5, .12, .7, body, true); for (const s2 of [-1, 1]) add(DD.G.kbox, paint, s2 * 1.05, 1.5, -2.3, .12, 1.0, .5, body);
  const sw = add(DD.G.ktor, dark, 0, 1.62, .5, .36, .36, .36); sw.rotation.x = -.6; const col = add(DD.G.kc, dark, 0, 1.35, .72, .06, .7, .06); col.rotation.x = .95;
  const wheels = [], pivots = [];
  for (const [x, z, r, w, front] of [[1.32, 1.45, .64, .62, 1], [-1.32, 1.45, .64, .62, 1], [1.45, -1.38, .82, .86, 0], [-1.45, -1.38, .82, .86, 0]]) {
    const pv = new DD.T.Group(); pv.position.set(x, r, z); body.add(pv); const wh = new DD.T.Group(); pv.add(wh);
    add(DD.G.tire, tire, 0, 0, 0, w, r, r, wh, true); add(DD.G.kcx, paint, 0, 0, 0, w * 1.04, r * .46, r * .46, wh); add(DD.G.kcx, cream, 0, 0, 0, w * 1.08, r * .2, r * .2, wh);
    add(DD.G.kbox, cream, Math.sign(x) * w * .53, 0, 0, .03, r * .8, .13, wh);
    wheels.push({g:wh, r}); if (front) pivots.push(pv);
  }
  /* the driver: a New York animal with a big head */
  const c = DD.CAST[kind], fur = DD.toon(c.head), furD = DD.toon(new DD.T.Color(c.head).multiplyScalar(.62)), white = DD.toon('#ffffff'), black = DD.toon('#111216'), pink = DD.toon('#ff9db0');
  const driver = new DD.T.Group(); driver.position.set(0, 1.05, -.4); body.add(driver);
  add(DD.G.ks, paint, 0, .55, 0, .62, .72, .52, driver, true);
  for (const s of [-1, 1]) { const arm = add(DD.G.kc, fur, s * .58, .82, .48, .15, .95, .15, driver); arm.rotation.x = 1.15; arm.rotation.z = s * .25; add(DD.G.ks, fur, s * .42, .62, .92, .2, .2, .2, driver); }
  const head = new DD.T.Group(); head.position.set(0, 1.72, .02); driver.add(head);
  const H = (geo, m, x, y, z, sx, sy, sz, line) => add(geo, m, x, y, z, sx, sy, sz, head, line);
  H(DD.G.ks, fur, 0, 0, 0, kind === 'bulldog' ? .92 : .8, .78, .78, true);
  const eyeM = DD.toon(c.eye);
  for (const s of [-1, 1]) { H(DD.G.ks, eyeM, s * .3, .12, .62, .23, .25, .16); H(DD.G.ks, black, s * .3, .12, .75, .11, .13, .08); H(DD.G.ks, white, s * .26, .18, .81, .04, .04, .03); }
  const tail = (pts, mats) => pts.forEach((p, i) => add(DD.G.ks, mats[i % mats.length], p[0], p[1], p[2], p[3], p[3], p[3], driver, i === pts.length - 1));
  if (kind === 'owl') { for (const s of [-1, 1]) { H(DD.G.ks, cream, s * .3, .1, .5, .36, .36, .2); const t = H(DD.G.kcone, furD, s * .48, .72, .05, .18, .5, .18, true); t.rotation.z = -s * .45; } const b = H(DD.G.kcone, DD.toon('#ff9d2e'), 0, -.1, .82, .12, .34, .12); b.rotation.x = Math.PI / 2; H(DD.G.kc, black, 0, .74, 0, .7, .09, .7); H(DD.G.kbox, black, 0, .84, 0, 1.45, .09, 1.45, true); H(DD.G.ks, DD.toon('#f6c433'), 0, .9, 0, .12, .08, .12); const tas = new DD.T.Group(); tas.position.set(-.55, .84, -.6); head.add(tas); add(DD.G.kc, DD.toon('#f6c433'), 0, -.3, 0, .04, .6, .04, tas); add(DD.G.ks, DD.toon('#f6c433'), 0, -.66, 0, .12, .2, .12, tas); g.userData.tassel = tas; for (const s of [-1, 1]) H(DD.G.ks, furD, s * .34, -.05, -.62, .24, .3, .14); H(DD.G.ks, cream, 0, -.3, -.66, .2, .16, .1); }
  if (kind === 'raccoon') { for (const s of [-1, 1]) { H(DD.G.ks, black, s * .32, .12, .55, .34, .25, .2); H(DD.G.ks, fur, s * .52, .68, 0, .26, .26, .16, true); H(DD.G.ks, white, s * .52, .68, .08, .14, .14, .1); } H(DD.G.ks, cream, 0, -.2, .62, .34, .26, .32); H(DD.G.ks, black, 0, -.12, .93, .1, .08, .08); tail([[0, .7, -.95, .34], [0, 1.05, -1.3, .38], [0, 1.5, -1.5, .36], [0, 1.95, -1.45, .32], [0, 2.3, -1.25, .24]], [fur, black]); }
  if (kind === 'squirrel') { for (const s of [-1, 1]) { const e = H(DD.G.kcone, fur, s * .42, .78, 0, .16, .4, .16, true); e.rotation.z = -s * .2; H(DD.G.ks, cream, s * .36, -.22, .5, .3, .28, .28); } H(DD.G.ks, black, 0, -.05, .8, .09, .07, .07); H(DD.G.kbox, white, 0, -.32, .74, .16, .16, .05); tail([[0, .8, -1.0, .46], [0, 1.5, -1.4, .62], [0, 2.35, -1.3, .56], [0, 2.85, -.85, .4]], [fur]); }
  if (kind === 'pigeon') { const b = H(DD.G.kcone, DD.toon('#f0b0a8'), 0, -.08, .86, .13, .42, .13); b.rotation.x = Math.PI / 2; H(DD.G.ks, white, 0, .06, .74, .12, .08, .08); const ring = add(DD.G.ktor, DD.toon('#3fd6a0'), 0, 1.18, .02, .46, .46, .5, driver); ring.rotation.x = Math.PI / 2; const ring2 = add(DD.G.ktor, DD.toon('#b06cff'), 0, 1.06, .02, .5, .5, .5, driver); ring2.rotation.x = Math.PI / 2; for (const s of [-1, 0, 1]) { const f = add(DD.G.ks, furD, s * .3, .55, -.75, .16, .1, .6, driver); f.rotation.x = .5; f.rotation.y = s * .3; } }
  if (kind === 'bulldog') { for (const s of [-1, 1]) { H(DD.G.ks, cream, s * .3, -.34, .55, .36, .32, .3); const e = H(DD.G.ks, furD, s * .86, .3, 0, .16, .4, .28, true); e.rotation.z = s * .3; } H(DD.G.ks, black, 0, -.1, .84, .13, .1, .09); H(DD.G.kbox, white, .18, -.52, .72, .09, .13, .05); H(DD.G.kbox, white, -.18, -.52, .72, .09, .13, .05); const collar = add(DD.G.ktor, DD.toon('#e2323d'), 0, 1.02, .02, .5, .5, .7, driver); collar.rotation.x = Math.PI / 2; }
  if (kind === 'cat') { for (const s of [-1, 1]) { const e = H(DD.G.kcone, fur, s * .46, .78, 0, .26, .5, .2, true); e.rotation.z = -s * .25; const i2 = H(DD.G.kcone, pink, s * .46, .74, .06, .14, .3, .1); i2.rotation.z = -s * .25; H(DD.G.ks, white, s * .17, -.2, .66, .21, .18, .18); } H(DD.G.ks, pink, 0, -.08, .84, .07, .06, .06); for (let i = 0; i < 3; i++) H(DD.G.kbox, furD, 0, .5 - i * .0, -.1 - i * .25, .5, .08, .1); tail([[0, .75, -.95, .2], [0, 1.15, -1.2, .2], [0, 1.6, -1.3, .2], [0, 2.05, -1.2, .2], [0, 2.4, -.98, .22]], [fur, fur, fur, fur, cream]); }
  const plateT = DD.tex(128, 64, (cx) => { cx.fillStyle = '#f3efe2'; cx.fillRect(0, 0, 128, 64); cx.strokeStyle = '#17191e'; cx.lineWidth = 6; cx.strokeRect(3, 3, 122, 58); cx.fillStyle = '#17191e'; cx.font = '400 34px Bungee, Arial Black, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(name ? String((name.length * 7) % 90 + 10) : 'ESQ', 64, 35); });
  const plate = new DD.T.Mesh(new DD.T.PlaneGeometry(1.25, .62), new DD.T.MeshBasicMaterial({map:plateT})); plate.position.set(0, .98, -2.42); plate.rotation.y = Math.PI; body.add(plate);
  const scarf = new DD.T.Group(); scarf.position.set(0, 1.25, -.3); driver.add(scarf); for (let i = 0; i < 3; i++) add(DD.G.kbox, DD.toon(i % 2 ? '#ffffff' : '#e2323d'), 0, .05 * i, -.35 - i * .42, .34, .07, .44, scarf); add(DD.G.ktor, DD.toon('#e2323d'), 0, 0, .3, .5, .5, .6, scarf).rotation.x = Math.PI / 2; g.userData.scarf = scarf;
  const flames = [];
  for (const s of [-1, 1]) { const f = new DD.T.Mesh(new DD.T.ConeGeometry(.3, 2.0, 10), new DD.T.MeshBasicMaterial({color:'#ffd166', transparent:true, opacity:.95})); f.rotation.x = -Math.PI / 2 - .6; f.position.set(s * .5, 2.2, -3.1); f.visible = false; body.add(f); flames.push(f); }
  const blob = new DD.T.Mesh(new DD.T.CircleGeometry(1, 20), new DD.T.MeshBasicMaterial({color:'#000', transparent:true, opacity:.3, depthWrite:false})); blob.rotation.x = -Math.PI / 2; blob.scale.set(2.1, 2.9, 1); blob.position.y = .07; g.add(blob);
  let tag = null, shout = null;
  const sprite = (text, bg, fg, w) => { const t = DD.tex(256, 64, (cx) => { cx.font = '800 30px Overpass, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const tw = cx.measureText(text).width + 28; cx.fillStyle = bg; cx.fillRect(128 - tw / 2, 10, tw, 44); cx.fillStyle = fg; cx.fillText(text, 128, 34); }); const sp = new DD.T.Sprite(new DD.T.SpriteMaterial({map:t, transparent:true, depthWrite:false})); sp.scale.set(w, w / 4, 1); g.add(sp); return sp; };
  if (name) { tag = sprite(name, 'rgba(23,25,30,.78)', '#f3efe2', 5.2); tag.position.y = 5.2; shout = sprite('OBJECTION!', '#f6c433', '#17191e', 9); shout.position.y = 6.6; shout.visible = false; }
  return {g, body, wheels, pivots, flames, tag, shout, head};
}
DD.placeKart = function placeKart(k, s, d, yaw, roll, lift) {
  DD.frame(s, DD.F0);
  const f = DD._v.copy(DD.F0.t).multiplyScalar(Math.cos(yaw)).addScaledVector(DD.F0.r, Math.sin(yaw)).normalize();
  const fw = new DD.T.Vector3().copy(f), up = new DD.T.Vector3().crossVectors(DD.F0.r, DD.F0.t).normalize(), left = new DD.T.Vector3().crossVectors(up, fw).normalize();
  DD._m.makeBasis(left, up, fw); k.g.quaternion.setFromRotationMatrix(DD._m);
  k.g.position.copy(DD.F0.p).addScaledVector(DD.F0.r, d * DD.HALF).addScaledVector(up, .1 + (lift || 0));
  k.body.rotation.z = roll || 0;
}
DD.world = null, DD.track = DD.TRACKS[8], DD.th = DD.TH.mixed, DD.live = {};
DD.disposeWorld = function disposeWorld() {
  if (!DD.world) return;
  DD.world.traverse(o => { if (o.geometry && !Object.values(DD.G).includes(o.geometry) && o.geometry !== DD.pGeo) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (m === DD.pMat) return; for (const k of ['map', 'emissiveMap']) if (m[k]) m[k].dispose(); m.dispose(); }); });
  DD.scene.remove(DD.world);
}
/* Jungle, desert, beach, and mountain dress the same road. Urban keeps the subject theme. */
function biomeLook(t) {
  var name = t && t.biome;
  if (!name && t && t.id && /^(jungle|desert|beach|coast|mountain)$/.test(t.id)) name = t.id;
  if (!name && DD.cityMission && window.DDCampaign && typeof DDCampaign.getMission === 'function') {
    var mission = DDCampaign.getMission(DD.cityMission);
    var districts = mission && (DDCampaign.districts || []);
    if (mission && districts) for (var i = 0; i < districts.length; i++) if (districts[i].id === mission.district) name = districts[i].biome;
  }
  if (name === 'beach') name = 'coast';
  if (!name || name === 'urban') return null;
  var looks = {
    jungle: {top:'#12382c', hor:'#d7e7b0', sun:['#fff1c4', .95, [.35, .72, .25]], hemi:['#e7f2c8', '#2f5a38', .7], ground:'grass', night:0, pal:['#2f6a45', '#3d7a52', '#24563a', '#4e8a5c', '#1e4630'], kit:{tree:.86, lamp:.08, tower:.06}, h:[10, 22], bloom:[.18, .9], accent:'#c6a15a', skyline:false, autumn:false, taxis:false, neon:false, train:false, harbor:false, bridge:false, spire:false},
    desert: {top:'#7eb6e6', hor:'#f6d7a2', sun:['#fff4d2', 1.2, [.55, .82, .15]], hemi:['#ffe7c2', '#c4a06a', .85], ground:'sand', night:0, pal:['#e7c48a', '#d7a86a', '#c48b62', '#f0d7a8', '#b8895c'], kit:{tree:.22, lamp:.18, cone:.25, tower:.12}, h:[8, 18], bloom:[.15, .94], accent:'#e07a3d', skyline:false, autumn:false, taxis:false, neon:false, train:false, harbor:false, bridge:false, spire:false, wet:false},
    coast: {top:'#2f7ec4', hor:'#ffd0a4', sun:['#fff0d0', 1.05, [-.55, .42, .28]], hemi:['#ffe0c0', '#3d78a0', .72], ground:'water', night:.12, pal:['#f4e2c4', '#e8c99a', '#d7b48a', '#f7f1e4', '#8fb8d0'], kit:{boat:.42, tree:.34, lamp:.14, tower:.1}, h:[12, 34], bloom:[.26, .88], accent:'#f0c24b', skyline:false, autumn:false, taxis:false, neon:false, train:false, harbor:false, bridge:false, spire:false, wet:false},
    mountain: {top:'#6ea0d4', hor:'#e7eef6', sun:['#fff6e4', 1.05, [.4, .55, -.45]], hemi:['#e8f0f8', '#6a7380', .7], ground:'grass', night:.05, pal:['#8d939c', '#6e7680', '#aeb6c0', '#5c656e', '#c5b8a4'], kit:{tree:.55, cone:.12, tower:.1, lamp:.23}, h:[14, 36], bloom:[.16, .92], accent:'#d4553a', skyline:false, autumn:false, taxis:false, neon:false, train:false, harbor:false, bridge:false, spire:false}
  };
  return looks[name] || null;
}
DD.buildWorld = function buildWorld(t) {
  const lesson = t && t.id === 'tutorial' && window.DDTracks && DDTracks.tutorial && DDTracks.tutorial.lesson;
  const wide = lesson && +lesson.roadWidthScale > 0 ? +lesson.roadWidthScale : 1;
  DD.HALF = 13 * wide; DD.WALL = DD.HALF + 1.6;
  if (t && t.id === 'tutorial' && !DD.TH.tutorial) DD.TH.tutorial = Object.assign({}, DD.TH.civpro);
  DD.disposeWorld();
  DD.track = t; DD.th = Object.assign({}, DD.TH[t.id] || DD.TH.mixed, biomeLook(t) || {}); DD.world = new DD.T.Group(); DD.scene.add(DD.world); DD.live = {boxes:[], pads:[], blink:[], clouds:[], steam:[], lights:[], bagels:[], train:null, blimp:null, padTex:null, water:null, karts:[]};
  const r = DD.rng(t.seed * 7 + 3), night = DD.th.night;
  DD.buildPath(t);
  DD.scene.fog = new DD.T.Fog(DD.th.hor, 140, night > .9 ? 1100 : 1500);
  if (DD.bloom) { DD.bloom.strength = night > .2 ? DD.th.bloom[0] * .55 : .08; DD.bloom.threshold = Math.min(.94, DD.th.bloom[1] + .14); DD.bloom.radius = .4; }

  /* sky dome, sun or moon, stars, clouds */
  const sunDir = new DD.T.Vector3(...DD.th.sun[2]).normalize();
  const sky = new DD.T.Mesh(new DD.T.SphereGeometry(2600, 32, 16), new DD.T.ShaderMaterial({side:DD.T.BackSide, fog:false, depthWrite:false, uniforms:{top:{value:DD.col(DD.th.top)}, hor:{value:DD.col(DD.th.hor)}, sun:{value:sunDir}, sc:{value:DD.col(DD.th.sun[0])}, glow:{value:night > .9 ? .25 : .7}},
    vertexShader:'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying vec3 d; uniform vec3 top; uniform vec3 hor; uniform vec3 sun; uniform vec3 sc; uniform float glow; void main(){ float h=pow(clamp(d.y,0.,1.),.55); vec3 c=mix(hor,top,h); float s=max(dot(normalize(d),sun),0.); c+=sc*glow*(pow(s,12.)*.35+pow(s,600.)*3.); gl_FragColor=vec4(c,1.); }'}));
  DD.world.add(sky); DD.live.sky = sky;
  if (night > .6) {
    const sp = []; for (let i = 0; i < 700; i++) { const a = r() * 6.28, e = .08 + r() * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 2400, Math.sin(e) * 2400, Math.sin(a) * Math.cos(e) * 2400); }
    const sg = new DD.T.BufferGeometry(); sg.setAttribute('position', new DD.T.Float32BufferAttribute(sp, 3));
    const st = new DD.T.Points(sg, new DD.T.PointsMaterial({color:'#ffffff', size:2.2, sizeAttenuation:false, fog:false, transparent:true, opacity:.85})); DD.world.add(st); DD.live.stars = st;
  } else {
    const cm = new DD.T.MeshBasicMaterial({color:night > .2 ? '#ffc9a8' : '#ffffff', transparent:true, opacity:.9, fog:false});
    for (let i = 0; i < 14; i++) { const c = new DD.T.Group(); for (let j = 0; j < 4; j++) { const b = new DD.T.Mesh(DD.G.sph, cm); b.position.set((j - 1.5) * 38 + r() * 14, r() * 10, r() * 20); b.scale.set(34 + r() * 26, 13 + r() * 8, 24 + r() * 14); c.add(b); } c.position.set((r() - .5) * 3200, 300 + r() * 200, (r() - .5) * 3200); DD.world.add(c); DD.live.clouds.push(c); }
  }

  /* light */
  DD.world.add(new DD.T.HemisphereLight(DD.th.hemi[0], DD.th.hemi[1], DD.th.hemi[2] * (night > .6 ? .9 : .78)));
  const sun = new DD.T.DirectionalLight(DD.th.sun[0], DD.th.sun[1] * (night > .6 ? 1 : .82)); sun.castShadow = DD.renderer.shadowMap.enabled;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 500; sun.shadow.bias = -.0006;
  DD.world.add(sun, sun.target); DD.live.sun = sun; DD.live.sunDir = sunDir;
  const fill = new DD.T.DirectionalLight('#ffffff', night > .6 ? .26 : .16); DD.world.add(fill, fill.target); DD.live.fill = fill;
  if (night > .6) { const hl = new DD.T.SpotLight('#fff2cc', .9, 85, .5, .7, 1.2); DD.world.add(hl, hl.target); DD.live.head = hl; }

  /* ground */
  let gm;
  if (DD.th.ground === 'water') {
    const wt = DD.tex(256, 256, (c, w, h) => { c.fillStyle = '#2d6f8f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(255,' + (190 + Math.random() * 60 | 0) + ',150,' + (.05 + Math.random() * .2) + ')'; c.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 1.5); } }, true); wt.repeat.set(60, 60);
    gm = new DD.T.MeshPhongMaterial({map:wt, color:'#9fd3e6', specular:'#ffd9b0', shininess:90}); DD.live.water = wt;
  } else if (DD.th.ground === 'grass') {
    const gt = DD.tex(128, 128, (c, w, h) => { c.fillStyle = DD.th.autumn ? '#5f7436' : '#3d7038'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,255,200,.07)' : 'rgba(0,40,0,.1)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, true); gt.repeat.set(160, 160);
    gm = new DD.T.MeshStandardMaterial({map:gt, roughness:1});
  } else if (DD.th.ground === 'sand') {
    const st = DD.tex(128, 128, (c, w, h) => { c.fillStyle = '#e4c07a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,236,190,.18)' : 'rgba(120,70,30,.08)'; c.fillRect(Math.random() * w, Math.random() * h, 3, 2); } }, true); st.repeat.set(80, 80);
    gm = new DD.T.MeshStandardMaterial({map:st, color:'#f0d7a4', roughness:1});
  } else {
    const ct = DD.tex(256, 256, (c, w, h) => { c.fillStyle = night > .6 ? '#15171d' : '#4a4d55'; c.fillRect(0, 0, w, h); c.fillStyle = night > .6 ? '#22252d' : '#6a6d75'; c.fillRect(28, 28, w - 56, h - 56); c.fillStyle = night > .6 ? '#1b1e25' : '#5c5f67'; c.fillRect(36, 36, w - 72, h - 72); c.strokeStyle = 'rgba(246,196,51,.35)'; c.setLineDash([10, 10]); c.lineWidth = 2; c.strokeRect(13, 13, w - 26, h - 26); }, true); ct.repeat.set(50, 50);
    gm = new DD.T.MeshStandardMaterial({map:ct, roughness:DD.th.wet ? .45 : .95, metalness:DD.th.wet ? .3 : 0});
  }
  const ground = new DD.T.Mesh(new DD.T.PlaneGeometry(5000, 5000), gm); ground.rotation.x = -Math.PI / 2; ground.position.y = DD.th.ground === 'water' ? -1.6 : -.05; ground.receiveShadow = true; DD.world.add(ground);

  /* road, kerbs, barrier, sidewalk, skirts */
  const roadT = DD.tex(256, 256, (c, w, h) => { c.fillStyle = night > .6 ? '#2b2f3a' : '#3a3d46'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,255,255' : '0,0,0') + ',.05)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.fillStyle = '#f3efe2'; c.fillRect(5, 0, 5, h); c.fillRect(w - 10, 0, 5, h); c.fillStyle = '#e9e3d0'; c.fillRect(w / 3 - 2, 0, 4, h / 2); c.fillRect(w * 2 / 3 - 2, 0, 4, h / 2); }, true);
  const road = DD.ribbon(j => DD.edge(j, -DD.HALF, .06), j => DD.edge(j, DD.HALF, .06), 14, new DD.T.MeshStandardMaterial({map:roadT, roughness:DD.th.wet ? .38 : .85, metalness:DD.th.wet ? .12 : .05})); road.receiveShadow = true; DD.world.add(road);
  const kerbT = DD.tex(16, 64, (c, w, h) => { c.fillStyle = '#e2532d'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#f3efe2'; c.fillRect(0, h / 2, w, h / 2); }, true), kerbM = new DD.T.MeshStandardMaterial({map:kerbT, roughness:.7});
  const wallT = DD.tex(64, 64, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = DD.th.accent; c.fillRect(0, 0, w / 2, h); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, h - 12, w, 12); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, w, 8); }, true), wallM = new DD.T.MeshToonMaterial({map:wallT, gradientMap:DD.gradT, side:DD.T.DoubleSide});
  const walkM = new DD.T.MeshStandardMaterial({color:DD.th.ground === 'water' ? '#8a6a4a' : night > .6 ? '#2a2d36' : '#9a9aa0', roughness:.9}), neonM = new DD.T.MeshBasicMaterial({color:DD.th.accent, side:DD.T.DoubleSide});
  for (const s of [-1, 1]) {
    const k = DD.ribbon(j => DD.edge(j, s < 0 ? -DD.WALL : DD.HALF, .1), j => DD.edge(j, s < 0 ? -DD.HALF : DD.WALL, .1), 5, kerbM); k.receiveShadow = true; DD.world.add(k);
    const w1 = DD.ribbon(j => DD.edge(j, s * DD.WALL, 1.0), j => DD.edge(j, s * DD.WALL, .05), 6, wallM); w1.castShadow = true; DD.world.add(w1);
    const wt2 = DD.ribbon(j => DD.edge(j, s < 0 ? -DD.WALL - .5 : DD.WALL, 1.0), j => DD.edge(j, s < 0 ? -DD.WALL : DD.WALL + .5, 1.0), 6, wallM); DD.world.add(wt2);
    if (night > .3) DD.world.add(DD.ribbon(j => DD.edge(j, s * (DD.WALL + .25), 1.22), j => DD.edge(j, s * (DD.WALL + .25), 1.04), 6, neonM));
    const sw = DD.ribbon(j => DD.edge(j, s < 0 ? -DD.WALL - 7 : DD.WALL + .5, .12), j => DD.edge(j, s < 0 ? -DD.WALL - .5 : DD.WALL + 7, .12), 8, walkM); sw.receiveShadow = true; DD.world.add(sw);
    DD.world.add(DD.ribbon(j => DD.edge(j, s * (DD.WALL + 7), .12), j => DD.edge(j, s * (DD.WALL + 7), 0).setY(-2.2), 8, new DD.T.MeshStandardMaterial({color:night > .6 ? '#23262e' : '#77746c', roughness:.9, side:DD.T.DoubleSide})));
  }
  DD.frame(0, DD.F0);
  const chk = DD.tex(128, 32, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#17191e' : '#f3efe2'; c.fillRect(i * 8, j * 8, 8, 8); } });
  const line = new DD.T.Mesh(new DD.T.PlaneGeometry(DD.HALF * 2, 4), new DD.T.MeshStandardMaterial({map:chk, roughness:.7})); DD._m.makeBasis(DD.F0.r, DD.F0.t, new DD.T.Vector3().crossVectors(DD.F0.r, DD.F0.t)); line.quaternion.setFromRotationMatrix(DD._m); line.position.copy(DD.F0.p).setY(DD.F0.p.y + .09); DD.world.add(line);

  /* scenery, merged into three draw calls */
  const B = new DD.Merger(), M = new DD.Merger(), GL = new DD.Merger();
  const baseAt = (pos, face) => { const z = face.clone().setY(0).normalize(), x = new DD.T.Vector3().crossVectors(DD.UP, z); return new DD.T.Matrix4().makeBasis(x, DD.UP, z).setPosition(pos); };
  const pick = a => a[Math.floor(r() * a.length)];
  const lampC = night > .25 ? '#ffe2a0' : '#e8e8e8', leaf = DD.th.autumn ? ['#f0782b', '#f5b02d', '#d8472a', '#e89a2b'] : night > .6 ? ['#1f5a40', '#266a48'] : ['#35a852', '#4cc063', '#2c9447'];
  const awn = ['#e2532d', '#22c1a4', '#f6c433', '#3d8bfd', '#ff7ab0'], party = ['#ff4f5e', '#ffd23f', '#3ddc8f', '#3d8bfd', '#ff7ab0', '#ffffff'];
  const neonC = ['#ff4fd8', '#39e5ff', '#f6c433', '#7cff6b', '#ff5b3d', '#9d7bff'];
  const tower = (b, w, h, d, x, z) => {
    const c = pick(DD.th.pal), steps = h > 90 && r() < .6 ? 3 : h > 50 && r() < .5 ? 2 : 1; let y = 0, ww = w, dd = d;
    const fr = steps === 1 ? [1] : steps === 2 ? [.62, .38] : [.5, .3, .2];
    for (let i = 0; i < steps; i++) { const hh = h * fr[i]; B.bld(b, ww, hh, dd, x, z, y, c, r); y += hh; ww *= .72; dd *= .72; }
    if (steps > 1 && r() < .5) { M.box(b, .6, h * .12, .6, x, y, z, '#8d929e'); GL.box(b, 1, 1, 1, x, y + h * .12, z, '#ff5b3d'); }
    else if (h < 120 && r() < .5) { const tx = x + (r() - .5) * ww * .5, tz = z + (r() - .5) * dd * .5; for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(b, .25, 2.4, .25, tx + sx * 1.3, y, tz + sz * 1.3, '#3b3f49'); M.cyl(b, 2.1, 3.4, tx, y + 2.4, tz, '#9a6238'); M.geo(DD.G.cone, b, tx, y + 6.6, tz, 2.4, 1.7, 2.4, '#6a4428'); }
    if (w < 26) { M.box(b, w * .94, 3.8, .5, x, 0, z + d / 2 + .15, '#2a2d36'); GL.box(b, w * .7, 2.2, .1, x, .8, z + d / 2 + .42, night > .3 ? '#ffe2a0' : '#bfe9ff'); const ac = pick(awn); M.geo(DD.G.box, b, x, 4.3, z + d / 2 + 1.3, w * .9, .22, 2.7, ac, .32, 0, 0); for (let i = 0; i < 4; i++) M.geo(DD.G.box, b, x - w * .34 + i * w * .225, 4.34, z + d / 2 + 1.3, w * .1, .22, 2.72, '#ffffff', .32, 0, 0); }
    if (DD.th.neon && r() < .55) GL.box(b, .5, 6 + r() * 14, 2.2, x - w / 2 - .4, 8 + r() * 16, z + (r() - .5) * d * .5, pick(neonC));
    if (DD.th.neon && r() < .4) GL.box(b, w * .7, 2.4, .5, x, 6 + r() * 8, z + d / 2 + .3, pick(neonC));
  };
  const tree = (b, x, z, sc) => { M.cyl(b, .4 * sc, 3.2 * sc, x, 0, z, '#6a4428'); const c1 = pick(leaf); M.geo(DD.G.sph, b, x, 5.2 * sc, z, 2.7 * sc, 2.6 * sc, 2.7 * sc, c1); M.geo(DD.G.sph, b, x + 1.3 * sc, 6.6 * sc, z - .4 * sc, 1.9 * sc, 1.8 * sc, 1.9 * sc, pick(leaf)); M.geo(DD.G.sph, b, x - 1.2 * sc, 6.9 * sc, z + .5 * sc, 1.7 * sc, 1.6 * sc, 1.7 * sc, c1); };
  const lamp = (b, x, z) => { M.cyl(b, .16, 8.5, x, 0, z, '#3b3f49'); M.box(b, .2, .2, 3.2, x, 8.3, z + 1.6, '#3b3f49'); GL.geo(DD.G.sph, b, x, 8.1, z + 3.0, .55, .35, .55, lampC); };
  const taxi = (b, x, z, c2) => { M.box(b, 2.1, .9, 4.6, x, .45, z, c2 || '#f6c433'); M.box(b, 1.9, .75, 2.3, x, 1.35, z - .2, '#23262d'); M.box(b, 2.12, .2, 4.62, x, .75, z, '#17191e'); for (const s of [-1, 1]) for (const e of [-1.4, 1.4]) M.geo(DD.G.cyl, b, x + s * 1.05, .45, z + e, .45, .3, .45, '#111', 0, 0, Math.PI / 2); if (!c2) GL.box(b, .7, .25, .35, x, 2.1, z - .2, '#fff3b0'); GL.box(b, 1.6, .2, .1, x, .8, z + 2.32, night > .3 ? '#fff6d0' : '#ddd'); GL.box(b, 1.6, .2, .1, x, .8, z - 2.32, '#ff3b3b'); };
  const court = (b) => { M.box(b, 36, 1.2, 22, 0, 0, 0, '#d9d4c6'); M.box(b, 30, .6, 4, 0, 0, 12, '#cfc9ba'); M.box(b, 26, .6, 3, 0, .6, 11.5, '#cfc9ba'); M.box(b, 30, 13, 16, 0, 1.2, -2, '#e6e1d4'); for (let i = 0; i < 8; i++) M.cyl(b, .85, 11, -12.6 + i * 3.6, 1.2, 8.2, '#f1eee4'); M.box(b, 32, 1.6, 20, 0, 12.2, 0, '#dcd7c9'); M.geo(DD.G.prism, b, 0, 15.5, 8.4, 18.5, 3, 3.4, '#e6e1d4', -Math.PI / 2, 0, 0); M.box(b, 10, 3.2, 12, 0, 13.8, -3, '#cfc9ba'); GL.box(b, 3, 5, .2, 0, 2.2, 6.05, night > .3 ? '#ffd38a' : '#3a2d20'); };
  const brown = (b, x) => { const c = pick(DD.th.pal), h = DD.th.h[0] + r() * (DD.th.h[1] - DD.th.h[0]); B.bld(b, 9.6, h, 13, x, -6.5, 0, c, r); M.box(b, 10, .7, 13.4, x, h, -6.5, '#3a2a22'); M.box(b, 3, 1.6, 3.4, x - 2, 0, 1.4, '#6a5a50'); M.box(b, 3, .8, 1.6, x - 2, 0, 3.6, '#6a5a50'); M.box(b, 1.4, 2.6, .2, x - 2, 1.6, .05, '#2a1a14'); M.box(b, .15, 1.1, 3.2, x - 3.5, 1.6, 1.6, '#17191e'); M.box(b, .15, 1.1, 3.2, x - .5, 1.6, 1.6, '#17191e'); };
  const boat = (b, x, z) => { M.box(b, 2.6, 1.2, 8, x, -1.5, z, '#f1eee4'); M.box(b, 2.7, .3, 8.1, x, -.5, z, '#7a2e22'); M.cyl(b, .1, 11, x, -.3, z + .6, '#e9e3d2'); M.geo(DD.G.cone4, b, x, 5.6, z - 1.0, 2.6, 9.4, .08, '#fbf7ea', 0, Math.PI / 4, 0); };
  const cone = (b, x, z) => { M.geo(DD.G.cone, b, x, .75, z, .38, 1.3, .38, '#ff7a1a'); M.box(b, .9, .1, .9, x, .1, z, '#ff7a1a'); GL.box(b, .5, .14, .5, x, .75, z, '#fff'); };
  const kit = Object.entries(DD.th.kit), kitPick = () => { let v = r(); for (const [k, w] of kit) { if ((v -= w) <= 0) return k; } return kit[0][0]; };
  const trainZ = DD.th.train ? DD.S.P[0].z : null;
  for (const side of [-1, 1]) {
    let skip = 0;
    for (let s = 14; s < DD.S.len - 10; s += 12 + r() * 5) {
      DD.frame(s, DD.F1); const out = DD.F1.r.clone().multiplyScalar(side), face = out.clone().negate();
      const at = off => new DD.T.Vector3().copy(DD.F1.p).addScaledVector(out, off).setY(DD.th.ground === 'water' ? 0 : 0);
      const clear = (p, need) => DD.distToTrack(p.x, p.z) >= need && (trainZ === null || Math.abs(p.z - trainZ) > 16);
      if (Math.floor(s / 17) % 4 === 0) { const p = at(DD.WALL + 1.4).setY(DD.F1.p.y + .12); lamp(baseAt(p, face), 0, 0); }
      if (DD.th.ground !== 'water' && Math.floor(s / 13) % 3 === 1 && DD.th.kit.tree) { const p = at(DD.WALL + 4.2).setY(DD.F1.p.y + .12); tree(baseAt(p, face), 0, 0, .8); }
      if (DD.th.taxis && r() < .12 && DD.F1.p.y < .5) { const p = at(DD.WALL + 9.5), b = baseAt(p, DD.F1.t); if (clear(p, DD.WALL + 8)) { if (DD.th.police && r() < .5) { taxi(b, 0, 0, '#e9edf2'); DD.live.blink.push({p:p.clone().setY(2.2), ph:r() * 6}); } else taxi(b, 0, 0); } }
      if (DD.th.steam && r() < .07) DD.live.steam.push(at(DD.WALL + 3).setY(DD.F1.p.y + .3));
      if (skip > 0) { skip--; continue; }
      const kind = kitPick();
      if (kind === 'tower') {
        const w = 13 + r() * 9, d = 13 + r() * 9, h = DD.th.h[0] + r() * r() * (DD.th.h[1] - DD.th.h[0]) + r() * 10, p = at(DD.WALL + 14 + d / 2 + r() * 5);
        if (clear(p, DD.WALL + 12 + d / 2)) tower(baseAt(p, face), w, h, d, 0, 0);
        const p2 = at(DD.WALL + 46 + r() * 22); if (clear(p2, DD.WALL + 40)) tower(baseAt(p2, face), 16 + r() * 12, h * (1.1 + r() * .7), 16 + r() * 12, 0, 0);
      } else if (kind === 'brown') { const p = at(DD.WALL + 12.5); if (clear(p.clone().addScaledVector(out, 8), DD.WALL + 16)) { const b = baseAt(p, face); brown(b, 0); brown(b, 9.7); skip = 1; } }
      else if (kind === 'court') { const p = at(DD.WALL + 30); if (clear(p, DD.WALL + 26) && DD.F1.p.y < 1) { court(baseAt(p, face)); skip = 3; } }
      else if (kind === 'tree') { const p = at(DD.WALL + 10 + r() * 16); if (clear(p, DD.WALL + 9)) tree(baseAt(p, face), 0, 0, 1 + r() * .8); }
      else if (kind === 'lamp') { const p = at(DD.WALL + 8); if (clear(p, DD.WALL + 7)) lamp(baseAt(p, face), 0, 0); }
      else if (kind === 'cone') { const p = at(DD.WALL + 2.2 + r() * 3).setY(DD.F1.p.y + .12); cone(baseAt(p, face), 0, 0); if (r() < .4) M.box(baseAt(p, face), 3.4, 1.1, .3, 2.5, 0, 0, '#f3efe2'); }
      else if (kind === 'boat') { const p = at(DD.WALL + 26 + r() * 80); if (clear(p, DD.WALL + 22)) boat(baseAt(p, new DD.T.Vector3(r() - .5, 0, r() - .5)), 0, 0); }
    }
  }
  /* tunnel: walls, chamfered roof, light strips and a portal at each end */
  if (DD.S.tunnel) {
    const j0 = Math.floor(DD.S.tunnel[0] / DD.S.ds), j1 = Math.floor(DD.S.tunnel[1] / DD.S.ds), TW = DD.WALL + 1.4;
    const strip = (fa, fb, mat) => { const pos = [], idx = []; for (let j = j0; j <= j1; j++) { const a = fa(j % DD.NS), b = fb(j % DD.NS); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); if (j < j1) { const k = (j - j0) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new DD.T.BufferGeometry(); g.setAttribute('position', new DD.T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new DD.T.Mesh(g, mat); DD.world.add(m); return m; };
    const tunM = new DD.T.MeshToonMaterial({color:night > .6 ? '#2a2540' : '#4a4658', gradientMap:DD.gradT, side:DD.T.DoubleSide}), outM = new DD.T.MeshToonMaterial({color:night > .6 ? '#3a3350' : '#8d8a84', gradientMap:DD.gradT, side:DD.T.DoubleSide}), litM = new DD.T.MeshBasicMaterial({color:DD.th.accent, side:DD.T.DoubleSide}), whiteM = new DD.T.MeshBasicMaterial({color:'#fff6d8', side:DD.T.DoubleSide});
    for (const sd of [-1, 1]) { strip(j => DD.edge(j, sd * TW, 0), j => DD.edge(j, sd * TW, 6.6), tunM); strip(j => DD.edge(j, sd * TW, 6.6), j => DD.edge(j, sd * (TW - 4), 10.2), tunM); strip(j => DD.edge(j, sd * (TW - .05), 2.6), j => DD.edge(j, sd * (TW - .05), 3.1), litM); strip(j => DD.edge(j, sd * (TW - 3.6), 9.8), j => DD.edge(j, sd * (TW - 4.6), 10.15), whiteM); strip(j => DD.edge(j, sd * (TW + .5), 0), j => DD.edge(j, sd * (TW + .5), 11), outM); }
    strip(j => DD.edge(j, -(TW - 4), 10.2), j => DD.edge(j, TW - 4, 10.2), tunM).castShadow = true; strip(j => DD.edge(j, -(TW + .5), 11), j => DD.edge(j, TW + .5, 11), outM);
    for (const [ss, dir] of [[DD.S.tunnel[0], 1], [DD.S.tunnel[1], -1]]) { DD.frame(ss, DD.F1); const b = baseAt(DD.F1.p.clone(), DD.F1.t.clone().multiplyScalar(dir)); for (const sd of [-1, 1]) M.box(b, 3.4, 13, 3, sd * (TW + .6), 0, 0, '#f3efe2'); M.box(b, TW * 2 + 5, 3.4, 3, 0, 11, 0, DD.th.accent); M.box(b, TW * 2 + 6.4, .8, 3.6, 0, 14.4, 0, '#f3efe2'); for (let i = -4; i <= 4; i++) GL.box(b, 1.5, 1.5, .3, i * 3.2, 12, -1.6, i % 2 ? '#ffffff' : '#ffe27a'); }
    for (let ss = DD.S.tunnel[0] + 18; ss < DD.S.tunnel[1] - 10; ss += 26) { DD.frame(ss, DD.F1); const b = baseAt(DD.F1.p.clone(), DD.F1.t); for (const sd of [-1, 1]) M.box(b, .7, 6.6, 1.1, sd * (TW - .4), 0, 0, DD.th.accent); M.box(b, TW * 2 - 8, .5, 1.1, 0, 9.7, 0, DD.th.accent); }
  }
  /* jump ramp lips and flags */
  for (const js of DD.S.jumps) { DD.frame(js, DD.F1); const b = baseAt(DD.F1.p.clone(), DD.F1.t); M.box(b, DD.HALF * 2, 1.75, .5, 0, 0, 5, DD.th.accent); for (const sd of [-1, 1]) { M.cyl(b, .22, 7.5, sd * (DD.WALL + .9), 0, 5, '#f3efe2'); M.geo(DD.G.cone4, b, sd * (DD.WALL + .9), 8.6, 5, 1.6, 2.4, 1.6, DD.th.accent, Math.PI, Math.PI / 4, 0); } }
  /* race dressing: bunting, inflatable arches, grandstands, balloons */
  for (let s = 90; s < DD.S.len - 60; s += 150 + r() * 40) {
    DD.frame(s, DD.F1); if (DD.F1.p.y > 1.2 || DD.inTun(s - 6) || DD.inTun(s + 6)) continue; const b = baseAt(DD.F1.p.clone().setY(DD.F1.p.y + .1), DD.F1.t), wdt = DD.WALL + .9;
    for (const sd of [-1, 1]) { M.cyl(b, .18, 9.6, sd * wdt, 0, 0, '#f3efe2'); M.geo(DD.G.sph, b, sd * wdt, 9.8, 0, .4, .4, .4, DD.th.accent); }
    for (let i = 1; i < 19; i++) { const t = i / 19, x = DD.lerp(-wdt, wdt, t), y = 9.4 - Math.sin(t * Math.PI) * 2.2; M.geo(DD.G.cone4, b, x, y - .55, 0, .46, 1.0, .06, party[i % party.length], Math.PI, Math.PI / 4, 0); }
  }
  for (const f of [.3, .52, .78]) {
    DD.frame(f * DD.S.len, DD.F1); if (DD.F1.p.y > .6 || DD.inTun(f * DD.S.len - 8) || DD.inTun(f * DD.S.len + 8)) continue; const b = baseAt(DD.F1.p.clone().setY(DD.F1.p.y), DD.F1.t);
    M.geo(DD.G.arch, b, 0, 0, 0, 1, 1, 1, DD.th.accent); M.geo(DD.G.arch, b, 0, 0, .9, .985, .985, .7, '#ffffff'); M.geo(DD.G.arch, b, 0, 0, -.9, .985, .985, .7, '#ffffff');
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const bx = sd * (DD.WALL + 5 + (i % 2) * 1.2), by = 8 + i * 1.5; M.box(b, .06, by, .06, bx, 0, i * .6 - 1, '#f3efe2'); M.geo(DD.G.sph, b, bx, by + .9, i * .6 - 1, .95, 1.15, .95, party[(i + (sd > 0 ? 2 : 0)) % 5]); }
  }
  for (const sd of [-1, 1]) {
    DD.frame(46, DD.F1); const p = DD.F1.p.clone().addScaledVector(DD.F1.r, sd * (DD.WALL + 15)); if (DD.distToTrack(p.x, p.z) < DD.WALL + 12) continue;
    const b = baseAt(p.setY(0), DD.F1.r.clone().multiplyScalar(-sd));
    for (let i = 0; i < 5; i++) { M.box(b, 50, 1.3 * (i + 1), 2.6, 0, 0, -i * 2.6, i % 2 ? '#dfe3ea' : '#c9ced8'); for (let j = 0; j < 22; j++) if (r() < .85) { const cx2 = -23 + j * 2.2 + r() * .5, cy = 1.3 * (i + 1); M.geo(DD.G.sph, b, cx2, cy + .75, -i * 2.6, .5, .72, .45, pick(party)); M.geo(DD.G.sph, b, cx2, cy + 1.75, -i * 2.6, .36, .36, .36, pick(['#f1c9a5', '#c98f6a', '#8a5a3c', '#f6dcc0'])); } }
    for (const ex of [-24, 24]) M.box(b, .5, 13, .5, ex, 0, -12.4, '#3b3f49'); M.geo(DD.G.box, b, 0, 12.6, -5.5, 52, .5, 15, DD.th.accent, .12, 0, 0);
  }
  if (night < .6 && DD.th.skyline !== false) { const bl = new DD.T.Group(), bm2 = new DD.Merger(), I = new DD.T.Matrix4(); bm2.geo(DD.G.sph, I, 0, 0, 0, 30, 9, 9, DD.th.accent); bm2.geo(DD.G.sph, I, 0, 0, 0, 30.2, 2.4, 9.2, '#ffffff'); bm2.box(I, 9, 3, 4, 0, -11.5, 0, '#3b3f49'); for (const a of [0, 1.57, 3.14, 4.71]) bm2.geo(DD.G.box, I, -26, Math.sin(a) * 5.5, Math.cos(a) * 5.5, 8, 6.5, .5, '#ffffff', a, 0, 0); const bme = bm2.mesh(new DD.T.MeshToonMaterial({vertexColors:true, gradientMap:DD.gradT, fog:false})); bl.add(bme); DD.world.add(bl); DD.live.blimp = bl; }
  /* the inside of the loop and the far skyline */
  const cx = (DD.S.minX + DD.S.maxX) / 2, cz = (DD.S.minZ + DD.S.maxZ) / 2, I4 = new DD.T.Matrix4();
  for (let i = 0; i < 260; i++) {
    const far = i < 150, a = r() * 6.28, rad = far ? 700 + r() * 500 : r() * 420, x = cx + Math.cos(a) * rad * (far ? 1 : 1), z = cz + Math.sin(a) * rad * (far ? .85 : .6);
    if (DD.distToTrack(x, z) < 95 || (trainZ !== null && Math.abs(z - trainZ) < 22)) continue;
    I4.makeTranslation(x, DD.th.ground === 'water' && !far ? -1.6 : 0, z);
    if (!far && (DD.th.ground === 'grass')) { if (r() < .8) tree(I4, 0, 0, 1.2 + r()); else if (DD.th.skyline !== false) tower(I4, 14, 14 + r() * 20, 14, 0, 0); }
    else if (!far && DD.th.ground === 'sand') { if (r() < .28) tree(I4, 0, 0, .55 + r() * .45); }
    else if (!far && DD.th.ground === 'water') { if (r() < .5) boat(I4.makeTranslation(x, 0, z), 0, 0); }
    else if (DD.th.skyline !== false) tower(I4, 20 + r() * 26, (far ? 90 + r() * r() * 300 : DD.th.h[0] + r() * (DD.th.h[1] - DD.th.h[0])), 20 + r() * 26, 0, 0);
    else if (!far && r() < .45) tree(I4, 0, 0, 1 + r() * .8);
  }
  if (DD.th.spire) { I4.makeTranslation(cx, 0, cz); const c = '#8f8a9c'; let y = 0; for (const [w, h] of [[70, 60], [54, 130], [40, 70], [26, 40], [14, 26]]) { B.bld(I4, w, h, w * .8, 0, 0, y, c, r); y += h; } M.geo(DD.G.cone, I4, 0, y + 22, 0, 4, 44, 4, '#c9c4d6'); GL.box(I4, 1.2, 46, 1.2, 0, y + 30, 0, DD.th.accent); }
  if (DD.th.harbor) { /* a harbor statue on a star-shaped base */
    I4.makeTranslation(cx + 60, -1.6, cz - 30); M.box(I4, 34, 6, 34, 0, 0, 0, '#b9b3a3'); M.box(I4, 16, 26, 16, 0, 6, 0, '#cfc9ba'); M.geo(DD.G.cone, I4, 0, 52, 0, 7, 40, 7, '#6fb8a4'); M.geo(DD.G.sph, I4, 0, 74, 0, 3.4, 4, 3.4, '#6fb8a4'); M.box(I4, 2, 18, 2, 5, 68, 0, '#6fb8a4'); GL.geo(DD.G.sph, I4, 5, 88, 0, 2.2, 3, 2.2, '#ffd166');
  }
  if (DD.th.harbor || DD.th.bridge) { /* suspension bridge pylons over the highest hump */
    let hi = 0; for (let i = 0; i < DD.NS; i++) if (DD.S.P[i].y > DD.S.P[hi].y) hi = i;
    const b = baseAt(DD.S.P[hi].clone().setY(0), DD.S.Tn[hi]), stone = DD.th.harbor ? '#8a6f5c' : '#6a6f7b';
    for (const s of [-1, 1]) { M.box(b, 5, 64, 7, s * (DD.WALL + 10), -2, 0, stone); GL.box(b, 1, 1, 1, s * (DD.WALL + 10), 62.5, 0, '#ff5b3d'); for (const dz of [-1, 1]) for (let k = 1; k < 9; k++) M.box(b, .35, 60 - k * 6.4, .35, s * (DD.WALL + 9), 9, dz * k * 13, '#d9d4c6'); for (const dz of [-1, 1]) M.geo(DD.G.box, b, s * (DD.WALL + 9), 35, dz * 55, .6, .6, 122, '#d9d4c6', dz * .47, 0, 0); }
    M.box(b, (DD.WALL + 10) * 2 + 5, 5, 6, 0, 44, 0, stone); M.box(b, (DD.WALL + 10) * 2 + 5, 4, 6, 0, 58, 0, stone);
  }
  if (DD.th.train) { /* elevated line crossing the start straight, with a train */
    I4.identity(); for (let x = -1000; x <= 1000; x += 40) { if (DD.distToTrack(x, trainZ) > DD.WALL + 10) { M.box(I4, 2, 17, 2, x, 0, trainZ - 5, '#4a4f3f'); M.box(I4, 2, 17, 2, x, 0, trainZ + 5, '#4a4f3f'); M.box(I4, 2, 1.6, 12, x, 15.4, trainZ, '#4a4f3f'); } }
    M.box(I4, 2040, 1.4, 1.2, 0, 17, trainZ - 4, '#565c49'); M.box(I4, 2040, 1.4, 1.2, 0, 17, trainZ + 4, '#565c49'); M.box(I4, 2040, .3, 9, 0, 18.3, trainZ, '#3f4436');
    const tg = new DD.T.Group(), tm = new DD.Merger(), tgw = new DD.Merger(), I = new DD.T.Matrix4();
    for (let i = 0; i < 6; i++) { tm.box(I, 24, 5, 6, i * 25.4, 0, 0, '#aeb6c2'); tm.box(I, 24.1, .7, 6.1, i * 25.4, 1, 0, '#2d5fb8'); tgw.box(I, 20, 1.5, 6.15, i * 25.4, 2.6, 0, night > .3 ? '#ffe9a6' : '#39455a'); }
    const tb = tm.mesh(new DD.T.MeshStandardMaterial({vertexColors:true, metalness:.6, roughness:.35})); tb.castShadow = true; tg.add(tb, tgw.mesh(new DD.T.MeshBasicMaterial({vertexColors:true}))); tg.position.set(-900, 18.5, trainZ); DD.world.add(tg); DD.live.train = tg;
  }
  const winT = DD.tex(512, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const g = c.createLinearGradient(0, j * 64, 0, j * 64 + 64); g.addColorStop(0, night > .6 ? '#1c2230' : '#46546a'); g.addColorStop(1, night > .6 ? '#121722' : '#2e3a4e'); c.fillStyle = g; c.fillRect(i * 64 + 12, j * 64 + 10, 40, 42); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(i * 64 + 12, j * 64 + 10, 40, 6); } }, true);
  const lr = DD.rng(t.seed + 99), litT = DD.tex(512, 512, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (lr() < .2 + night * .2) { c.fillStyle = lr() < .7 ? '#ffd98a' : lr() < .5 ? '#bfe3ff' : '#fff1d0'; c.globalAlpha = .5 + lr() * .5; c.fillRect(i * 64 + 12, j * 64 + 10, 40, 42); } c.globalAlpha = 1; }, true);
  const bm = B.mesh(new DD.T.MeshToonMaterial({map:winT, emissiveMap:litT, emissive:'#ffffff', emissiveIntensity:night * .62, vertexColors:true, gradientMap:DD.gradT})); bm.receiveShadow = true; DD.world.add(bm);
  const sm = M.mesh(new DD.T.MeshToonMaterial({vertexColors:true, gradientMap:DD.gradT})); sm.castShadow = true; sm.receiveShadow = true; DD.world.add(sm);
  DD.world.add(GL.mesh(new DD.T.MeshBasicMaterial({vertexColors:true})));

  /* billboards: the official topic headings for this subject */
  const boards = (DD.D.outline && DD.D.outline[t.id]) || [t.subject];
  for (let i = 0, n = Math.max(6, Math.min(12, boards.length * 2)); i < n; i++) {
    const s = (i + .35) / n * DD.S.len, side = i % 2 ? 1 : -1; DD.frame(s, DD.F1); if (DD.F1.p.y > 1.5) continue;
    const text = boards[i % boards.length].toUpperCase(), bt = DD.tex(512, 224, (c, w, h) => { c.fillStyle = '#f3f1e7'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a6a45'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#f3f1e7'; c.textAlign = 'center'; c.textBaseline = 'middle'; const words = text.split(' '), lines = ['']; words.forEach(wd => { if ((lines[lines.length - 1] + ' ' + wd).trim().length > 15 && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + wd).trim(); }); const fs = Math.min(170 / lines.length, 760 / Math.max(...lines.map(l => l.length))); c.font = '800 ' + fs + 'px Overpass, Arial, sans-serif'; lines.forEach((l, k) => c.fillText(l, w / 2, h / 2 + (k - (lines.length - 1) / 2) * fs * 1.05)); });
    const bd = new DD.T.Mesh(new DD.T.PlaneGeometry(18, 7.9), new DD.T.MeshBasicMaterial({map:bt})), pos = DD.F1.p.clone().addScaledVector(DD.F1.r, side * (DD.WALL + 11)).setY(DD.F1.p.y + 11);
    bd.position.copy(pos); bd.lookAt(pos.clone().sub(DD.F1.t).addScaledVector(DD.F1.r, -side * .25)); DD.world.add(bd);
    const bb = baseAt(pos.clone().setY(DD.F1.p.y), DD.F1.t); const pm = new DD.Merger(); pm.box(bb, .5, 7.2, .5, -6, 0, .4, '#6a6f7b'); pm.box(bb, .5, 7.2, .5, 6, 0, .4, '#6a6f7b'); pm.box(bb, 18.6, 8.5, .3, 0, 6.8, .3, '#3b3f49'); DD.world.add(pm.mesh(new DD.T.MeshStandardMaterial({vertexColors:true, roughness:.8})));
  }

  /* start gantry with its three lights */
  DD.frame(0, DD.F0); const gb = baseAt(DD.F0.p.clone(), DD.F0.t), gmr = new DD.Merger();
  for (const s of [-1, 1]) gmr.box(gb, 1, 11, 1, s * (DD.WALL + 1), 0, 0, '#3b3f49'); gmr.box(gb, (DD.WALL + 1) * 2 + 1, 3.4, 1, 0, 9, 0, '#17191e');
  DD.world.add(gmr.mesh(new DD.T.MeshStandardMaterial({vertexColors:true, roughness:.6})));
  const banT = DD.tex(1024, 128, (c, w, h) => { c.fillStyle = '#17191e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6c433'; c.font = '76px Bungee, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.name.toUpperCase(), w / 2, h / 2 + 4); });
  const ban = new DD.T.Mesh(new DD.T.PlaneGeometry(26, 3.2), new DD.T.MeshBasicMaterial({map:banT})); ban.position.copy(DD.F0.p).setY(DD.F0.p.y + 10.7).addScaledVector(DD.F0.t, -.56); ban.lookAt(ban.position.clone().sub(DD.F0.t)); DD.world.add(ban);
  for (let i = 0; i < 3; i++) { const l = new DD.T.Mesh(DD.G.sph, new DD.T.MeshBasicMaterial({color:'#33363f'})); l.scale.setScalar(.75); l.position.copy(DD.F0.p).setY(DD.F0.p.y + 8.2).addScaledVector(DD.F0.r, (i - 1) * 2.4).addScaledVector(DD.F0.t, -.7); DD.world.add(l); DD.live.lights.push(l); }

  /* docket boxes and boost pads */
  const boxT = DD.tex(128, 128, (c, w, h) => { c.fillStyle = '#f6c433'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17191e'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(10, 10, w - 20, 22); c.fillStyle = '#17191e'; c.font = '800 92px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('§', w / 2, h / 2 + 8); });
  const boxM = new DD.T.MeshStandardMaterial({map:boxT, emissive:'#f6c433', emissiveMap:boxT, emissiveIntensity:.55, transparent:true, opacity:.93, roughness:.3});
  for (let i = 0; i < DD.GPL; i++) { let s = (.14 + i * .215) * DD.S.len, bestK = 1e9; for (let o = -.04; o <= .04; o += .004) { const c = (.14 + i * .215 + o) * DD.S.len; let kk = 0; for (let j = -3; j <= 3; j++) { DD.frame(c + j * 9, DD.F1); kk += Math.abs(DD.F1.k) + Math.max(0, DD.F1.p.y) * .02; } for (const jp of DD.S.jumps) if (c > jp - 90 && c < jp + 110) kk += 1; if (kk < bestK) { bestK = kk; s = c; } } const row = {s, m:[], hideT:0}; DD.frame(s, DD.F1); for (const l of DD.LANES) { const b = new DD.T.Mesh(new DD.T.BoxGeometry(2.8, 2.8, 2.8), boxM); b.position.copy(DD.F1.p).addScaledVector(DD.F1.r, l * DD.HALF).setY(DD.F1.p.y + 2.5); b.castShadow = true; DD.world.add(b); row.m.push(b); } DD.live.boxes.push(row); }
  const padT = DD.tex(64, 128, (c, w, h) => { c.fillStyle = '#12151c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#39e5ff'; c.lineWidth = 9; for (let y = 0; y < 5; y++) { c.beginPath(); c.moveTo(6, h - y * 32 + 10); c.lineTo(w / 2, h - y * 32 - 14); c.lineTo(w - 6, h - y * 32 + 10); c.stroke(); } }, true); DD.live.padTex = padT;
  for (let i = 0; i < DD.GPL; i++) { const s = (i + .2) / DD.GPL * DD.S.len, d = (i % 2 ? .5 : -.5); DD.frame(s, DD.F1); if (DD.F1.p.y > .3) continue; const p = new DD.T.Mesh(new DD.T.PlaneGeometry(6.5, 11), new DD.T.MeshBasicMaterial({map:padT})); DD._m.makeBasis(DD.F1.r, DD.F1.t, new DD.T.Vector3().crossVectors(DD.F1.r, DD.F1.t)); p.quaternion.setFromRotationMatrix(DD._m); p.position.copy(DD.F1.p).addScaledVector(DD.F1.r, d * DD.HALF).setY(DD.F1.p.y + .1); DD.world.add(p); DD.live.pads.push({s, d}); }

  /* arrow boards on the outside of tight corners */
  { const arT = DD.tex(64, 64, (c) => { c.fillStyle = '#17191e'; c.fillRect(0, 0, 64, 64); c.fillStyle = DD.th.accent; c.fillRect(4, 4, 56, 56); c.fillStyle = '#17191e'; c.beginPath(); c.moveTo(14, 10); c.lineTo(34, 10); c.lineTo(52, 32); c.lineTo(34, 54); c.lineTo(14, 54); c.lineTo(32, 32); c.closePath(); c.fill(); }), arM = new DD.T.MeshBasicMaterial({map:arT, side:DD.T.DoubleSide}), arG = new DD.T.PlaneGeometry(3.4, 3.4); let n = 0;
    for (let ss = 0; ss < DD.S.len && n < 90; ss += 9) { DD.frame(ss, DD.F1); if (Math.abs(DD.F1.k) < .0085 || DD.inTun(ss)) continue; const out = DD.F1.k > 0 ? -1 : 1, m = new DD.T.Mesh(arG, arM); m.position.copy(DD.F1.p).addScaledVector(DD.F1.r, out * (DD.WALL + 2.2)).setY(DD.F1.p.y + 3.1); m.lookAt(m.position.clone().sub(DD.F1.t).addScaledVector(DD.F1.r, -out * .5)); if (DD.F1.k < 0) m.scale.x = -1; DD.world.add(m); n++;
      const post = new DD.T.Mesh(DD.G.kc, DD.toon('#3b3f49')); post.scale.set(.14, 1.6, .14); post.position.copy(m.position).setY(DD.F1.p.y + .8); DD.world.add(post); } }
  /* jump ramp surfaces */
  for (const js of DD.S.jumps) { DD.frame(js, DD.F1); const ang = Math.atan2(1.7, 10), up = DD.F1.t.clone().multiplyScalar(Math.cos(ang)).addScaledVector(DD.UP, Math.sin(ang)), nz = new DD.T.Vector3().crossVectors(DD.F1.r, up), rm = new DD.T.MeshBasicMaterial({map:padT, side:DD.T.DoubleSide});
    for (const o of [-8.7, 0, 8.7]) { const pm = new DD.T.Mesh(new DD.T.PlaneGeometry(8.5, 10.2), rm); DD._m.makeBasis(DD.F1.r, up, nz); pm.quaternion.setFromRotationMatrix(DD._m); pm.position.copy(DD.F1.p).addScaledVector(DD.F1.r, o).setY(DD.F1.p.y + .95); DD.world.add(pm); } }
  /* bagels: collect five for a free boost */
  const bagM = DD.toon('#e0a85c', {emissive:'#7a4a10', emissiveIntensity:.35}), seedM = DD.toon('#fff3d0');
  for (let i = 0; i < DD.GPL * 2; i++) { const s0 = (i + .42) / (DD.GPL * 2) * DD.S.len, lane = [-.55, 0, .55][Math.floor(r() * 3)]; for (let j = 0; j < 4; j++) { const s = s0 + j * 5.5, m = new DD.T.Mesh(DD.G.bagel, bagM); const sd = new DD.T.Mesh(DD.G.bagel, seedM); sd.scale.set(1.01, 1.01, .55); m.add(sd); m.castShadow = true; DD.world.add(m); DD.live.bagels.push({s, d:lane, m, gone:false, ph:j}); } }
  /* karts */
  const me = DD.DRIVERS.find(x => x.kind === DD.save.driver) || DD.DRIVERS[0];
  let pk = null;
  try {
    const look = window.DDCosmetics && DDCosmetics.get && DDCosmetics.get();
    if (look && DD.cars && DD.cars.build) pk = DD.cars.build(look);
  } catch (e) { pk = null; }
  if (!pk) pk = DD.buildKart(me.color, me.kind, null);
  DD.world.add(pk.g); DD.live.player = pk; DD.live.driver = me.kind;
  if (DD.ghost && DD.ghost.reset) DD.ghost.reset();
  try {
    const ghost = DD.buildKart('#9aa3b5', me.kind, null);
    ghost.g.traverse(o => { if (o.material && o.material.clone) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; } });
    ghost.g.visible = false; DD.world.add(ghost.g); DD.live.ghost = ghost;
  } catch (e) { DD.live.ghost = null; }
  DD.field().forEach(rv => { const k = DD.buildKart(rv.color, rv.kind, rv.name); DD.world.add(k.g); DD.live.karts.push(k); });
  DD.world.add(DD.pts3); DD.pp.life.fill(0); DD.pp.size.fill(0);
}
DD.ambient = function ambient(dt) {
  DD.live.boxes.forEach((row, i) => { row.hideT = Math.max(0, row.hideT - dt); row.m.forEach((b, j) => { b.visible = row.hideT <= 0; b.rotation.y = DD.clock * 1.6 + j; b.rotation.x = DD.clock * .9 + i; b.position.y = DD.frame(row.s, DD.F2).p.y + 2.5 + Math.sin(DD.clock * 3 + j * 2) * .35; }); });
  if (DD.live.padTex) DD.live.padTex.offset.y = (DD.clock * 1.6) % 1;
  for (const b of DD.live.bagels) { b.m.visible = !b.gone; if (!b.gone) { DD.frame(b.s, DD.F2); b.m.position.copy(DD.F2.p).addScaledVector(DD.F2.r, b.d * DD.HALF).setY(DD.F2.p.y + 1.7 + Math.sin(DD.clock * 3 + b.ph) * .18); b.m.rotation.y = DD.clock * 2.4 + b.ph * .5; } }
  if (DD.live.blimp) { const a = DD.clock * .03; DD.live.blimp.position.set((DD.S.minX + DD.S.maxX) / 2 + Math.cos(a) * 520, 230, (DD.S.minZ + DD.S.maxZ) / 2 + Math.sin(a) * 380); DD.live.blimp.rotation.y = -a + Math.PI; }
  if (DD.live.water) { DD.live.water.offset.x = DD.clock * .004; DD.live.water.offset.y = DD.clock * .007; }
  DD.live.clouds.forEach(c => { c.position.x += dt * 6; if (c.position.x > 1700) c.position.x = -1700; });
  if (DD.live.train) { DD.live.train.position.x += dt * 78; if (DD.live.train.position.x > 1000) DD.live.train.position.x = -1150; }
  if (DD.live.stars) DD.live.stars.material.opacity = .7 + Math.sin(DD.clock * 2) * .15;
  for (const s of DD.live.steam) if (Math.random() < dt * 4) DD.emit(s, (Math.random() - .5) * .8, 2.2 + Math.random() * 1.5, (Math.random() - .5) * .8, DD.th.night > .6 ? '#4a5068' : '#c9ccd2', 1.8, 2.4, -.2, 2.2, .07);
  for (const b of DD.live.blink) if (Math.random() < dt * 14) DD.emit(b.p, 0, 0, 0, Math.sin(DD.clock * 9 + b.ph) > 0 ? '#ff2a3d' : '#2a6bff', 5, .12, 0, 0, .9);
  DD.stepParticles(dt);
}
}

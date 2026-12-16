/* Docket Dash core. State, tracks, and constants. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
DD.T = window.THREE;
DD.D = window.BAR_DATA || {questions:[], facts:[], outline:{}, note:''};
DD.$ = s => document.querySelector(s);
DD.cv = DD.$('#cv'), DD.fx = DD.$('#fx'), DD.fxc = DD.fx.getContext('2d');
DD.COARSE = window.matchMedia('(pointer:coarse)').matches;
DD.REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
DD.TRACKS = [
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
DD.SUBJECT = Object.fromEntries(DD.TRACKS.map(t => [t.id, t.subject]));
DD.TH = {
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
DD.KEY = 'docketdash.v1';
DD.save = {q:{}, best:{}, mute:false};
if (window.DDPackState && DDPackState.boot) DDPackState.boot(DD);
else { try { const s = JSON.parse(localStorage.getItem(DD.KEY) || 'null'); if (s && s.q) DD.save = Object.assign(DD.save, s); } catch (e) {} }
DD.persist = () => { try { localStorage.setItem(DD.KEY, JSON.stringify(DD.save)); } catch (e) {} };
DD.save.tr = DD.save.tr || {};
DD.save.days = DD.save.days || [];
DD.today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), DD.IVS = [1, 3, 7, 14, 30];
DD.isDue = r => !!r && (r.due === undefined || DD.today() >= r.due);
DD.isHeld = q => { const r = DD.save.q[q.id]; return !!(r && r.m >= 1 && !r.w); };
DD.schedule = function schedule(r, ok) {
  const t = DD.today();
  if (!ok) { r.w = true; r.iv = 0; r.due = t + 1; r.m = 0; }
  else if (r.due === undefined || t >= r.due) { if (r.last !== undefined && r.last < t) r.m = (r.m || 0) + 1; r.iv = r.w ? 1 : (DD.IVS.find(v => v > (r.iv || 0)) || 30); r.due = t + r.iv; r.w = false; }
  r.last = t;
}
DD.HALF = 13, DD.WALL = DD.HALF + 1.6, DD.LAPS = 3, DD.GPL = 4, DD.NS = 1400;
DD.CC = {50:{v:58, mph:60}, 100:{v:76, mph:80}, 150:{v:94, mph:100}};
DD.MAXS = 76, DD.ACCEL = DD.MAXS / 2.6, DD.ccNow = 100;
DD.RB = {50:1.06, 100:1.09, 150:1.11};
DD.setCC = function setCC(cc) { DD.ccNow = DD.CC[cc] ? +cc : 100; DD.MAXS = DD.CC[DD.ccNow].v; DD.ACCEL = DD.MAXS / 2.6; }
DD.LANES = [-.62, 0, .62], DD.UP = new DD.T.Vector3(0, 1, 0);
DD.SLOTS = [{k:1.0, acc:.80}, {k:.985, acc:.70}, {k:.97, acc:.65}, {k:.955, acc:.55}, {k:.94, acc:.50}];
DD.RIVALS = [
  {name:'Res Ipsa Rita',      color:'#e2532d', kind:'raccoon',  k:1.0, acc:.80},
  {name:'Stare Decisis Stan', color:'#3d8bfd', kind:'squirrel', k:.985, acc:.70},
  {name:'Voir Dire Vera',     color:'#b56bff', kind:'pigeon',   k:.97, acc:.65},
  {name:'Habeas Hal',         color:'#19b3a6', kind:'bulldog',  k:.955, acc:.55},
  {name:'Estoppel Elle',      color:'#ff7ab0', kind:'cat',      k:.94, acc:.50}
];
DD.rng = function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
DD.lerp = (a, b, p) => a + (b - a) * p, DD.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
DD.col = h => new DD.T.Color(h);

/* Tests for game/packs.js and game/packs/bar-ny/pack.js. Run: node tools/check-packs.js */
const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const store = {}; let lsThrows = false;
globalThis.localStorage = {
  getItem: k => { if (lsThrows) throw new Error('blocked'); return k in store ? store[k] : null; },
  setItem: (k, v) => { if (lsThrows) throw new Error('blocked'); store[k] = String(v); }
};
const P = require('../game/packs.js'); require('../game/packs/bar-ny/pack.js');
const good = () => ({ id: 'test-pack', name: 'T', kind: 'other', status: 'beta', accent: '#112233', subjects: [{ id: 'a', label: 'A', short: 'A' }], questionFiles: [] });

ok(P.get('bar-ny') && P.get('bar-ny').status === 'ready', 'bar-ny registered ready');
ok(P.subjectsOf('bar-ny').length === 8 && P.subjectsOf('bar-ny')[0].id === 'civpro', 'bar-ny has 8 subjects');
['lsat', 'gre', 'mcat', 'bar-ca'].forEach(id => ok(P.get(id) && P.get(id).status === 'soon' && P.get(id).blurb, id + ' soon placeholder with blurb'));
ok(P.subjectsOf('mcat').length === 4 && P.subjectsOf('gre').length === 3 && P.subjectsOf('lsat').length === 2, 'placeholder subject counts');
ok(P.subjectsOf('nope').length === 0, 'unknown pack has no subjects');
ok(/^Unofficial practice\. Not affiliated/.test(P.DISCLAIMER), 'disclaimer string');

/* bad input rejected, never throws */
const mut = f => { const p = good(); f(p); return p; };
const rejects = {
  'null': null, 'string': 'x',
  'bad id caps': mut(p => p.id = 'Bad_Id'), 'bad id space': mut(p => p.id = 'a b'), 'empty name': mut(p => p.name = ''),
  'bad kind': mut(p => p.kind = 'zzz'), 'bad status': mut(p => p.status = 'live'), 'bad accent': mut(p => p.accent = 'red'), 'short hex': mut(p => p.accent = '#fff'),
  'no subjects': mut(p => p.subjects = []), 'subject missing label': mut(p => p.subjects = [{ id: 'a', short: 'A' }]),
  'dup subject': mut(p => p.subjects = [{ id: 'a', label: 'A', short: 'A' }, { id: 'a', label: 'B', short: 'B' }]),
  'questionFiles not array': mut(p => p.questionFiles = 'x'), 'questionFiles non-string': mut(p => p.questionFiles = [1]), 'bad terms': mut(p => p.terms = { docket: '' })
};
Object.keys(rejects).forEach(k => { let r; try { r = P.register(rejects[k]); } catch (e) { r = 'threw'; } ok(r === null, 'rejects ' + k); ok(P.validate(rejects[k]).length > 0, 'validate flags ' + k); });
ok(!P.get('Bad_Id') && !P.get('test-pack'), 'nothing leaked from bad input');
const before = P.list().length;
const r = P.register(good()); ok(r && r.terms.docket === 'Docket' && r.terms.brief === 'Brief' && r.terms.court === 'Courtroom', 'terms default');
ok(P.list().length === before + 1, 'list grows'); P.register(good()); ok(P.list().length === before + 1, 're-register replaces, no dup');
const g = P.get('test-pack'); g.subjects.push({ id: 'zz' }); ok(P.get('test-pack').subjects.length === 1, 'get returns a copy');

/* storageKey backward compat */
ok(P.storageKey('bar-ny', 'srs') === 'docketdash.srs', 'bar-ny key unchanged');
ok(P.storageKey('lsat', 'srs') === 'docketdash.lsat.srs', 'other pack key prefixed');

/* active / setActive / fallback */
ok(P.active().id === 'bar-ny', 'default active bar-ny');
P.register(Object.assign(good(), { id: 'beta-one' }));
ok(P.setActive('beta-one') === 'beta-one' && store['docketdash.pack'] === 'beta-one' && P.active().id === 'beta-one', 'setActive persists');
ok(P.setActive('does-not-exist') === 'bar-ny' && P.active().id === 'bar-ny', 'unknown id falls back');
ok(P.setActive('lsat') === 'bar-ny', 'soon pack not selectable');
ok(P.setActive(42) === 'bar-ny' && P.setActive(null) === 'bar-ny', 'non-string falls back');
store['docketdash.pack'] = 'ghost'; ok(P.active().id === 'bar-ny', 'stale stored id falls back');
store['docketdash.pack'] = 'beta-one'; ok(P.active().id === 'beta-one', 'stored id read');
lsThrows = true; let t = true; try { P.setActive('bar-ny'); P.active(); } catch (e) { t = false; } ok(t, 'localStorage throwing is swallowed'); ok(P.active().id === 'bar-ny', 'works without storage');
lsThrows = false; delete store['docketdash.pack'];

/* onChange */
let calls = [], off = P.onChange(a => calls.push(a.id)); P.onChange(() => { throw new Error('bad listener'); });
P.setActive('beta-one'); P.setActive('beta-one'); P.setActive('bar-ny');
ok(calls.join() === 'beta-one,bar-ny', 'onChange fires on change only: ' + calls.join());
off(); P.setActive('beta-one'); ok(calls.length === 2, 'unsubscribe works'); ok(typeof P.onChange(null) === 'function', 'onChange(non-fn) safe');

if (bad.length) { console.log('check-packs FAIL\n' + bad.join('\n')); process.exit(1); }
console.log('check-packs ok');

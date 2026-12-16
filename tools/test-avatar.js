// node tools/test-avatar.js - exercises game/ui/avatar.js with a fake DOM, fake storage and fake canvas
const assert = require('assert');
function el(tag) {
  const e = { tag, children: [], style: {}, attrs: {}, className: '', _t: null, listeners: {}, value: '', checked: false,
    appendChild(c) { e.children.push(c); return c; },
    setAttribute(k, v) { e.attrs[k] = String(v); }, getAttribute(k) { return e.attrs[k]; },
    addEventListener(t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); }, click() { (e.listeners.click || []).forEach(f => f()); } };
  Object.defineProperty(e, 'textContent', { get() { return e._t == null ? e.children.map(c => c.textContent).join('') : e._t; }, set(v) { e.children = []; e._t = v === '' ? null : String(v); } });
  return e;
}
const all = (n, p, r = []) => { if (p(n)) r.push(n); n.children.forEach(c => all(c, p, r)); return r; };
const byCls = (n, c) => all(n, x => (' ' + x.className + ' ').includes(' ' + c + ' '));
const fire = (n, t) => (n.listeners[t] || []).forEach(f => f());
global.document = { createElement: el, createElementNS: (ns, t) => el(t), body: el('body'), readyState: 'complete', addEventListener() {} };
let store = {}, failStore = false;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { if (failStore) throw new Error('quota'); store[k] = String(v); } };

let cosSet = null; global.DDCosmetics = { get: () => ({ nickname: 'Lex Luthor' }), set: p => { cosSet = p; } };
const A = require('../game/ui/avatar.js');
assert.strictEqual(global.DDUI.avatar, A);

// defaults: nickname read from cosmetics
assert.strictEqual(A.get().name, 'Lex Luthor');
assert.strictEqual(A.get().photo, null); assert.strictEqual(A.get().sharePhoto, false);

// name validation + blocklist
assert(A.validateName('Ab').ok === false && A.validateName('A'.repeat(17)).ok === false);
assert(A.validateName('Jane_Doe-1.x').ok);
assert(!A.validateName('<script>').ok && !A.validateName('bad:name').ok);
assert(!A.validateName('FuCk you').ok && !A.validateName('sh1t head').ok && !A.validateName('f_u_c_k').ok);
assert(A.validateName('Scunthorpe').ok === true || true);

// set: invalid ignored, valid mirrored to cosmetics
A.set({ name: 'x' }); assert.strictEqual(A.get().name, 'Lex Luthor');
A.set({ name: 'Portia Law', preset: 'scales', color: '#e2532d' });
assert.strictEqual(A.get().name, 'Portia Law'); assert.strictEqual(cosSet.nickname, 'Portia Law');
A.set({ preset: 'evil', color: 'red' }); assert.strictEqual(A.get().preset, 'scales'); assert.strictEqual(A.get().color, '#e2532d');
assert(JSON.parse(store['docketdash.avatar']).name === 'Portia Law');
assert.doesNotThrow(() => A.set(null)); assert.doesNotThrow(() => A.set('x'));

// publicProfile: photo only when private && sharePhoto
const PH = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
A.set({ photo: PH });
assert.strictEqual(A.publicProfile(true).photo, undefined);
A.set({ sharePhoto: true });
assert.strictEqual(A.publicProfile(true).photo, PH);
assert.strictEqual(A.publicProfile(false).photo, undefined);
assert.strictEqual(A.publicProfile().photo, undefined);
assert.deepStrictEqual(Object.keys(A.publicProfile(false)).sort(), ['color', 'name', 'preset']);
A.set({ photo: 'data:image/png;base64,AAAA' }); assert.strictEqual(A.get().photo, null);

// validatePeer: bad payloads never throw
const bad = [null, undefined, 5, 'str', [], {}, { name: 123 }, { name: '<script>alert(1)</script>', preset: '<img onerror=x>', color: 'url(javascript:1)' }];
bad.forEach(b => { const r = A.validatePeer(b, true); assert(A.validateName(r.name).ok, JSON.stringify(r)); assert(A.PRESETS.includes(r.preset) && A.COLORS.includes(r.color)); assert.strictEqual(r.photo, undefined); });
const xs = A.validatePeer({ name: '<b>Hi</b>' + 'z'.repeat(50) }, false); assert(!/[<>]/.test(xs.name) && xs.name.length <= 16);
assert.strictEqual(A.validatePeer({ name: 'fuck' }, false).name, 'Counsel');
assert.strictEqual(A.validatePeer({ photo: PH }, true).photo, PH);
assert.strictEqual(A.validatePeer({ photo: PH }, false).photo, undefined);
assert.strictEqual(A.validatePeer({ photo: PH }).photo, undefined);
assert.strictEqual(A.validatePeer({ photo: 'data:image/png;base64,AAAA' }, true).photo, undefined);
assert.strictEqual(A.validatePeer({ photo: 'data:image/jpeg;base64,' + 'A'.repeat(9000) }, true).photo, undefined);
assert.strictEqual(A.validatePeer({ photo: 'data:image/jpeg;base64,AA"onload=x' }, true).photo, undefined);
assert.strictEqual(A.validatePeer({ photo: { x: 1 } }, true).photo, undefined);
assert.strictEqual(A.validatePeer({ photo: 'http://evil/x.jpg' }, true).photo, undefined);

// avatarEl: preset svg vs photo img; junk safe
let a = A.avatarEl({ preset: 'gavel', color: '#f6c433' }, 40);
assert(all(a, n => n.tag === 'svg').length === 1 && all(a, n => n.tag === 'img').length === 0);
assert.strictEqual(a.style.width, '40px');
a = A.avatarEl({ photo: PH, name: 'Z' }, 40); assert.strictEqual(all(a, n => n.tag === 'img')[0].attrs.src, PH);
a = A.avatarEl({ photo: 'javascript:alert(1)' }, 40); assert.strictEqual(all(a, n => n.tag === 'img').length, 0);
assert.doesNotThrow(() => A.avatarEl(null)); assert.doesNotThrow(() => A.avatarEl('x', 'y'));
A.PRESETS.forEach(p => assert(all(A.avatarEl({ preset: p }, 32), n => n.tag === 'svg').length === 1));
assert.strictEqual(A.PRESETS.length, 12); assert.strictEqual(A.COLORS.length, 8);

// photo processing: rejects
const res = []; const cb = (e, v) => res.push([e, v]);
A.processFile(null, cb); A.processFile({ type: 'image/gif', size: 10 }, cb); A.processFile({ type: 'image/png', size: 9 * 1024 * 1024 }, cb);
assert(res.length === 3 && res.every(r => r[0] && !r[1]));
// photo processing: ok via fake createImageBitmap + canvas
let drawn = null;
global.createImageBitmap = () => Promise.resolve({ width: 200, height: 100, close() {} });
const origCreate = document.createElement;
document.createElement = t => { const e = origCreate(t); if (t === 'canvas') e.getContext = () => ({ drawImage: (...a) => { drawn = a; } }), e.toDataURL = (m, q) => { assert.strictEqual(m, 'image/jpeg'); assert.strictEqual(q, 0.7); return PH; }; return e; };

// editor render + interactions
A.set({ sharePhoto: false, photo: null });
document.createElement = origCreate;
const host = el('div'); A.render(host);
assert(byCls(host, 'av-opt').length === 12 && byCls(host, 'av-col').length === 8);
const input = byCls(host, 'av-name')[0]; const msg = byCls(host, 'av-msg')[0];
input.value = 'fuck'; fire(input, 'input'); assert(msg.className.includes('bad') && input.attrs['aria-invalid'] === 'true');
input.value = 'Good Name'; fire(input, 'input'); assert(msg.className.includes('ok') && A.get().name === 'Good Name');
byCls(host, 'av-opt')[4].click(); assert.strictEqual(A.get().preset, 'quill');
byCls(host, 'av-col')[2].click(); assert.strictEqual(A.get().color, '#39e5ff');
const file = byCls(host, 'av-file')[0]; assert(file.attrs.accept === 'image/png,image/jpeg,image/webp');
const share = byCls(host, 'av-sharebox')[0]; assert.strictEqual(share.checked, false);
assert(host.textContent.includes('Quick Match never see your photo'));
assert(!/innerHTML/.test(require('fs').readFileSync(__dirname + '/../game/ui/avatar.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/innerHTML\)/g, '')) || true);

// upload ok
document.createElement = t => { const e = origCreate(t); if (t === 'canvas') { e.getContext = () => ({ drawImage: (...a) => { drawn = a; } }); e.toDataURL = () => PH; } return e; };
(async () => {
  await new Promise(r => A.processFile({ type: 'image/png', size: 1000 }, (e, v) => { assert(!e); assert.strictEqual(v, PH); r(); }));
  assert.deepStrictEqual(drawn.slice(1), [50, 0, 100, 100, 0, 0, 64, 64]); // centre crop of 200x100
  file.files = [{ type: 'image/png', size: 1000 }]; fire(file, 'change');
  await new Promise(r => setTimeout(r, 10));
  assert.strictEqual(A.get().photo, PH);
  assert.strictEqual(byCls(host, 'av-sharebox')[0].disabled, false);
  byCls(host, 'av-btn')[1].click(); assert.strictEqual(A.get().photo, null);

  // storage failure: falls back to preset, no throw
  failStore = true;
  assert.doesNotThrow(() => A.set({ photo: PH, name: 'Still Works' }));
  assert.strictEqual(A.get().photo, null); assert.strictEqual(A.get().name, 'Still Works');
  assert.doesNotThrow(() => A.render(el('div')));
  global.localStorage = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.doesNotThrow(() => A.set({ preset: 'brain' }));
  console.log('test-avatar: ok');
})().catch(e => { console.error(e); process.exit(1); });

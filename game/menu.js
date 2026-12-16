/* Docket Dash menu. Menu and track select. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
if (!DD.noGl) {
DD.previewT = 0;
DD.preview = function preview(t) { clearTimeout(DD.previewT); if (DD.state !== 'menu' || t === DD.track) return; DD.previewT = setTimeout(() => { if (DD.state === 'menu' && t !== DD.track) { DD.buildWorld(t); DD.camInit = false; DD.$('#scene').textContent = t.place; } }, 160); }
DD.drawMenu = function drawMenu() {
  const ccBox = DD.$('#cc'); ccBox.textContent = '';
  for (const c of [50, 100, 150]) { const b = DD.el('button', 'cc' + (c === DD.ccNow ? ' on' : ''), c + ' cc'); b.type = 'button'; b.setAttribute('aria-pressed', c === DD.ccNow); b.append(DD.el('small', '', c === 50 ? 'Relaxed' : c === 100 ? 'Standard' : 'Fast')); b.addEventListener('click', () => { DD.setCC(c); DD.save.cc = c; DD.persist(); drawMenu(); }); ccBox.append(b); }
  const dv = DD.$('#drivers'); dv.textContent = '';
  DD.DRIVERS.forEach(x => { const on = x.kind === (DD.save.driver || 'owl'), b = DD.el('button', 'drv' + (on ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', on); const dot = DD.el('i'); dot.style.background = x.color; b.append(dot, x.name); b.addEventListener('click', () => { DD.save.driver = x.kind; DD.persist(); DD.buildWorld(DD.track); DD.camInit = false; drawMenu(); }); dv.append(b); });
  const due = DD.dueList(), t0 = DD.today(), dl = DD.$('#daily'); dl.textContent = '';
  const fresh = DD.D.questions.filter(q => !DD.save.q[q.id]).length, done = DD.save.daily && DD.save.daily.day === t0 && DD.save.daily.done, week = DD.save.days.filter(x => x > t0 - 7).length;
  const dh = DD.el('div'); dh.append(DD.el('h2', '', "Today's " + (typeof DD.term === 'function' ? DD.term('docket', 'Docket') : 'Docket')), DD.el('p', '', (done ? 'Done for today. Race it again or pick a track. ' : '') + DD.GPL * DD.LAPS + ' questions from every subject: ' + due.length + ' due for review, ' + fresh + ' not met yet. Practised ' + week + ' of the last 7 days.'));
  const da = DD.el('div', 'actions'), go = DD.el('button', 'btn', done ? 'Race it again' : 'Race now'); go.type = 'button'; go.addEventListener('click', () => DD.startRace(DD.TRACKS[t0 % (DD.TRACKS.length - 1)], true));
  const qr = DD.el('button', 'btn alt', due.length ? 'Review ' + Math.min(10, due.length) + ' due rules, no race' : 'No rules due for review yet'); qr.type = 'button'; qr.disabled = !due.length; qr.addEventListener('click', () => DD.startReview(due.slice(0, 10), true, 'menu'));
  da.append(go, qr); dl.append(dh, da);
  const box = DD.$('#tracks'); box.textContent = '';
  DD.TRACKS.forEach((t, i) => {
    const pool = DD.poolFor(t), held = pool.filter(DD.isHeld).length, tr = DD.save.tr[t.id] || {};
    const b = DD.el('button', 'track' + (t.id === 'mixed' ? ' mixed' : '')); b.type = 'button';
    b.append(DD.el('span', 'no', String(i + 1)), DD.el('span', 'nm', t.name), DD.el('span', 'sub', t.subject + ' · ' + t.place));
    const h = DD.el('span', 'held'); h.append(DD.el('span', '', held + ' of ' + pool.length + ' rules held'), DD.el('span', '', DD.save.best[t.id] ? 'Best ' + DD.ord(DD.save.best[t.id]) : 'Not raced')); b.append(h);
    const tp = DD.el('span', 'troph'); [['p', 'Podium'], ['w', 'Win'], ['a', '80% first try']].forEach(([k, label]) => tp.append(DD.el('span', tr[k] ? 'on' : '', (tr[k] ? '★ ' : '☆ ') + label))); b.append(tp);
    if (!pool.length) b.disabled = true;
    b.addEventListener('click', () => DD.startRace(t)); b.addEventListener('pointerenter', () => DD.preview(t)); b.addEventListener('focus', () => DD.preview(t));
    box.append(b);
  });
  const f = DD.$('#facts'); f.textContent = '';
  (DD.D.facts || []).forEach(x => { const dv = DD.el('div', 'fact'); dv.append(DD.el('dt', '', x.k)); const dd = DD.el('dd', '', x.v + ' '), a = DD.el('a', '', x.src); a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; dd.append(a); dv.append(dd); f.append(dv); });
  DD.$('#note').textContent = DD.D.note || ''; DD.$('#scene').textContent = DD.track.place;
}
DD.toMenu = function toMenu() { DD.Music.stop(); DD.state = 'menu'; DD.rivals = []; DD.camInit = false; ['#hud', '#touch', '#count', '#quiz', '#results', '#toast', '#banner', '#fx', '#intro'].forEach(s => DD.show(s, false)); DD.show('#menu', true); DD.drawMenu(); }
}

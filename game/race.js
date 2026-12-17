/* Docket Dash race. Race rules, quiz flow, and HUD text. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
if (!DD.noGl) {
DD.DRIVERS = [{name:'Obiter Owl', color:'#f6c433', kind:'owl'}].concat(DD.RIVALS.map(r => ({name:r.name, color:r.color, kind:r.kind})));
DD.field = () => DD.DRIVERS.filter(x => x.kind !== (DD.save.driver || 'owl')).map((x, i) => Object.assign({}, x, DD.SLOTS[i]));
DD.attacks = 0, DD.incomingT = 0, DD.incomingFrom = '', DD.spinP = 0, DD.trick = false;
DD.raceDaily = false, DD.introT = 0, DD.startPress = 0, DD.slipT = 0, DD.reviewList = null, DD.reviewI = 0, DD.reviewCounts = false, DD.reviewBack = 'menu';
DD.state = 'menu', DD.clock = 0, DD.raceT = 0, DD.countT = 0, DD.finT = 0;
DD.dist = 0, DD.d = 0, DD.speed = 0, DD.boostT = 0, DD.stunT = 0, DD.steerV = 0, DD.driftDir = 0, DD.driftT = 0, DD.hop = 0, DD.slip = 0;
DD.bagels = 0, DD.finalPlace = 0, DD.airT = -1, DD.jumpIdx = 0;
DD.jumpS = i => DD.S.jumps.length ? Math.floor(i / DD.S.jumps.length) * DD.S.len + DD.S.jumps[i % DD.S.jumps.length] - 4 : 1e12;
DD.seen = new Set();
DD.rivals = [], DD.queue = [], DD.log = [], DD.gateIdx = 0, DD.padIdx = 0, DD.qPtr = 0, DD.cur = null, DD.quizT = 0, DD.streak = 0, DD.items = [], DD.lastLap = 1, DD.camInit = false;
DD.keys = {left:false, right:false, brake:false, drift:false};
DD.ansBtns = [...document.querySelectorAll('.ans')];
DD.gateS = i => Math.floor(i / DD.GPL) * DD.S.len + DD.live.boxes[i % DD.GPL].s;
DD.padS = i => DD.live.pads.length ? Math.floor(i / DD.live.pads.length) * DD.S.len + DD.live.pads[i % DD.live.pads.length].s : 1e12;
DD.finishS = () => DD.LAPS * DD.S.len;
DD.shuffle = function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
DD.packSubjects = function packSubjects() {
  const pack = typeof DD.packId === 'function' ? DD.packId() : 'bar-ny';
  if (!pack || pack === 'bar-ny') return null;
  try {
    const p = window.DDPacks && DDPacks.active && DDPacks.active();
    if (p && p.id === pack && p.subjects && p.subjects.length) return p.subjects.map(s => s.id);
  } catch (e) {}
  return null;
};
DD.subjectName = function subjectName(id) {
  if (DD.SUBJECT && DD.SUBJECT[id]) return DD.SUBJECT[id];
  try {
    const p = window.DDPacks && DDPacks.active && DDPacks.active();
    const s = p && p.subjects && p.subjects.find(x => x.id === id);
    if (s) return s.label || s.short || id;
  } catch (e) {}
  return id || '';
};
DD.poolFor = function poolFor(t) {
  const enabled = typeof DD.enabledSubjects === 'function' ? DD.enabledSubjects() : null;
  const subs = DD.packSubjects();
  const pack = typeof DD.packId === 'function' ? DD.packId() : 'bar-ny';
  return DD.D.questions.filter(q => (enabled ? enabled.indexOf(q.t) >= 0 : true) && (subs ? subs.indexOf(q.t) >= 0 : true) && (pack !== 'bar-ny' || t.id === 'mixed' || q.t === t.id));
};
DD.prio = function prio(q) { const r = DD.save.q[q.id]; if (!r) return 2; const due = DD.isDue(r); return r.w && due ? 0 : due ? 1 : r.w ? 3 : 4; }
DD.byId = {};
DD.D.questions.forEach(q => DD.byId[q.id] = q);
DD.dueList = () => DD.D.questions.filter(q => DD.isDue(DD.save.q[q.id])).sort((a, b) => DD.prio(a) - DD.prio(b));
DD.dailyIds = function dailyIds() {
  const t = DD.today(), N = DD.GPL * DD.LAPS; if (DD.save.daily && DD.save.daily.day === t && DD.save.daily.ids && DD.save.daily.ids.every(id => DD.byId[id])) return DD.save.daily.ids;
  const subs = DD.packSubjects();
  const all = DD.shuffle(DD.D.questions.filter(q => !subs || subs.indexOf(q.t) >= 0)), A = all.filter(q => DD.isDue(DD.save.q[q.id])).sort((a, b) => DD.prio(a) - DD.prio(b)), B = all.filter(q => !DD.save.q[q.id]), C = all.filter(q => DD.save.q[q.id] && !DD.isDue(DD.save.q[q.id]));
  const pick = [].concat(A.slice(0, 6), B.slice(0, 4), C.slice(0, 2)); for (const src of [A, B, C]) for (const q of src) if (pick.length < N && !pick.includes(q)) pick.push(q);
  DD.save.daily = {day:t, ids:DD.shuffle(pick.slice(0, N)).map(q => q.id), done:false}; DD.persist(); return DD.save.daily.ids;
}
DD.buildQueue = function buildQueue(t) {
  if (DD.vehicleV2 && window.DDSRS) {
    const ids = DDSRS.buildSession(DD.poolFor(t), DD.save.q, DD.today(), DD.GPL * DD.LAPS);
    return ids.map(id => ({q: DD.byId[id], rematch: false}));
  }
  let pool = DD.shuffle(DD.poolFor(t).slice()).sort((a, b) => DD.prio(a) - DD.prio(b));
  if (t.id === 'mixed') { const by = {}; pool.forEach(q => (by[q.t] = by[q.t] || []).push(q)); const ks = DD.shuffle(Object.keys(by)); pool = []; for (let i = 0; pool.length < DD.GPL * DD.LAPS && ks.some(k => by[k][i]); i++) ks.forEach(k => by[k][i] && pool.push(by[k][i])); }
  const out = []; for (let i = 0; out.length < DD.GPL * DD.LAPS && pool.length; i++) out.push({q:pool[i % pool.length], rematch:false});
  return out;
}
DD.startRace = function startRace(t, daily) {
  DD.mpRace = false;
  if (DD.track !== t || !DD.world || DD.live.driver !== (DD.save.driver || 'owl')) DD.buildWorld(t);
  DD.raceDaily = !!daily; DD.reviewList = null; DD.slipT = 0; DD.attacks = 0; DD.incomingT = 0; DD.spinP = 0; DD.trick = false;
  DD.dist = -30; DD.d = .3; DD.speed = 0; DD.boostT = 0; DD.stunT = 0; DD.steerV = 0; DD.driftDir = 0; DD.driftT = 0; DD.hop = 0; DD.slip = 0; DD.raceT = 0; DD.gateIdx = 0; DD.padIdx = 0; DD.qPtr = 0; DD.streak = 0; DD.items = []; DD.log = []; DD.cur = null; DD.lastLap = 1; DD.finT = 0; DD.bagels = 0; DD.finalPlace = 0; DD.airT = -1; DD.jumpIdx = 0; DD.seen.clear(); DD.live.bagels.forEach(b => b.gone = false);
  DD.queue = DD.raceDaily ? DD.dailyIds().map(id => ({q:DD.byId[id], rematch:false})) : DD.buildQueue(t);
  DD.rivals = DD.field().map((r, i) => ({...r, slot:i, steer:0, z:-5 - i * 5, off:i % 2 ? .3 : -.3, lane:i % 3, speed:0, boostT:0, slowT:0, spinT:0, next:0, done:0, kart:DD.live.karts[i]}));
  DD.live.boxes.forEach(b => b.hideT = 0);
  ['#menu', '#results', '#quiz', '#hud', '#touch', '#count', '#fx'].forEach(s => DD.show(s, false));
  DD.$('#introname').textContent = DD.raceDaily ? "Today's " + (typeof DD.term === 'function' ? DD.term('docket', 'Docket') : 'Docket') : t.name; DD.$('#introsub').textContent = (DD.raceDaily ? 'All subjects on ' + t.name : t.subject) + ' · ' + DD.ccNow + ' cc';
  DD.show('#intro', true); DD.state = 'intro'; DD.introT = 0; DD.camInit = false;
  DD.audio(); DD.Music.start(t.id); DD.soundLabel();
}
DD.beginCount = function beginCount() {
  if (DD.state !== 'intro') return;
  DD.show('#intro', false); DD.state = 'count'; DD.countT = 4.2; DD.camInit = false; DD.startPress = 0;
  DD.show('#hud', true); DD.show('#touch', true); DD.show('#count', true); DD.show('#fx', true); DD.$('#count').textContent = ''; DD.hud(true);
}
DD.present = function present(q, first, tag) {
  DD.cur = {q, first, done:false, ok:false, boost:0, quick:Math.round(10 + (q.q.length + q.a.length + q.d.join('').length) / 25), opts:DD.shuffle([{text:q.a, ok:true}].concat(q.d.map(text => ({text, ok:false}))))};
  DD.quizT = 0; DD.state = 'quiz'; DD.keys.left = DD.keys.right = DD.keys.brake = DD.keys.drift = false; DD.driftDir = 0; DD.driftT = 0; DD.steerV = 0; DD.hop = 0; DD.slip = 0; DD.airT = -1;
  DD.$('#quiztag').textContent = tag; DD.$('#quizq').textContent = q.q; DD.$('#quizq').className = q.q.length > 180 ? 'long' : '';
  DD.ansBtns.forEach((b, i) => { b.className = 'ans'; b.disabled = false; b.firstElementChild.textContent = '1234'[i]; b.lastElementChild.textContent = DD.cur.opts[i].text; });
  DD.$('#quizcard').className = 'card ask'; DD.$('#quizbar i').style.transform = 'scaleX(1)';
  DD.show('#quizout', false); DD.show('#quizbonus', !DD.reviewList); DD.show('#quizbar', !DD.reviewList); DD.show('#quizexit', !!DD.reviewList); DD.show('#toast', false); DD.show('#quiz', true);
  DD.$('#quiz').scrollTop = 0; DD.beep(600, .07); if (!DD.reviewList) DD.Music.duck(true);
}
DD.askQuestion = function askQuestion() {
  const item = DD.queue[DD.qPtr]; if (!item) return;
  const q = item.q, first = !DD.seen.has(q.id); DD.seen.add(q.id);
  try { if (window.DDUI && DDUI.confidence && DDUI.confidence.setQid) DDUI.confidence.setQid(q.id); } catch (e) {}
  const tag = 'Question ' + (DD.qPtr + 1) + ' of ' + DD.GPL * DD.LAPS + ' · ' + DD.subjectName(q.t) + (first ? '' : ' · rematch');
  if (!(DD.quizGate && DD.ui && typeof DD.ui.askQuestion === 'function')) return DD.present(q, first, tag);
  DD.quizT = 0; DD.state = 'quiz'; DD.keys.left = DD.keys.right = DD.keys.brake = DD.keys.drift = false; DD.driftDir = 0; DD.driftT = 0; DD.steerV = 0; DD.hop = 0; DD.slip = 0; DD.airT = -1;
  DD.quizGate.ask(q, res => {
    if (!res || res.skip || !DD.cur || DD.cur.q !== q) return;
    if (DD.state === 'quiz' && !DD.cur.done) DD.answer(res.choice);
    if (DD.state === 'quizdone') DD.resume();
  });
  const opts = DD.ansBtns.map(b => { const text = b.lastElementChild.textContent; return {text, ok: text === q.a}; });
  DD.cur = {q, first, done:false, ok:false, boost:0, quick:Math.round(10 + (q.q.length + q.a.length + q.d.join('').length) / 25), opts};
  DD.$('#quiztag').textContent = tag; DD.beep(600, .07); if (!DD.reviewList) DD.Music.duck(true);
}
DD.startReview = function startReview(list, counts, back) {
  if (!list.length) return;
  DD.reviewList = list; DD.reviewI = 0; DD.reviewCounts = counts; DD.reviewBack = back; DD.audio();
  ['#menu', '#results', '#hud', '#touch'].forEach(s => DD.show(s, false)); DD.reviewNext();
}
DD.reviewNext = function reviewNext() {
  if (!DD.reviewList || DD.reviewI >= DD.reviewList.length) return DD.endReview();
  const q = DD.reviewList[DD.reviewI++]; DD.present(q, true, 'Review ' + DD.reviewI + ' of ' + DD.reviewList.length + ' · ' + DD.subjectName(q.t));
}
DD.endReview = function endReview() {
  DD.reviewList = null; DD.cur = null; DD.show('#quiz', false);
  if (DD.reviewBack === 'results') { DD.show('#results', true); DD.state = 'results'; DD.$('#again').focus(); } else DD.toMenu();
}
DD.answer = function answer(i) {
  if (DD.state !== 'quiz' || !DD.cur || DD.cur.done) return;
  DD.cur.done = true;
  const q = DD.cur.q, okI = DD.cur.opts.findIndex(o => o.ok), ok = i === okI, quick = DD.quizT <= DD.cur.quick;
  const tut = !!(DD.tutorial && DD.tutorial.on) || !!(q && (q.t === 'tutorial' || String(q.id || '').indexOf('tut-') === 0));
  let s = null;
  if (!tut) {
  s = DD.save.q[q.id] || (DD.save.q[q.id] = {s:0, c:0, w:false});
  s.s++; if (ok) s.c++;
  if (!DD.reviewList || DD.reviewCounts) {
    if (DD.vehicleV2 && window.DDSRS && !DD.reviewList) {
      const grade = ok ? (quick ? 'easy' : 'good') : 'again';
      let examDay; try { const examKey = (typeof DD.packKey === 'function') ? DD.packKey('exam') : 'docketdash.exam'; const raw = localStorage.getItem(examKey); if (raw) examDay = Math.floor(Date.parse(raw + 'T00:00:00Z') / 864e5); } catch (e) {}
      const opts = {};
      if (Number.isFinite(examDay)) opts.examDay = examDay;
      try { const conf = window.DDUI && DDUI.confidence && DDUI.confidence.take && DDUI.confidence.take(q.id); if (conf) opts.conf = conf; } catch (e) {}
      const next = DDSRS.review(DDSRS.migrate(s), grade, DD.today(), opts);
      const seen = s.s, correct = s.c;
      Object.assign(s, next); s.s = seen; s.c = correct; s.w = !ok; s.m = next.reps || 0;
    } else if (DD.cur.first) DD.schedule(s, ok);
    else if (!ok) { s.w = true; s.iv = 0; s.due = DD.today() + 1; }
  }
  DD.persist();
  }
  if (!tut && !DD.reviewList) DD.log.push({q, ok, first:DD.cur.first, rematch:!DD.cur.first, chose:DD.cur.opts[i].text, t: q.t, ms: Math.max(0, Math.round((DD.quizT || 0) * 1000))});
  DD.ansBtns.forEach((b, j) => { b.disabled = true; b.classList.add(j === okI ? 'right' : j === i ? 'wrong' : 'dim'); if (j === okI) b.firstElementChild.textContent = '✓'; else if (j === i) b.firstElementChild.textContent = '✗'; });
  if (!DD.reviewList) DD.qPtr++; DD.cur.ok = ok;
  let head;
  if (DD.reviewList) { head = ok ? 'Sustained.' : 'Overruled. Read the rule below.'; DD.beep(ok ? 660 : 330, .1); }
  else if (ok) {
    DD.streak++;
    if (DD.vehicleV2 && window.DDItems) {
      let lead = DD.dist; DD.rivals.forEach(r => { if (r.z > lead) lead = r.z; });
      const gap = Math.max(0, lead - DD.dist) / (DD.speed > 1 ? DD.speed : DD.MAXS);
      DD.cur.boost = (quick ? 2.2 : 1.5) * DDItems.catchUp(gap, !DD.cur.first);
      const place = 1 + DD.rivals.filter(r => r.z > DD.dist).length;
      const it = DDItems.roll(place, 1 + DD.rivals.length, Math.random, gap), room = DD.items.length < DDItems.MAX_HELD;
      if (room) DD.items.push(it);
      head = 'Sustained. ' + (room ? 'You win ' + DDItems.label(it) : 'Your item slots are full') + (quick ? ', plus a quick launch.' : '.');
      DD.beep(660, .09); setTimeout(() => DD.beep(990, .14), 90);
    } else {
      DD.cur.boost = quick ? 2.2 : 1.5;
      const it = Math.random() < .5 ? 'Nitro' : 'Objection', room = DD.items.length < 3;
      if (room) DD.items.push(it);
      head = 'Sustained. ' + (room ? 'You win ' + (it === 'Nitro' ? 'a Nitro' : 'an Objection') : 'Your item slots are full') + (quick ? ', plus a quick launch.' : '.');
      DD.beep(660, .09); setTimeout(() => DD.beep(990, .14), 90);
    }
  } else if (tut) {
    head = 'Not quite. Read the rule, then try another question.';
    DD.beep(330, .12);
  } else {
    DD.streak = 0;
    if (DD.vehicleV2 && window.DDSRS) {
      const off = DDSRS.rematchOffset(s);
      const back = off != null && DD.qPtr + off < DD.GPL * DD.LAPS;
      if (off != null) DD.queue.splice(Math.min(DD.qPtr + off, DD.queue.length), 0, {q, rematch:true});
      head = back ? 'Overruled. This rule comes back later in the race.' : 'Overruled. This rule will open your next race.';
      DD.beep(330, .12); setTimeout(() => DD.beep(262, .18), 110);
    } else {
      const back = DD.qPtr + 3 < DD.GPL * DD.LAPS; DD.queue.splice(Math.min(DD.qPtr + 3, DD.queue.length), 0, {q, rematch:true});
      head = back ? 'Overruled. This rule comes back later in the race.' : 'Overruled. This rule will open your next race.'; DD.beep(330, .12); setTimeout(() => DD.beep(262, .18), 110);
    }
  }
  if (!tut && !DD.reviewList && ok && DD.vehicleV2 && window.DDSRS) {
    const off = DDSRS.rematchOffset(s);
    if (off != null) DD.queue.splice(Math.min(DD.qPtr + off, DD.queue.length), 0, {q, rematch:true});
  }
  DD.$('#quizhead').textContent = head; DD.$('#quizwhy').textContent = q.why;
  const xi = q.d.indexOf(DD.cur.opts[i].text); DD.show('#quizx', !!DD.reviewList && !ok && !!q.x && xi >= 0); if (DD.reviewList && !ok && q.x && xi >= 0) DD.$('#quizx').textContent = 'Your answer: ' + q.x[xi];
  const a = DD.$('#quizsrc'); a.textContent = q.src; a.href = q.url;
  DD.$('#quizcard').className = 'card ' + (ok ? 'good' : 'bad');
  DD.show('#quizbonus', false); DD.show('#quizbar', false); DD.show('#quizout', true);
  DD.state = 'quizdone'; DD.$('#quizgo').textContent = DD.reviewList ? (DD.reviewI >= DD.reviewList.length ? 'Finish review' : 'Next rule') : 'Back to the race'; DD.$('#quizgo').focus(); if (!DD.reviewList) DD.hud(true);
}
DD.addBoost = function addBoost(t) { DD.boostT = Math.min(DD.boostT + t, 5); }
DD.resume = function resume() {
  if (DD.state !== 'quizdone') return;
  if (DD.reviewList) return DD.reviewNext();
  DD.show('#quiz', false); DD.state = 'race'; DD.Music.duck(false);
  if (DD.cur.ok) { DD.addBoost(DD.cur.boost); if (DD.vehicleV2 && DD.v2body) DD.vehicleV2.boost(DD.v2body, DD.cur.boost); if (DD.streak >= 3) DD.banner(DD.streak + ' in a row'); }
  DD.cur = null;
}
DD.useItem = function useItem() {
  if (DD.state !== 'race' || !DD.items.length) return;
  if (DD.vehicleV2 && DD.itemfx) {
    const it = DD.items.shift();
    const position = DD.finalPlace || 1 + DD.rivals.filter(r => r.z > DD.dist).length;
    DD.itemfx.bind({dist: DD.dist, d: DD.d, speed: DD.speed, position: position, rivals: DD.rivals});
    const toast = DD.itemfx.use(it) || {head: it, body: ''};
    DD.toast(toast.head, toast.body || ''); DD.beep(520, .08, 'square'); DD.hud(true);
    return;
  }
  const it = DD.items.shift(), ahead = DD.rivals.filter(r => r.z > DD.dist && !r.done).sort((a, b) => a.z - b.z)[0];
  if (it === 'Nitro') { DD.addBoost(3); DD.toast('Nitro', ''); }
  else if (ahead) { ahead.slowT = 2.6; ahead.spinT = 1.1; ahead.boostT = 0; DD.toast('Objection', ahead.name + ' spins out'); }
  else { DD.addBoost(1.6); DD.toast('Objection', 'Clear road: boost'); }
  DD.beep(520, .08, 'square'); DD.hud(true);
}
DD.finish = function finish() {
  if (DD.tutorial && DD.tutorial.on) return;
  DD.state = 'finish'; DD.finT = 0;
  const place = DD.finalPlace = DD.rivals.filter(r => r.done).length + 1;
  const ids = [...new Set(DD.log.map(l => l.q.id))], stat = {}; ids.forEach(id => { const ls = DD.log.filter(l => l.q.id === id); stat[id] = ls[0].ok ? 'first' : ls.some(l => l.ok) ? 'recovered' : 'missed'; });
  const first = ids.filter(id => stat[id] === 'first').length, rec = ids.filter(id => stat[id] === 'recovered').length, miss = ids.filter(id => stat[id] === 'missed').length;
  const t = DD.today(); if (!DD.save.days.includes(t)) DD.save.days.push(t); DD.save.days = DD.save.days.filter(x => x > t - 14);
  let newBest = false;
  if (DD.raceDaily) { if (DD.save.daily) DD.save.daily.done = true; }
  else { const best = DD.save.best[DD.track.id]; if (!best || place < best) { DD.save.best[DD.track.id] = place; newBest = !!best; } const tr = DD.save.tr[DD.track.id] || (DD.save.tr[DD.track.id] = {}); if (place <= 3) tr.p = 1; if (place === 1) tr.w = 1; if (ids.length >= 6 && first / ids.length >= .8) tr.a = 1; }
  DD.persist();
  DD.banner(place === 1 ? 'You win' : 'Finish'); DD.beep(880, .15); setTimeout(() => DD.beep(1320, .3), 150);
  if (DD._finishTimer) clearTimeout(DD._finishTimer);
  DD._finishTimer = setTimeout(() => {
    if (DD.state !== 'finish') return;
    ['#hud', '#touch', '#toast', '#quiz', '#fx'].forEach(s => DD.show(s, false));
    DD.$('#rplace').textContent = DD.ord(place); DD.$('#racc').textContent = first + '/' + ids.length;
    DD.$('#rtime').textContent = Math.floor(DD.raceT / 60) + ':' + String(Math.floor(DD.raceT % 60)).padStart(2, '0'); DD.$('#rtrack').textContent = DD.raceDaily ? "Today's " + (typeof DD.term === 'function' ? DD.term('docket', 'Docket') : 'Docket') : DD.track.name;
    DD.$('#rsum').textContent = (newBest ? 'New best finish. ' : '') + first + ' right first time, ' + rec + ' recovered on the rematch, ' + miss + ' still to review. Missed rules return tomorrow; a rule counts as held once you get it right on a later day. Press R to race again.';
    const todo = ids.filter(id => stat[id] !== 'first').map(id => DD.byId[id]); DD.show('#rreview', todo.length > 0); DD.$('#rreview').onclick = () => DD.startReview(todo, false, 'results');
    const rep = DD.$('#report'); rep.textContent = '';
    if (!ids.length) rep.append(DD.el('p', 'note', 'You did not reach any docket boxes this race, so there are no rules to review.'));
    const row = id => { const q = DD.byId[id], st = stat[id], picks = DD.log.filter(x => x.q.id === id && !x.ok).map(x => x.chose);
      const r = DD.el('div', 'rep'); r.append(DD.el('span', 'chip ' + (st === 'missed' ? 'miss' : st === 'recovered' ? 'rec' : 'ok'), st === 'missed' ? 'Review' : st === 'recovered' ? 'Recovered' : 'First try'));
      const b = DD.el('div'); b.append(DD.el('h4', '', q.q), DD.el('p', '', (q.app ? '' : q.a + '. ') + q.why));
      const sr = DD.el('p', 'src', DD.subjectName(q.t) + ' · '), a = DD.el('a', '', q.src); a.href = q.url; a.target = '_blank'; a.rel = 'noopener'; sr.append(a); b.append(sr);
      if (q.x) { const ul = DD.el('ul', 'opts'); const li = (mark, cls, text, note, mine) => { const i = DD.el('li', cls); i.append(DD.el('b', '', mark), DD.el('span', '', text)); if (mine) i.append(DD.el('em', '', 'your answer')); if (note) i.append(DD.el('small', '', note)); ul.append(i); };
        li('✓', 'yes', q.a, '', false); q.d.forEach((d, k) => li('✗', 'no', d, q.x[k], picks.includes(d)));
        if (st === 'first') b.append(ul); else { const dt = DD.el('details', 'whynot'); dt.open = true; dt.append(DD.el('summary', '', 'Why the other options are wrong'), ul); b.append(dt); } }
      else if (picks.length) sr.append(' · you chose: ' + picks[0]);
      r.append(b); return r; };
    ids.filter(id => stat[id] === 'missed').forEach(id => rep.append(row(id))); ids.filter(id => stat[id] === 'recovered').forEach(id => rep.append(row(id)));
    const okIds = ids.filter(id => stat[id] === 'first'); if (okIds.length) { const dt = DD.el('details', 'okrules'); dt.append(DD.el('summary', '', 'Right first time: ' + okIds.length + ' rules')); okIds.forEach(id => dt.append(row(id))); rep.append(dt); }
    DD.show('#results', true); DD.$('#results').scrollTop = 0; DD.$('#again').focus(); DD.state = 'results'; DD.Music.stop();
  }, 3600);
}
DD.restart = function restart() {
  if (!DD.track || (DD.tutorial && DD.tutorial.on)) return;
  if (DD.state !== 'finish' && DD.state !== 'results') return;
  if (DD._finishTimer) { clearTimeout(DD._finishTimer); DD._finishTimer = 0; }
  DD.startRace(DD.track, !!DD.raceDaily);
};
DD.ord = n => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || Math.floor(n % 100 / 10) === 1 ? 0 : n % 10]);
DD.el = function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
DD.show = function show(sel, on) { DD.$(sel).classList.toggle('hidden', !on); }
DD.hudLast = '', DD.toastT = 0, DD.bannerT = 0;
DD.ICON = {
  Nitro:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M26 4c2 8-6 11-6 19 0 2 1 4 2 5-5-1-8-6-7-11C9 21 7 27 7 31c0 8 7 14 17 14s17-6 17-14c0-11-9-14-15-27z" fill="#ff7a1a"/><path d="M24 24c1 5-4 6-4 11 0 3 2 6 5 6s6-3 6-7c0-5-5-6-7-10z" fill="#ffd166"/></svg>',
  Objection:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l5 8 9-4-1 10 10 2-7 7 7 7-10 2 1 10-9-4-5 8-5-8-9 4 1-10-10-2 7-7-7-7 10-2-1-10 9 4z" fill="#e2323d"/><rect x="21" y="12" width="6" height="15" rx="3" fill="#fff"/><circle cx="24" cy="33" r="3.4" fill="#fff"/></svg>'
};
DD.hud = function hud(force) {
  if (DD.hudState) {
    const el = DD.$('#hud'), attrs = DD.hudState();
    if (el) for (const k in attrs) el.setAttribute(k, attrs[k]);
  }
  const pos = DD.finalPlace || 1 + DD.rivals.filter(r => r.z > DD.dist).length, lap = Math.min(DD.LAPS, Math.floor(Math.max(0, DD.dist) / DD.S.len) + 1), mph = Math.round(DD.speed / DD.MAXS * DD.CC[DD.ccNow].mph);
  const sig = pos + '|' + lap + '|' + DD.streak + '|' + DD.items.join() + '|' + mph + '|' + DD.bagels;
  if (!force && sig === DD.hudLast) return; DD.hudLast = sig;
  if (hud.pos !== pos) { const up = hud.pos && pos < hud.pos; hud.pos = pos; const bp = DD.$('#bigpos'); bp.classList.remove('up', 'down'); void bp.offsetWidth; if (up !== undefined && DD.state === 'race') bp.classList.add(up ? 'up' : 'down'); } DD.$('#pos').textContent = pos; DD.$('#posn').textContent = DD.ord(pos).replace(/\d+/, ''); DD.$('#lap').textContent = lap; DD.$('#streak').textContent = DD.streak; DD.$('#mph').textContent = mph; DD.$('#bagels').textContent = DD.bagels;
  const key = DD.items.join();
  if (key !== hud.items) { const first = !hud.items || DD.items.length > (hud.items ? hud.items.split(',').length : 0); hud.items = key; const it = DD.$('#item'); it.classList.toggle('empty', !DD.items.length); DD.$('#itemicon').innerHTML = DD.items.length ? DD.ICON[DD.items[0]] : ''; DD.$('#itemname').textContent = DD.items.length ? DD.items[0] : 'No item'; DD.$('#itemmore').textContent = DD.items.length > 1 ? '+' + (DD.items.length - 1) : ''; if (DD.items.length && first) { it.classList.remove('win'); void it.offsetWidth; it.classList.add('win'); } }
}
DD.toast = function toast(head, body) { const t = DD.$('#toast'); t.textContent = ''; t.append(DD.el('b', '', head), body); DD.show('#toast', true); clearTimeout(DD.toastT); DD.toastT = setTimeout(() => DD.show('#toast', false), 2600); }
DD.banner = function banner(text) { const b = DD.$('#banner'); b.textContent = text; b.classList.remove('hidden', 'go'); void b.offsetWidth; b.classList.add('go'); clearTimeout(DD.bannerT); DD.bannerT = setTimeout(() => b.classList.add('hidden'), 1500); }
}

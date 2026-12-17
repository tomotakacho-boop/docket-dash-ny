/* Tests for game/srs.js. Run: node tools/check-srs.js */
const S = require('../game/srs.js'); global.window = {}; require('../game/questions.js');
const Q = window.BAR_DATA.questions; const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const R0 = () => 0.5;  /* no fuzz */
let c = S.fresh(), d = 100;
c = S.review(c, 'good', d, { rand: R0 }); ok(c.iv === 1 && c.due === d + 1, 'first right -> 1 day');
c = S.review(c, 'good', d + 1, { rand: R0 }); ok(c.iv === 3, 'second right -> 3 days, got ' + c.iv);
c = S.review(c, 'good', d + 4, { rand: R0 }); ok(c.iv >= 7, 'third right grows >= 7, got ' + c.iv);
const big = c.iv; c = S.review(c, 'easy', d + 20, { rand: R0 }); ok(c.iv > big, 'easy grows interval');
/* wrong -> relearn in the race: ask again after 3, then 8, two rights to graduate */
let w = S.review(c, 'again', d + 30); ok(w.learning && w.lapses === 1 && w.due === d + 31, 'wrong enters learning, due tomorrow');
ok(S.rematchOffset(w) === 3, 'first rematch after 3 questions');
w = S.review(w, 'good', d + 30); ok(w.learning && S.rematchOffset(w) === 8, 'one right: rematch after 8 more');
w = S.review(w, 'good', d + 30); ok(!w.learning && w.iv >= 1, 'two rights graduate');
ok(S.rematchOffset(w) === null, 'no rematch once graduated');
/* wrong twice in a row keeps it in learning and lowers ease */
let e = S.review(S.fresh(), 'again', d); const e0 = e.ease; e = S.review(S.review(e, 'good', d), 'again', d); ok(e.ease < e0 + 1e-9 && e.learning, 'second wrong stays in learning');
/* leech */
let L = S.fresh(); for (let i = 0; i < 4; i++) L = S.review(L, 'again', d + i); ok(S.isLeech(L), 'four lapses = leech');
/* forgetting curve */
const m = S.review(S.review(S.fresh(), 'good', d), 'good', d + 1);
ok(S.strength(m, d + 1) > S.strength(m, d + 10) && S.strength(m, d + 10) > 0, 'strength decays with time');
ok(S.strength(S.fresh(), d) === 0, 'unseen strength 0');
/* exam cap */
let x = S.fresh(); for (let i = 0; i < 6; i++) x = S.review(x, 'good', d + i * 5, { rand: R0, examDay: d + 40 }); ok(x.due <= d + 40, 'interval never lands past the exam');
/* migrate keeps old due dates */
const old = { w: false, iv: 7, due: 5000, m: 3, last: 4993 }; const mg = S.migrate(old); ok(mg.due === 5000 && mg.iv === 7 && mg.reps === 3, 'migrate keeps due/iv/reps');
/* session building */
const saves = {}; Q.slice(0, 40).forEach((q, i) => { saves[q.id] = i < 10 ? S.review(S.fresh(), 'again', d - 5) : S.review(S.review(S.fresh(), 'good', d - 9, { rand: R0 }), 'good', d - 6, { rand: R0 }); });
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ids = S.buildSession(Q, saves, d, 12, { rand }); ok(ids.length === 12 && new Set(ids).size === 12, '12 unique ids');
const learningIds = Q.slice(0, 10).map(q => q.id); ok(ids.filter(i => learningIds.indexOf(i) >= 0).length >= 4, 'lapsed cards dominate the session');
ok(ids.some(i => !saves[i]), 'some new cards are mixed in');
const st = S.topicStats(Q, saves, d); ok(Object.keys(st).length >= 2 && Object.values(st).every(v => v.weak >= 0 && v.weak <= 2), 'topicStats within 0..2');
/* confidence (opts.conf): no opts = identical; guess/sure branches */
{
  const base = S.review(S.review(S.review(S.fresh(), 'good', d, { rand: R0 }), 'good', d + 1, { rand: R0 }), 'good', d + 4, { rand: R0 });
  const J = x => JSON.stringify(x);
  ok(J(S.review(base, 'good', d + 10, { rand: R0 })) === J(S.review(base, 'good', d + 10, { rand: R0, conf: undefined })), 'conf undefined = identical');
  ok(J(S.review(base, 'again', d + 10)) === J(S.review(base, 'again', d + 10, { conf: 'guess' })), 'guess + wrong = plain lapse');
  ok(J(S.review(base, 'good', d + 10, { rand: R0 })) === J(S.review(base, 'good', d + 10, { rand: R0, conf: 'sure' })), 'sure + right = unchanged');
  const n = S.review(base, 'good', d + 10, { rand: R0 }), g = S.review(base, 'good', d + 10, { rand: R0, conf: 'guess' });
  ok(g.iv === Math.max(1, Math.round(n.iv * 0.5)) && g.iv < n.iv && g.ease < n.ease && g.lapses === base.lapses && !g.learning, 'guess + right: half interval, ease penalty, no lapse');
  const sw = S.review(base, 'again', d + 10, { conf: 'sure' }), pw = S.review(base, 'again', d + 10);
  ok(sw.lapses === pw.lapses && sw.ease < pw.ease && sw.learning && S.rematchOffset(sw) === 1, 'sure + wrong: stronger ease penalty, immediate extra step');
  let x2 = S.review(sw, 'good', d + 10); ok(x2.learning && S.rematchOffset(x2) === 3, 'extra step then normal steps');
  x2 = S.review(x2, 'good', d + 10); x2 = S.review(x2, 'good', d + 10); ok(!x2.learning, 'sure-wrong needs three rights to graduate');
  ok(S.review(S.review(pw, 'good', d + 10), 'good', d + 10).learning === false, 'plain lapse still graduates in two');
  const gl = S.review(S.review(pw, 'good', d + 10, { conf: 'guess' }), 'good', d + 10, { conf: 'guess' }); ok(!gl.learning && gl.iv >= 1 && gl.lapses === pw.lapses, 'guess while relearning graduates, no extra lapse');
}
if (bad.length) { console.log('FAIL:\n - ' + bad.join('\n - ')); process.exit(1); } console.log('All SRS checks passed (' + Q.length + ' questions)');

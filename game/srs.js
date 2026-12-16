/* Docket SRS (owner: Claude). Pure scheduling logic, no DOM. Exposed as window.DDSRS and module.exports.
   Built from published, open methods (not any company's proprietary code):
   - SM-2 style ease factor and interval growth (Wozniak; the basis of Anki's classic scheduler)
   - Anki-style learning/relearning steps, lapse counts and leech detection
   - an FSRS/Duolingo-style forgetting curve to estimate how strong a memory is right now
   Card shape: {ease, iv, due, reps, lapses, step, last, seen, ok}. day = whole days since epoch (UTC-offset adjusted by the caller). */
(function (root) {
  'use strict';
  const CFG = {
    startEase: 2.5, minEase: 1.3, maxEase: 3.0,
    firstIv: 1, secondIv: 3, maxIv: 180,
    easyBonus: 1.15,                 /* answered inside the fast window */
    lapseEase: 0.2, lapseIvFactor: 0.3,
    relearnSteps: [3, 8],            /* re-ask after this many questions; two right in a row to graduate */
    leechLapses: 4,
    fuzz: 0.05,                      /* +-5% so reviews do not all land on one day */
    newPerRace: 0.3, weakPerRace: 0.2 /* race mix: 30% new, 20% from weakest topics, rest due/learning */
  };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fresh = () => ({ ease: CFG.startEase, iv: 0, due: undefined, reps: 0, lapses: 0, step: 0, last: undefined, seen: 0, ok: 0 });

  /* Old saves looked like {w, iv, due, m, last}. Convert once, never lose a due date. */
  function migrate(r) {
    if (!r) return fresh();
    if (r.ease !== undefined) return r;
    const c = fresh();
    c.iv = r.iv || 0; c.due = r.due; c.reps = r.m || 0; c.lapses = r.w ? 1 : 0; c.last = r.last; c.seen = (r.m || 0) + (r.w ? 1 : 0) + 1;
    return c;
  }

  /* Memory strength right now, 0..1. Stability is about the interval (the point where recall is ~90%). */
  function strength(card, day) {
    if (!card || card.last === undefined || !card.iv) return 0;
    const t = Math.max(0, day - card.last), S = Math.max(.5, card.iv);
    return 1 / (1 + t / (9 * S));
  }

  const isDue = (card, day) => !card || card.due === undefined || day >= card.due;
  const isLeech = card => !!card && card.lapses >= CFG.leechLapses;

  /* grade: 'again' (wrong), 'good' (right), 'easy' (right inside the fast window).
     opts.examDay (optional): last study day; intervals are capped so every rule is seen again before it. */
  function review(card, grade, day, opts) {
    opts = opts || {};
    const c = Object.assign({}, migrate(card)), rnd = opts.rand || Math.random;
    c.seen++; c.last = day;
    if (grade === 'again') {
      c.lapses++; c.step = 0; c.ease = clamp(c.ease - CFG.lapseEase, CFG.minEase, CFG.maxEase);
      c.iv = c.reps > 0 ? Math.max(1, Math.round(c.iv * CFG.lapseIvFactor)) : 0; c.reps = 0; c.ok = 0;
      c.due = day + 1;                 /* also due tomorrow; the in-race rematch handles the same day */
      c.learning = true;
      return c;
    }
    c.ok++;
    if (c.learning) {                  /* right while relearning: needs the second right to graduate */
      c.step++;
      if (c.step < CFG.relearnSteps.length) { c.due = day; return c; }
      c.learning = false; c.step = 0; c.reps = 1; c.iv = Math.max(1, c.iv || 1); c.due = day + c.iv; return capToExam(c, day, opts);
    }
    c.reps++;
    if (grade === 'easy') c.ease = clamp(c.ease + 0.05, CFG.minEase, CFG.maxEase);
    let iv = c.reps === 1 ? CFG.firstIv : c.reps === 2 ? CFG.secondIv : Math.round(c.iv * c.ease * (grade === 'easy' ? CFG.easyBonus : 1));
    iv = Math.max(iv, c.iv + 1);
    iv = Math.round(iv * (1 + (rnd() * 2 - 1) * CFG.fuzz));
    c.iv = clamp(iv, 1, CFG.maxIv); c.due = day + c.iv;
    return capToExam(c, day, opts);
  }

  function capToExam(c, day, opts) {
    if (opts.examDay !== undefined && opts.examDay > day) {
      const room = Math.max(1, Math.floor((opts.examDay - day) / 2));
      if (c.iv > room) { c.iv = room; c.due = day + room; }
    }
    return c;
  }

  /* How many questions later to re-ask a missed card inside the same race (null = done for this race). */
  function rematchOffset(card) {
    if (!card || !card.learning) return null;
    return CFG.relearnSteps[Math.min(card.step, CFG.relearnSteps.length - 1)];
  }

  /* Lower number = ask sooner. Learning cards first, then the most overdue/forgotten, leeches get extra weight. */
  function priority(card, day, topicWeak) {
    if (!card) return 50;                                   /* new */
    if (card.learning) return 0;
    if (!isDue(card, day)) return 100 + (card.due - day);   /* not due: only as filler */
    const overdue = (day - card.due) / Math.max(1, card.iv);
    let p = 10 - Math.min(8, overdue * 4) - (1 - strength(card, day)) * 5;
    if (isLeech(card)) p -= 2;
    if (topicWeak) p -= topicWeak;                          /* 0..2, from topicStats */
    return p;
  }

  /* Per-topic recall estimate and a 0..2 'weak' score, so weak subjects show up more. */
  function topicStats(questions, saves, day) {
    const by = {};
    for (const q of questions) {
      const k = q.t || q.topic || 'general', c = saves[q.id], s = by[k] || (by[k] = { n: 0, seen: 0, sum: 0, lapses: 0 });
      s.n++; if (c && c.seen) { s.seen++; s.sum += strength(migrate(c), day); s.lapses += c.lapses || 0; }
    }
    for (const k in by) { const s = by[k]; s.avg = s.seen ? s.sum / s.seen : 0; s.weak = s.seen ? clamp((1 - s.avg) * 2 + Math.min(1, s.lapses / Math.max(1, s.seen)), 0, 2) : 0; }
    return by;
  }

  /* Pick n question ids for a race: learning + due first, 30% new, 20% from the weakest topics. Pure and deterministic given rand. */
  function buildSession(questions, saves, day, n, opts) {
    opts = opts || {};
    const rand = opts.rand || Math.random, stats = topicStats(questions, saves, day);
    const key = q => q.t || q.topic || 'general';
    const seenQ = questions.filter(q => saves[q.id]), newQ = questions.filter(q => !saves[q.id]);
    const dueQ = seenQ.filter(q => isDue(migrate(saves[q.id]), day)).sort((a, b) => priority(migrate(saves[a.id]), day, stats[key(a)].weak) - priority(migrate(saves[b.id]), day, stats[key(b)].weak));
    const nNew = Math.min(newQ.length, Math.round(n * CFG.newPerRace)), nWeak = Math.round(n * CFG.weakPerRace);
    const picked = [], used = new Set(), take = q => { if (q && !used.has(q.id) && picked.length < n) { used.add(q.id); picked.push(q); } };
    const weakTopics = Object.keys(stats).sort((a, b) => stats[b].weak - stats[a].weak).slice(0, 2);
    const weakPool = questions.filter(q => weakTopics.indexOf(key(q)) >= 0 && saves[q.id]).sort((a, b) => strength(migrate(saves[a.id]), day) - strength(migrate(saves[b.id]), day));
    const mustDue = n - nNew - nWeak;
    dueQ.slice(0, Math.max(0, mustDue)).forEach(take);
    weakPool.slice(0, nWeak).forEach(take);
    const shuffled = newQ.slice().sort(() => rand() - .5); shuffled.slice(0, nNew).forEach(take);
    dueQ.forEach(take); shuffled.forEach(take); seenQ.forEach(take); questions.forEach(take);   /* fillers */
    for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]]; }
    return picked.map(q => q.id);
  }

  const api = { CFG, fresh, migrate, review, strength, isDue, isLeech, rematchOffset, priority, topicStats, buildSession };
  root.DDSRS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
